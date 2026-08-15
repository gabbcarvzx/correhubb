# Onboarding persistente — design

## Objetivo

Permitir que uma pessoa autenticada complete um onboarding curto e persistente para configurar o perfil, compartilhar localização aproximada sob consentimento, escolher distâncias e entrar na Home. O fluxo prepara descoberta de grupos sem inventar grupos ou dados de demonstração.

## Escopo

- Rota autenticada `/onboarding` com cinco etapas: perfil, localização, distâncias, comunidade e conclusão.
- Persistência de `profiles` e `user_preferences` existentes via Server Actions com Zod.
- Captura de geolocalização somente após gesto explícito; coordenadas arredondadas para quatro casas decimais.
- Estado vazio útil na etapa Comunidade enquanto o domínio Groups ainda não existir.
- Redirecionamento de quem já concluiu o onboarding para `/`.

## Fora de escopo

- Upload de avatar e Supabase Storage; entra na fase Storage com política de bucket.
- Criação, busca ou entrada em grupos; entra no domínio Groups/Discovery.
- Geocoding, rastreamento contínuo, mapas e coleta de localização em segundo plano.
- Follow, feed, eventos e recomendações algorítmicas.

## Fluxo de usuário

1. Após sessão válida, a pessoa abre `/onboarding`.
2. Perfil: informa nome, username, bio opcional e privacidade.
3. Localização: escolhe **Usar minha localização** ou informa cidade, estado e bairro opcionalmente. O botão de localização solicita permissão do navegador; negar ou indisponibilidade mantém o caminho manual disponível.
4. Distâncias: escolhe uma ou mais opções entre `3K`, `5K`, `10K`, `21K`, `42K` e `OTHER`.
5. Comunidade: vê explicação e CTA de descoberta; antes de Groups existir, recebe estado vazio sem resultados fabricados.
6. Conclusão: o servidor confirma perfil, localização manual ou aproximada e pelo menos uma distância; só então define `onboarding_completed = true` e redireciona para `/`.

## Modelo de dados

O schema atual já suporta o fluxo e não requer migration nesta feature.

| Dado | Tabela/coluna | Regra |
| --- | --- | --- |
| Perfil | `profiles.full_name`, `username`, `bio`, `privacy` | `full_name` de 1–80 caracteres; username minúsculo `^[a-z0-9_]{3,30}$`; bio até 280 caracteres. |
| Endereço aproximado | `profiles.city`, `state`, `neighborhood` | Cidade e estado obrigatórios apenas para caminho manual; bairro opcional. |
| Coordenadas | `user_preferences.discovery_latitude`, `discovery_longitude`, `location_updated_at` | Par obrigatório, intervalo geográfico válido e precisão reduzida a quatro casas decimais. |
| Preferências | `user_preferences.preferred_distances` | Array não vazio, limitado ao conjunto validado pelo banco. |
| Conclusão | `profiles.onboarding_completed` | Só pode ser `true` após validação agregada no servidor. |

`preferred_distances text[]` permanece como array: a cardinalidade é pequena, filtros futuros podem usar sobreposição (`&&`) e um índice GIN será adicionado junto às consultas reais de descoberta. Criar tabela relacional agora adicionaria join e manutenção sem benefício mensurável no MVP.

## Arquitetura

`src/features/onboarding` concentra schemas, actions, componentes de formulário e helpers puros. A página é Server Component: obtém `getClaims`, busca o perfil próprio e aplica o redirect. O wizard interativo é Client Component por depender de React Hook Form, seleção de distâncias e Geolocation API.

Cada ação recebe somente campos permitidos, valida com Zod, valida a sessão com `getClaims` e atualiza as duas tabelas próprias. RLS continua sendo a barreira no banco. A ação final relê perfil e preferências no servidor e verifica as condições de conclusão; não confia no passo visual ou no valor `onboarding_completed` enviado pelo navegador.

## Permissões e privacidade

- `profiles` e `user_preferences` já permitem leitura e atualização apenas ao dono via `auth.uid()`; a feature não amplia políticas.
- O navegador chama `navigator.geolocation.getCurrentPosition` apenas depois do clique; não haverá chamada automática na montagem da tela.
- Latitude e longitude nunca são renderizadas, expostas em perfil ou incluídas em metadata.
- Valores de cidade, estado e bairro permanecem sujeitos à RLS de dono até a especificação de discovery/perfil público definir projeções seguras.

## Estados de UI e erros

| Situação | Comportamento |
| --- | --- |
| Carregamento inicial | Skeleton do wizard e progresso não interativo. |
| Sem sessão | Redirecionar para `/login`. |
| Já concluído | Redirecionar para `/`. |
| Localização negada/indisponível | Mensagem curta e continuação pelo endereço manual. |
| Falha de persistência | Mensagem genérica, campos preservados e botão reabilitado. |
| Username já usado | Erro específico e acionável no campo, sem revelar informações adicionais. |
| Sem grupos | Explicar que a descoberta chega após a criação dos grupos e oferecer conclusão. |
| Rede indisponível | Informar que a etapa não foi salva e permitir nova tentativa. |

## Componentes

- `OnboardingPage`: boundary de sessão e dados iniciais.
- `OnboardingWizard`: controla a etapa local e progressão acessível.
- `ProfileStep`, `LocationStep`, `DistanceStep`, `CommunityStep`, `CompletionStep`: UI isolada por responsabilidade.
- `onboarding/actions.ts`: mutações server-side e finalização.
- `onboarding/validation.ts`: schemas compartilhados de payload e regras puras.

## Testes

- Unitários de normalização/validação de perfil, coordenadas e preferência de distâncias.
- Testes de actions com dependências de cliente injetáveis para cobrir payload inválido, sessão ausente e atualização permitida.
- Teste de conclusão que rejeita perfil incompleto, localização ausente e lista de distâncias vazia.
- Verificação Supabase: schema/RLS existente, operação própria permitida e operação cruzada negada quando houver usuários de teste controlados.
- Lint, typecheck e build após a feature.

## Critérios de aceitação

- Usuário autenticado configura perfil, localização aproximada ou manual e distâncias sem recarregar a página.
- Dados persistem nas tabelas corretas e permanecem invisíveis a outro usuário pelas políticas atuais.
- Conclusão não pode ser forjada pelo cliente.
- Fluxo funciona a partir de 320px, tem labels, foco visível, feedback de carregamento/erro e respeita reduced motion.
- Não existe grupo, métrica ou localização fictícia na UI.
