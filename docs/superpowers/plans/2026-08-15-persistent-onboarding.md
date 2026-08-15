# Persistent Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a secure, mobile-first onboarding wizard that persists a runner’s profile, approximate location, and preferred distances before allowing completion.

**Architecture:** The `/onboarding` Server Component verifies Supabase claims and loads only the current user’s profile/preferences. A client wizard owns temporary step state and browser geolocation; Server Actions validate each permitted payload with Zod, verify claims again, and update the current user under existing RLS. Completion re-reads server-side data and sets `onboarding_completed` only when all requirements are true.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, React Hook Form, Zod 4, `@supabase/ssr`, Supabase Postgres/RLS, Vitest.

## Global Constraints

- UI copy is Portuguese (Brazil); no fixture groups, metrics, or locations may be shown.
- Use existing `profiles` and `user_preferences`; do not introduce a migration in this feature.
- Request browser geolocation only from an explicit button event; round both coordinates to four decimal places before any Server Action call.
- Never accept `user_id`, `onboarding_completed`, exact coordinates, or authorization information as browser authority.
- `preferred_distances` remains a non-empty subset of `3K`, `5K`, `10K`, `21K`, `42K`, `OTHER`.
- Use `getClaims()` to establish identity in every Server Action; rely on current RLS for row isolation.
- Provide loading, validation error, persistence error, no-session, completion and no-groups states; preserve form values after recoverable errors.
- Keep components domain-local under `src/features/onboarding`; use Client Components only for wizard interaction and Geolocation API.
- Verify with `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, Supabase table/policy inspection and security advisors.

---

## File structure

- Create `src/features/onboarding/types.ts` — shared profile/preference DTOs and distance union.
- Create `src/features/onboarding/validation.ts` — Zod schemas and pure rounding/completion predicates.
- Create `src/features/onboarding/validation.test.ts` — unit tests for all pure onboarding rules.
- Create `src/features/onboarding/actions.ts` — authenticated profile, location, preferences and completion actions.
- Create `src/features/onboarding/steps/profile-step.tsx` — profile step form.
- Create `src/features/onboarding/steps/location-step.tsx` — consent-based location/manual address form.
- Create `src/features/onboarding/steps/distance-step.tsx` — multi-select distances.
- Create `src/features/onboarding/steps/community-step.tsx` — truthful no-groups state.
- Create `src/features/onboarding/onboarding-wizard.tsx` — progress, step transitions and action orchestration.
- Create `src/features/onboarding/onboarding-skeleton.tsx` — loading layout.
- Create `src/app/onboarding/page.tsx` — protected Server Component entry point.
- Modify `src/app/globals.css` — onboarding-specific responsive, focus and reduced-motion-safe styles.
- Modify `docs/implementation-plan.md` — mark onboarding implementation complete after verification.

### Task 1: Define and test onboarding rules

**Files:**
- Create: `src/features/onboarding/types.ts`
- Create: `src/features/onboarding/validation.ts`
- Test: `src/features/onboarding/validation.test.ts`

**Interfaces:**
- Produces `DISTANCE_OPTIONS`, `profileStepSchema`, `manualLocationSchema`, `locationCoordinatesSchema`, `distanceStepSchema`, `roundCoordinate(value: number): number`, `canCompleteOnboarding(input): boolean`.
- Consumed by Server Actions and React Hook Form step components.

- [ ] **Step 1: Write failing validation tests**

```ts
it("arredonda coordenadas para quatro casas", () => {
  expect(roundCoordinate(-23.550519)).toBe(-23.5505);
});

