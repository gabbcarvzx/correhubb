# Arquitetura

## Camadas

`src/app` contém composição de rotas, metadata e boundaries; `src/features/<domínio>` contém UI, ações, queries e validações do domínio; `src/lib` contém clientes Supabase, permissões, geolocalização e regras puras; `src/components` contém UI compartilhada. Server Components são padrão. Mutação usa Server Actions com Zod e autorização antes da operação.

## Isolamento e escala

O contexto de tenant é resolvido no servidor a partir do grupo/assessoria acessado e aplicado em queries, actions e RLS. Nenhuma rota aceita `tenant_id` como autoridade do cliente. Entidades consultadas por tenant terão índices compostos começando por `tenant_id`. RLS é a última barreira contra BOLA/IDOR.

## Infraestrutura

Vercel hospeda o Next.js. Supabase hospeda Auth, Postgres e Storage. Imagens são otimizadas por `next/image`; armazenamento separa avatars, logos/capas e posts. Observabilidade usa logs estruturados sem PII sensível e captura central de erros.

## Fluxo crítico

Browser → Server Component/Action → validação Zod → resolução de sessão/tenant/permissão → Supabase com RLS → resposta segura. Dados derivados, como pace e métricas, são calculados no servidor ou no banco.
