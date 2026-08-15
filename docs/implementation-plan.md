# Plano de implementação — CorreHub

**Objetivo:** entregar uma PWA social de corrida segura, mobile-first e preparada para escala com Supabase e RLS.

**Dependências:** Fundações → Auth → Perfil/Onboarding → Grupos/Memberships → Eventos/Attendance → Discovery → Runs/Posts/Feed → Follows/Notifications → hardening e produção. Schema e RLS antecedem qualquer mutação persistente.

## Fase 0 — Auditoria

- [x] Inventariar Git, diretórios, configurações, dependências, Supabase, migrations, testes e README.
- [x] Registrar que o repositório remoto e a pasta estavam sem aplicação; não havia `package.json`, configurações, migrations, env ou testes.
- [x] Inicializar Git local e configurar `origin` para o remoto fornecido.

## Fase 1 — Foundations

- [ ] Scaffold Next.js App Router, TypeScript estrito e Tailwind.
- [ ] Criar tokens, layout, tipografia, textura e shell responsivo.
- [ ] Adicionar primitives UI, navegação mobile/desktop e landing pública real.
- [ ] Configurar scripts de lint, typecheck, testes, PWA e variáveis de ambiente seguras.
- [ ] Testar regras puras de design/utilitários e verificar build.

## Fase 2 — Banco, Auth e perfil

- [x] Criar schemas Supabase e migrations para perfil, preferências, enums e RLS.
- [x] Implementar clientes SSR, login, registro, recuperação e proteção de rota.
- [ ] Criar onboarding de perfil, privacidade, cidade e distâncias.

## Fase 3 — Grupos e memberships

- [ ] Modelar grupos, membros, solicitações e convites com RLS e índices.
- [ ] Criar grupo, página pública, gerenciamento e convite seguro.
- [ ] Cobrir owner/admin/member, grupo privado e transferências nos testes.

## Fase 4 — Eventos e agenda

- [ ] Modelar eventos, opções de distância e presenças com constraints e RLS.
- [ ] Criar evento, agenda cronológica, página de evento e escolha de distância.
- [ ] Cobrir criação, permissão e cancelamento de presença.

## Fase 5 — Descoberta e social

- [ ] Implementar descoberta por localização aproximada, filtros e busca paginada.
- [ ] Modelar runs, posts, likes, feed determinístico e utility de pace testada.
- [ ] Implementar perfis públicos/privados, follows e notificações in-app.

## Fase 6 — Produção

- [ ] Configurar Storage, validação de upload, observabilidade, rate limit e páginas de erro.
- [ ] Revisar RLS, índices, backups/restore, metadata/SEO e PWA offline.
- [ ] Executar E2E dos cinco fluxos prioritários e auditoria visual em 375px e desktop.