it("exige nome, username, localização e uma distância para conclusão", () => {
  expect(canCompleteOnboarding({ fullName: "Ana Lima", username: "ana_lima", hasLocation: true, distances: ["5K"] })).toBe(true);
  expect(canCompleteOnboarding({ fullName: "Ana Lima", username: "ana_lima", hasLocation: false, distances: ["5K"] })).toBe(false);
});
```

- [ ] **Step 2: Verify the test fails because the module is absent**

Run: `npm test -- src/features/onboarding/validation.test.ts`

Expected: FAIL with module resolution error for `@/features/onboarding/validation`.

- [ ] **Step 3: Implement the minimal typed schemas and pure helpers**

```ts
export const DISTANCE_OPTIONS = ["3K", "5K", "10K", "21K", "42K", "OTHER"] as const;
export const distanceStepSchema = z.object({ preferredDistances: z.array(z.enum(DISTANCE_OPTIONS)).min(1, "Escolha ao menos uma distância.") });
export function roundCoordinate(value: number) { return Math.round(value * 10_000) / 10_000; }
```

`canCompleteOnboarding` must accept a narrow object with `fullName`, `username`, `hasLocation` and `distances`, trim strings, and return false for blank names/usernames or empty arrays.

- [ ] **Step 4: Verify rules pass**

Run: `npm test -- src/features/onboarding/validation.test.ts`

Expected: all onboarding validation tests PASS.

- [ ] **Step 5: Commit the isolated rule set**

```bash
git add src/features/onboarding/types.ts src/features/onboarding/validation.ts src/features/onboarding/validation.test.ts
git commit -m "feat(onboarding): add validation rules"
```

### Task 2: Implement authorized persistence actions

**Files:**
- Create: `src/features/onboarding/actions.ts`
- Test: `src/features/onboarding/actions.test.ts`
- Modify: `src/lib/supabase/server.ts` only if a small typed client factory seam is required for test injection.

**Interfaces:**
- Consumes schemas from Task 1 and `createClient()` from `@/lib/supabase/server`.
- Produces `saveProfile(input)`, `saveManualLocation(input)`, `saveApproximateLocation(input)`, `saveDistancePreferences(input)`, `completeOnboarding()` returning `{ error?: string; success?: true }`.

- [ ] **Step 1: Write failing action tests with a minimal injected Supabase port**

```ts
it("recusa concluir quando as preferências estão vazias", async () => {
  const result = await completeOnboarding(makeSupabasePort({ profile: completeProfile, preferences: { preferred_distances: [] } }));
  expect(result).toEqual({ error: "Conclua as etapas anteriores antes de continuar." });
});

it("não atualiza outra pessoa", async () => {
  const port = makeSupabasePort({ claimsUserId: "user-a" });
  await saveProfile({ fullName: "Ana Lima", username: "ana_lima", bio: "", privacy: "PUBLIC" }, port);
  expect(port.profileUpdate).toHaveBeenCalledWith(expect.any(Object), { id: "user-a" });
});
```

- [ ] **Step 2: Verify tests fail because actions are absent**

Run: `npm test -- src/features/onboarding/actions.test.ts`

Expected: FAIL with missing onboarding actions module.

- [ ] **Step 3: Implement the port and actions**

Each action must call `supabase.auth.getClaims()`, return `{ error: "Sua sessão expirou. Entre novamente." }` when `data.claims?.sub` is absent, validate input, and execute `update(...).eq("id", userId)` or `.eq("user_id", userId)`. `completeOnboarding` must select own profile and preferences, call `canCompleteOnboarding`, then update only `{ onboarding_completed: true }`.

For unique username conflicts, map Postgres error code `23505` to `"Este username já está em uso."`; map all other database errors to `"Não foi possível salvar agora. Tente novamente."`.

- [ ] **Step 4: Verify authorized persistence tests pass**

Run: `npm test -- src/features/onboarding/actions.test.ts`

Expected: all action tests PASS, including no-session and incomplete-completion cases.

- [ ] **Step 5: Commit server-side onboarding actions**

```bash
git add src/features/onboarding/actions.ts src/features/onboarding/actions.test.ts src/lib/supabase/server.ts
git commit -m "feat(onboarding): add authorized persistence actions"
```

### Task 3: Add the protected route and responsive wizard

**Files:**
- Create: `src/app/onboarding/page.tsx`
- Create: `src/features/onboarding/onboarding-wizard.tsx`
- Create: `src/features/onboarding/onboarding-skeleton.tsx`
- Create: `src/features/onboarding/steps/profile-step.tsx`
- Create: `src/features/onboarding/steps/location-step.tsx`
- Create: `src/features/onboarding/steps/distance-step.tsx`
- Create: `src/features/onboarding/steps/community-step.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes Task 1 schemas/types and Task 2 actions.
- Produces `/onboarding`, which accepts only an authenticated, incomplete user and redirects completed users to `/`.

