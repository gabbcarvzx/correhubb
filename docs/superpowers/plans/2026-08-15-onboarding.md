# Persistent Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a secure, persistent five-step onboarding that completes a runner profile without exposing precise location or inventing group data.

**Architecture:** `/onboarding` is a Server Component that validates the Supabase session and loads only the current user’s rows. `src/features/onboarding` contains Zod contracts, server mutations and an isolated client wizard; its actions derive user identity from `getClaims`, then rely on existing RLS for defense in depth. The existing `profiles` and `user_preferences` schema is sufficient; this feature adds no migration.

**Tech Stack:** Next.js 16 App Router and Server Actions, TypeScript strict, React Hook Form, Zod, Supabase SSR/Auth/Postgres, Tailwind CSS and Vitest.

## Global Constraints

- UI copy is pt-BR; mobile-first starts at 320px; focus, labels, loading, error and reduced-motion behavior are mandatory.
- Never send `user_id`, `onboarding_completed`, ownership, or exact location visibility from the browser as authority.
- Request browser location only from a button click, round accepted coordinates with `Math.round(value * 10_000) / 10_000`, and never render coordinates.
- `preferred_distances` remains a non-empty `text[]` containing only `3K`, `5K`, `10K`, `21K`, `42K`, `OTHER`; do not add a relational table or GIN index without discovery queries.
- Every action calls Supabase `auth.getClaims()`, validates all input with Zod and returns a small UI-safe result.
- No avatar upload, geocoding, map, group query, group seed data or expanded RLS policy is permitted in this plan.

---

## File structure

- Create `src/features/onboarding/validation.ts`: input schemas, initial values and pure completion predicate.
- Create `src/features/onboarding/validation.test.ts`: RED/GREEN unit coverage for validation, coordinate rounding and completion.
- Create `src/features/onboarding/actions.ts`: authenticated mutations and aggregated completion verification.
- Create `src/features/onboarding/actions.test.ts`: injected-client action tests for unauthenticated and invalid requests.
- Create `src/features/onboarding/onboarding-wizard.tsx`: client state, mutation feedback and responsive progress UI.
- Create `src/features/onboarding/profile-step.tsx`, `location-step.tsx`, `distance-step.tsx`, `community-step.tsx`, `completion-step.tsx`: focused accessible UI steps.
- Create `src/app/onboarding/page.tsx`: protected page boundary and initial data assembly.
- Create `src/app/onboarding/loading.tsx`: skeleton matching the wizard’s layout.
- Modify `src/app/globals.css`: onboarding-specific token-driven layout and safe-area styles.
- Modify `src/features/auth/actions.ts`: redirect a successful sign-in and confirmation to `/onboarding`; do not change Supabase session semantics.
- Modify `docs/implementation-plan.md`: check the implemented onboarding item.

## Task 1: Onboarding contracts and completion rule

**Files:**
- Create: `src/features/onboarding/validation.ts`
- Create: `src/features/onboarding/validation.test.ts`

**Interfaces:**
- Produces `profileStepSchema`, `manualLocationSchema`, `coordinatesSchema`, `distanceStepSchema` and `isOnboardingComplete(profile, preferences): boolean`.
- Consumed by actions and wizard steps in Tasks 2–4.

- [ ] **Step 1: Write failing tests**

```ts
it("rounds browser coordinates to four decimal places", () => {
  expect(coordinatesSchema.parse({ latitude: -23.5505204, longitude: -46.633308 })).toEqual({
    latitude: -23.5505,
    longitude: -46.6333,
  });
});

it("rejects completion without a location or preferred distance", () => {
  expect(isOnboardingComplete(profile, { preferredDistances: [] })).toBe(false);
});
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/features/onboarding/validation.test.ts`

Expected: FAIL because `@/features/onboarding/validation` does not exist.

- [ ] **Step 3: Implement the minimal contracts**

```ts
export const distanceValues = ["3K", "5K", "10K", "21K", "42K", "OTHER"] as const;
export const distanceStepSchema = z.object({ preferredDistances: z.array(z.enum(distanceValues)).min(1) });
export const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90).transform(roundCoordinate),
  longitude: z.number().min(-180).max(180).transform(roundCoordinate),
});
```

`isOnboardingComplete` must require a non-empty full name and username, at least one preferred distance, plus either both coordinates or both city and state.

- [ ] **Step 4: Verify GREEN**

Run: `npm test -- src/features/onboarding/validation.test.ts`

Expected: PASS with valid profile, manual location and rounded geolocation cases.

- [ ] **Step 5: Commit**

```bash
git add src/features/onboarding/validation.ts src/features/onboarding/validation.test.ts
git commit -m "test(onboarding): cover profile completion rules"
```

## Task 2: Authenticated onboarding mutations

**Files:**
- Create: `src/features/onboarding/actions.ts`
- Create: `src/features/onboarding/actions.test.ts`

**Interfaces:**
- Consumes schemas from Task 1 and `createClient` from `src/lib/supabase/server.ts`.
- Produces `saveProfileStep`, `saveLocationStep`, `saveDistanceStep`, `completeOnboarding`, each returning `OnboardingActionResult`.

- [ ] **Step 1: Write failing action tests**

```ts
it("refuses a completion request without authenticated claims", async () => {
  await expect(completeOnboardingWith(fakeClientWithoutUser)).resolves.toEqual({ error: "Entre novamente para continuar." });
});

it("does not update completion when the stored profile is incomplete", async () => {
  await expect(completeOnboardingWith(incompleteProfileClient)).resolves.toEqual({ error: "Complete as etapas anteriores para continuar." });
});
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/features/onboarding/actions.test.ts`

