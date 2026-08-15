# Banco de dados

O banco será criado em migrações Supabase revisadas, com UUIDs, `timestamptz`, FKs, constraints, RLS e índices. Não haverá alteração direta de produção fora de migration.

| Domínio | Tabelas |
| --- | --- |
| Identidade | `profiles`, `user_preferences` |
| Comunidade | `groups`, `group_memberships`, `group_join_requests`, `group_invites` |
| Agenda | `events`, `event_distances`, `event_attendees` |
| Social | `follows`, `runs`, `posts`, `post_likes`, `notifications` |

Cada grupo terá UUID, slug único, tipo, privacidade, verificação, localização-base e `tenant_id` equivalente ao próprio grupo para isolamento extensível. Membership usa estado e papel validados por constraints. Eventos e conteúdo vinculados ao grupo carregam `tenant_id` e índices como `(tenant_id, starts_at)` e `(tenant_id, created_at desc)`.

Localização de descoberta terá granularidade controlada; latitude/longitude exata de perfil não será exposta. Runs armazenam distância e duração; pace é derivado, nunca confiado ao cliente.
