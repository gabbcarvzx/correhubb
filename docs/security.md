# Segurança

Autorização é aplicada em três níveis: rota/ação no servidor, RLS no Postgres e políticas Storage. A UI não é controle de acesso. Todas as mutações validam schema, sessão, pertença e papel antes de escrever.

Não usar `service_role` no browser, claims editáveis como `user_metadata`, IDs incrementais para convites, redirects sem allowlist ou conteúdo HTML não sanitizado. Tokens de convite serão aleatórios, armazenados de forma segura, revogáveis e limitados por expiração/uso.

Uploads validam MIME real, extensão, tamanho, caminho autorizado e contexto de grupo/usuário. Ações sensíveis têm rate limit. Logs removem senha, token, sessão e localização exata. Backups e restores serão testados antes de produção.
