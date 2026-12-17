# ZinImobili

Plataforma multi-inquilino de sites para imobiliárias. Cada imobiliária tem **seu domínio, seus imóveis, seu painel e seus contatos**, com a identidade visual **ink + volt** da Zinbox.

> Referências de identidade e arquitetura: `zinbox` (CRM white-label Next.js + Prisma/SQLite + JWT), `zinleads` (Apple HIG + Liquid Glass) e `zinbox-crm` (Next 16 + Firebase).

## O que está pronto

- **Site público por imobiliária**: home com busca, listagem com filtros (comprar/alugar, tipo, cidade, quartos), detalhe do imóvel com galeria, sobre e contato.
- **Isolamento por inquilino**: `imobiliariaexemplo.com` mostra só os imóveis dessa imobiliária. Todo dado é filtrado por `agencyId`.
- **Painel da imobiliária** (`/admin`): dashboard, CRUD de imóveis (venda/aluguel, publicar/rascunho, destaque, fotos), caixa de contatos com status, equipe e personalização de cores/logotipo.
- **Painel da plataforma** (`/plataforma`): cadastra imobiliárias, cria o responsável automaticamente e lista estatísticas de cada instalação.
- **Formulário de contato público** com honeypot, rate limit e vínculo opcional com o imóvel.
- **Segurança**: JWT HS256 em cookie httpOnly, bcrypt, validação Zod, RBAC (MASTER/USER + admin da plataforma), rate limit de login e de contato, auditoria.

## Stack

| Camada | Tecnologia |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript strict |
| Estilo | Tailwind CSS 3, tokens ink + volt, Lucide |
| Banco | Prisma 5 + SQLite (`prisma/dev.db`) |
| Auth | `jose` (JWT HS256) + `bcryptjs`, cookies httpOnly |
| Validação | Zod 4 |

Node 20+.

## Começo rápido

```bash
cp .env.example .env        # o .env real não é versionado; ajuste JWT_SECRET e senhas
npm install
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

Abra http://localhost:3000.

> Banco já existente (criado com `prisma push`)? Marque a migration inicial como aplicada uma única vez: `npx prisma migrate resolve --applied 0_init`.

### Acessos do seed

| Perfil | E-mail | Senha |
|---|---|---|
| Imobiliária demo | `demo@imobiliariaexemplo.com` | `123456` |
| Plataforma | `admin@zinimobili.com` | `admin123456` |

Troque as senhas e o `JWT_SECRET` antes de qualquer uso real.

## Como o inquilino é resolvido

1. **Domínio cadastrado** (`domain`) — ex.: `imobiliariaexemplo.com` → imobiliária correspondente.
2. **Subdomínio local** — `imobiliaria-exemplo.localhost:3000` → slug.
3. **Cookie `zi_tenant`** — definido por `?ag=slug` (seleção manual no dev).
4. **`DEFAULT_AGENCY_SLUG`** do `.env` — fallback para `localhost`.

Em domínio real, um domínio desconhecido **não** cai no fallback (evita vazar outro inquilino). O parâmetro `?ag=slug` só é aceito em localhost.

Exemplos locais:

- Site da demo: `http://localhost:3000/?ag=imobiliaria-exemplo`
- Painel de outra imobiliária: `http://localhost:3000/login?ag=slug-da-imobiliaria`
- Plataforma: `http://localhost:3000/plataforma`

Para testar um domínio de verdade sem DNS: adicione `127.0.0.1 imobiliariaexemplo.com` ao `/etc/hosts` e cadastre o domínio na imobiliária.

## Rotas

Públicas: `/`, `/imoveis`, `/imoveis/[slug]`, `/sobre`, `/contato`, `/login`.

Painel da imobiliária: `/admin`, `/admin/imoveis`, `/admin/imoveis/novo`, `/admin/imoveis/[id]/editar`, `/admin/leads`, `/admin/usuarios`, `/admin/configuracoes`.

Plataforma: `/plataforma`.

APIs: `/api/auth/login`, `/api/auth/logout`, `/api/leads`, `/api/admin/*`, `/api/platform/agencies`.

## Estrutura

```
prisma/schema.prisma          Agency, User, Property, Lead, AuditLog
prisma/seed.ts                dados de demonstração (idempotente)
src/lib/tenant.ts             resolução do inquilino (domínio/slug/cookie)
src/lib/auth.ts               JWT, cookies, requireAgencyContext, requirePlatformAdmin
src/lib/validations.ts        Zod
src/components/public/        site (header, footer, cards, busca, formulário)
src/components/admin/         painel (shell, tabelas e formulários)
src/app/api/                  rotas de API (todas com escopo por agencyId)
```

## Comandos

```bash
npm run dev            # desenvolvimento
npm run build          # prisma generate + next build
npm start              # produção (PORT opcional)
npm run typecheck      # tsc --noEmit
npm run verify         # typecheck
npm run prisma:migrate # cria/aplica migrations (prisma migrate dev)
npm run prisma:deploy  # aplica migrations existentes (produção/CI)
npm run prisma:push    # legado: sincroniza schema direto, sem histórico
npm run db:seed        # recria/atualiza dados demo
```

Documentação complementar: `contexto.md` (regras para IAs/devs), `DESIGN.md` (contrato visual), `DEPLOY.md` (publicação).