Expected: FAIL because the action module is absent.

- [ ] **Step 3: Implement server actions**

```ts
async function getAuthenticatedUser(client: SupabaseClient): Promise<{ id: string } | null> {
  const { data, error } = await client.auth.getClaims();
  return error || !data?.claims?.sub ? null : { id: data.claims.sub };
}
```

Each update targets `eq("id", user.id)` or `eq("user_id", user.id)`, checks the returned error, and returns only `{ error?: string; success?: string }`. `completeOnboarding` rereads both rows, calls `isOnboardingComplete`, and only then updates `profiles.onboarding_completed`.

- [ ] **Step 4: Verify GREEN**

Run: `npm test -- src/features/onboarding/actions.test.ts`

Expected: PASS for missing session, invalid payload, allowed own-row update and rejected incomplete completion.

- [ ] **Step 5: Verify real schema/RLS**

Run the Supabase MCP table inspection and security advisors. Execute controlled own-row and cross-user RLS checks only with test users created for this task; delete those test users after the checks.

Expected: `profiles` and `user_preferences` retain RLS, own updates succeed, cross-user updates return no updated row, and security advisors return no warnings.

- [ ] **Step 6: Commit**

```bash
git add src/features/onboarding/actions.ts src/features/onboarding/actions.test.ts
git commit -m "feat(onboarding): add authenticated profile mutations"
```

## Task 3: Protected route and responsive wizard

**Files:**
- Create: `src/app/onboarding/page.tsx`
- Create: `src/app/onboarding/loading.tsx`
- Create: `src/features/onboarding/onboarding-wizard.tsx`
- Create: `src/features/onboarding/profile-step.tsx`
- Create: `src/features/onboarding/location-step.tsx`
- Create: `src/features/onboarding/distance-step.tsx`
- Create: `src/features/onboarding/community-step.tsx`
- Create: `src/features/onboarding/completion-step.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes initial own profile/preferences from the page and actions from Task 2.
- Produces an accessible five-step flow with persisted values before forward navigation.

- [ ] **Step 1: Write the failing component test**

```ts
it("does not request geolocation before the location button is activated", () => {
  render(<LocationStep {...props} />);
  expect(navigator.geolocation.getCurrentPosition).not.toHaveBeenCalled();
});
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/features/onboarding/location-step.test.tsx`

Expected: FAIL because `LocationStep` does not exist.

- [ ] **Step 3: Implement the route and steps**

The page uses `getClaims`, redirects unauthenticated users to `/login`, reads only `profiles` and `user_preferences` for the authenticated id, and redirects completed users to `/`. The wizard uses React Hook Form schemas and `startTransition` for actions. `LocationStep` calls `navigator.geolocation.getCurrentPosition` only in its button handler, displays a manual fallback on error, and passes rounded values only to `saveLocationStep`.

Every interactive element has a label; step progress uses semantic text plus `aria-current="step"`; controls expose pending state through `disabled` and `aria-busy`. `CommunityStep` shows a neutral empty state and no group cards.

- [ ] **Step 4: Verify GREEN**

Run: `npm test -- src/features/onboarding/location-step.test.tsx`

Expected: PASS, including explicit-click location request and denied-location manual fallback.

- [ ] **Step 5: Commit**

```bash
git add src/app/onboarding src/features/onboarding src/app/globals.css
git commit -m "feat(onboarding): add persistent mobile onboarding flow"
```

## Task 4: Auth handoff, final verification and documentation

**Files:**
- Modify: `src/features/auth/actions.ts`
- Modify: `docs/implementation-plan.md`
- Modify: `AGENTS.md` only if a new command or architectural constraint was introduced.

**Interfaces:**
- Consumes `/onboarding` from Task 3.
- Produces successful sign-in/confirmation redirects to onboarding and checked roadmap state.

- [ ] **Step 1: Write the failing redirect test**

```ts
it("sends a successful sign-in to onboarding", async () => {
  await expect(signInWith(successfulClient, credentials)).resolves.toEqual({ next: "/onboarding" });
});
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/features/auth/actions.test.ts`

Expected: FAIL because the existing successful result targets `/`.

- [ ] **Step 3: Implement the handoff and roadmap update**

Change only successful auth handoff values to `/onboarding`; preserve generic errors and email confirmation safety. Mark the onboarding checkbox in `docs/implementation-plan.md` only after all verification below passes.

- [ ] **Step 4: Verify GREEN and full project**

Run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit 0. Inspect the final diff, run Supabase security/performance advisors, and review the route at 320px, 375px and desktop using the available browser surface.

- [ ] **Step 5: Commit**

```bash
git add src/features/auth/actions.ts docs/implementation-plan.md AGENTS.md
git commit -m "feat(auth): route new runners through onboarding"
```

## Plan self-review

- **Spec coverage:** Tasks 1–3 cover all five steps, privacy, persistence, location consent, empty community and UI states. Task 2 covers server-side authorization and RLS verification. Task 4 covers auth handoff, documentation and final checks.
- **No-placeholder scan:** The plan contains no incomplete requirements or deferred decisions; out-of-scope work is intentionally excluded by the global constraints.
- **Type consistency:** `preferredDistances`, `OnboardingActionResult`, `saveProfileStep`, `saveLocationStep`, `saveDistanceStep` and `completeOnboarding` are used consistently across task interfaces.
