# contexto.md — ZinImobili (fonte da verdade)

> Leia antes de qualquer tarefa. Vale mais que prompt solto. Se uma regra de negócio mudar, atualize este arquivo no mesmo commit.

## 1. O que é

SaaS de sites para imobiliárias. **Uma instalação, vários inquilinos**: cada `Agency` é um site independente (domínio, imóveis, contatos, usuários, cores). Não existe branch ou repo por cliente — o isolamento é por `agencyId` no banco.

Stack padrão: Next.js 16 App Router + TypeScript strict + Tailwind 3 + Prisma 5/SQLite + Zod 4 + JWT (`jose`) + bcryptjs + Lucide. Não troque sem justificar em 3 linhas e atualizar este arquivo.

## 2. Regra de ouro do isolamento

> **Toda consulta a `Property`, `Lead`, `User` e `AuditLog` do painel DEVE filtrar por `agencyId`.**

- Use `requireAgencyContext()` (retorna `{ user, agency }`) nas páginas e APIs do painel. Ele valida sessão ativa, dono do imóvel e imobiliária ativa.
- Use `agency.id` da sessão — nunca um `agencyId` enviado pelo cliente.
- Use `resolveAgency()` nas páginas públicas; `resolveAgency(slug)` nas APIs que aceitam `?ag=` em localhost.
- Domínio customizado desconhecido nunca cai no fallback (evita vazamento entre inquilinos).
- Usuário de imobiliária não pode entrar em outro domínio: login compara `agency.id` da resolução com `user.agencyId`.
- Admin da plataforma (`isPlatformAdmin` + claim `sa`) só acessa `/plataforma`; não enxerga dados das imobiliárias por padrão.

## 3. Modelo de dados

- `Agency`: slug único, domínio único opcional, textos, contato, `primary`/`accent`, ativa.
- `User`: e-mail único, hash bcrypt, papel `MASTER` (responsável) ou `USER` (corretor), `isPlatformAdmin`, `agencyId`.
- `Property`: pertence à `Agency`; `purpose` (`SALE`/`RENT`), `type`, `status` (`PUBLISHED`/`DRAFT`), preço e taxas em **centavos** (`Int`), `images` = JSON `string[]`, `slug` único por agência (`@@unique([agencyId, slug])`), `views`.
- `Lead`: pertence à `Agency`; vínculo opcional com `Property`; status `NOVO|EM_CONTATO|FECHADO|DESCARTADO`.
- `AuditLog`: `agencyId`, `actorId`, `action`, `target`.

Sem migrations: `npx prisma db push` sincroniza o SQLite. Seed é idempotente (`upsert`).

## 4. Regras de negócio

### Site público
- Só imóveis `PUBLISHED` aparecem em home/listagem/detalhe.
- Filtros: finalidade, tipo, cidade/bairro (`contains`) e quartos (`gte`).
- Detalhe incrementa `views` e mostra imóveis relacionados (mesma finalidade ou cidade).
- Formulário de contato aceita `propertyId` **somente** se o imóvel estiver `PUBLISHED` e pertencer à agência resolvida.
- Honeypot `website` + rate limit por IP (6 mensagens/10 min). Resposta de sucesso silenciosa para bots.
- Toda mensagem vira `Lead` com status `NOVO`.

### Painel da imobiliária
- MASTER: tudo. USER: gerencia imóveis e contatos; **não** cria usuários nem altera configurações da agência.
- Preços digitados em reais (string) são convertidos para centavos com `toCents()`.
- Slug gerado por `slugify()`; em colisão, sufixo `-1`, `-2`, ...
- Publicar/despublicar usa rota própria (`status`), sem precisar reenviar o formulário inteiro.
- Excluir imóvel preserva os leads (campo vira `null`).
- Cores e logotipo alterados em Configurações são aplicados via CSS vars no wrapper da página (`brandStyle`).

### Plataforma
- Cadastro de agência cria também o usuário MASTER daquela agência (nome/e-mail/senha informados).
- Slug/domínio/e-mail duplicados → 409.
- Link "Painel" usa `/login?ag=slug` para pré-selecionar o inquilino no dev.

## 5. Autenticação e segurança

- JWT HS256 (`JWT_SECRET`) com `sub`, `role`, `agencyId` e `sa`; cookie `zi_session` httpOnly, SameSite=lax, Secure se `COOKIE_SECURE=1`.
- Senhas com bcrypt (custo 10). Login com rate limit por e-mail+IP (8/10 min).
- Zod em todas as entradas de API; erros padronizados em `src/lib/api.ts`.
- Auditoria: login/logout, criação/edição/exclusão de imóvel, contato, status de lead, criação de usuário/agência.
- Nunca commitar `.env`, senhas reais, tokens ou dados de clientes.

## 6. Convenções de código

- Nomes PT-BR na UI; inglês no código (`Property`, `Lead`, `Agency`).
- Componentes com estado/handlers (`onClick`, `onChange`, `onError`) **precisam** de `"use client"`. Imagens com fallback usam `SmartImage`.
- Dados do servidor para componentes cliente devem ser serializáveis (use `toISOString()` para datas).
- API routes retornam `{ ok: true, ... }` ou `{ error, fields? }`.
- Sem lógica de negócio dentro de JSX; helpers em `src/lib/`.
- Tela nova cobre 5 estados: vazio, carregando, erro, sucesso, ideal. Ver `DESIGN.md`.

## 7. Diagnóstico rápido

```bash
npm run verify                 # types
npm run build                  # build de produção
npm run db:seed                # garante demo
curl -I http://localhost:3000/?ag=imobiliaria-exemplo
sqlite3 prisma/dev.db 'select count(*) from Property;'
```

Sintomas comuns:

- **Site mostra imobiliária errada**: limpe `zi_tenant` ou use `?ag=slug`; conferir `DEFAULT_AGENCY_SLUG`.
- **Login de outra agência falha (403)**: acesse `/login?ag=slug` (no dev) ou o domínio cadastrado.
- **"Event handlers cannot be passed to Client Component props"**: mover handler para componente `"use client"`.
- **Imóvel não aparece no site**: conferir `status=PUBLISHED` e `agencyId`.
- **Erro P2002 ao criar**: slug/domínio/e-mail duplicado.

## 8. Protocolo de atualização

Ao terminar uma mudança: (1) atualize este arquivo se a regra mudou; (2) rode `npm run verify`; (3) rode `npm run build`; (4) teste o fluxo afetado com curl ou navegador; (5) registre a data no fim deste arquivo.

Histórico:

- **2026-12-02**: primeira entrega — multi-tenancy, site público, painel da imobiliária, painel da plataforma, seed e documentação. Build e E2E (login, CRUD, isolamento, contato) validados.