- [ ] **Step 1: Write a failing component test for explicit location consent**

```tsx
it("não solicita geolocalização ao renderizar", () => {
  const getCurrentPosition = vi.fn();
  Object.defineProperty(navigator, "geolocation", { value: { getCurrentPosition }, configurable: true });
  render(<LocationStep onSaved={vi.fn()} initialValues={{ city: "", state: "", neighborhood: "" }} />);
  expect(getCurrentPosition).not.toHaveBeenCalled();
});
```

- [ ] **Step 2: Verify the test fails because `LocationStep` is absent**

Run: `npm test -- src/features/onboarding/steps/location-step.test.tsx`

Expected: FAIL with missing component module.

- [ ] **Step 3: Implement page boundary and wizard UI**

The page uses `getClaims()` and a single current-user select for `profiles` plus `user_preferences`; redirect no-session to `/login`, completed profiles to `/`, otherwise pass sanitized initial values to `OnboardingWizard`.

The wizard uses a semantic `<main>`, ordered progress text, one visible `<section>` per step, `aria-current="step"`, 44px controls, RHF field labels and button pending states. Profile, manual location and distances save through their actions before advancing. Community renders an explicit empty state and action to finish. On final success call `router.replace("/")`.

`LocationStep` calls `navigator.geolocation.getCurrentPosition` only inside the location button handler, rounds values using `roundCoordinate`, submits approximate coordinates, and changes to manual fields after permission/error. It never renders coordinate values.

- [ ] **Step 4: Verify component test and application checks pass**

Run: `npm test -- src/features/onboarding/steps/location-step.test.tsx && npm run lint && npm run typecheck && npm run build`

Expected: location test and all project checks PASS.

- [ ] **Step 5: Commit the authenticated onboarding interface**

```bash
git add src/app/onboarding src/features/onboarding src/app/globals.css
git commit -m "feat(onboarding): add persistent setup wizard"
```

### Task 4: Validate database behavior and finalize documentation

**Files:**
- Modify: `docs/implementation-plan.md`
- Modify: `docs/database.md` only if the implemented query pattern requires an explicit GIN index decision.

**Interfaces:**
- Consumes remote Supabase schema and policy state; produces verification evidence and current project roadmap.

- [ ] **Step 1: Inspect remote table shape, policies and security findings**

Run Supabase MCP `list_tables` for `public`, query `pg_policies` for `profiles` and `user_preferences`, then run security and performance advisors.

Expected: RLS enabled; own-row SELECT/UPDATE policies exist; no security warning.

- [ ] **Step 2: Perform controlled own-row/cross-row authorization checks when test users are available**

Use the authenticated client/session for an isolated test account. Confirm a profile/preference update for the current subject succeeds and a filter for another UUID changes zero rows. Do not create permanent demo data; remove temporary test users if created.

- [ ] **Step 3: Update roadmap and review the diff**

Mark onboarding complete only if Tasks 1–2, UI verification and Supabase checks have passed. Run `git diff --check` and confirm staging excludes `.env`, `.next`, logs, `.agents/` and `skills-lock.json`.

- [ ] **Step 4: Run final evidence commands**

Run: `npm test && npm run lint && npm run typecheck && npm run build`

Expected: zero test failures, lint errors, type errors and build errors.

- [ ] **Step 5: Commit verification documentation**

```bash
git add docs/implementation-plan.md docs/database.md
git commit -m "docs(onboarding): record verified completion"
```

## Plan self-review

- Spec coverage: Tasks 1–3 cover profile, opt-in approximate/manual location, distances, truthful community state, completion, access boundaries and responsive states. Task 4 covers RLS/advisors, documentation and final verification.
- Placeholders: no deferred or ambiguous implementation instructions; every task includes an exact test, command and commit.
- Type consistency: `DISTANCE_OPTIONS`, `roundCoordinate`, `canCompleteOnboarding`, action names and result shape are defined once and used consistently across the tasks.
