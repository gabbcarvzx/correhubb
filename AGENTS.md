# CorreHub — guia de engenharia

## Visão

CorreHub é uma PWA social para corredores, grupos e assessorias. O ciclo de produto é descobrir grupo, participar de evento, registrar corrida e compartilhar. O MVP prioriza integridade dos dados, privacidade, mobile e baixo custo operacional.

## Stack

Next.js (App Router), TypeScript estrito, Tailwind CSS, shadcn/ui, Lucide, Motion, Supabase (Auth, Postgres, Storage e RLS) e Vercel. Não introduza bibliotecas sem verificar se o projeto ou a plataforma já cobrem a necessidade.

## Arquitetura

Domínios vivem em `src/features`; rotas e composição em `src/app`; primitives reutilizáveis em `src/components`; integrações e regras puras em `src/lib`. Componentes de servidor são o padrão; componentes de cliente só são usados para interação.

## Banco e segurança

- Toda entidade de negócio futura terá `tenant_id`; o tenant inicial será o grupo/assessoria e não poderá ser inferido pelo cliente.
- Todas as tabelas expostas têm RLS, chaves estrangeiras, constraints e índices compostos por tenant quando aplicável.
- Autorização ocorre no servidor e no banco. Nunca use metadata editável do usuário como autorização; nunca exponha `service_role`.
- Localização precisa do corredor é privada. Persistir apenas precisão necessária para descoberta.
- Valide payloads com Zod no servidor; aplique rate limit em operações sensíveis; use IDs/tokens não enumeráveis.

## UI

Português do Brasil, mobile-first, dark premium e acessível. Use tokens CSS, não hexadecimais soltos. Todo fluxo deve prever loading, vazio, erro, forbidden e foco de teclado; respeite `prefers-reduced-motion` e safe areas.

## Qualidade

Antes de código de produção, escreva e execute teste que falha. Rode testes, lint, typecheck e build antes de concluir ou commitar. Não use `any`, `ts-ignore`, `console.log`, mocks em produção ou dados fake persistidos.

## Comandos esperados

`npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Atualize esta lista ao criar os scripts.

## Proibido no MVP

GPS em tempo real, mapas/rotas, Garmin/Strava, chat, DMs, ranking, assinatura, pagamentos, IA e dados sensíveis em metadata pública.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
