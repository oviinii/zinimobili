# DEPLOY — ZinImobili

Modelo recomendado: **uma instância Next.js** servindo todas as imobiliárias; o inquilino é escolhido pelo `Host` da requisição. Cada domínio aponta para o mesmo servidor; o Caddy termina TLS.

## 1. Servidor

Requisitos: Node 20+, SQLite (arquivo local), portas 80/443 liberadas, domínios das imobiliárias com DNS A apontando para o IP.

```bash
git clone <repo> /opt/zinimobili && cd /opt/zinimobili
npm ci
cp .env.example .env       # preencha JWT_SECRET, COOKIE_SECURE=1, PLATFORM_*
npx prisma db push
npm run db:seed            # opcional: cria demo; remova depois em produção
npm run build
PORT=3000 npm start
```

Use um gerenciador de processo (systemd/pm2) para manter `npm start` vivo. O banco fica em `prisma/dev.db` por padrão — troque `DATABASE_URL` para um caminho estável (ex.: `file:/var/lib/zinimobili/prod.db`) e inclua esse diretório no backup.

## 2. Caddy (TLS automático)

Exemplo de `Caddyfile`:

```caddyfile
imobiliariaexemplo.com, www.imobiliariaexemplo.com {
  reverse_proxy 127.0.0.1:3000
}

outra-imobiliaria.com.br {
  reverse_proxy 127.0.0.1:3000
}
```

O Caddy emite e renova Let's Encrypt sozinho. Com HTTPS, defina `COOKIE_SECURE=1` no `.env` e reinicie a aplicação.

## 3. Cadastro de uma imobiliária nova

1. Entre em `/plataforma` com o admin da plataforma.
2. Preencha nome, slug, **domínio** (sem `https://`) e credenciais do responsável.
3. Aponte o DNS do domínio para o servidor e adicione o domínio ao Caddy.
4. O responsável entra em `/login` no domínio dele e personaliza dados/cores em Configurações.

Sem domínio ainda, use `http://IP:3000/?ag=slug` (dev/homologação).

## 4. Variáveis de ambiente

| Chave | Uso |
|---|---|
| `DATABASE_URL` | caminho do SQLite |
| `JWT_SECRET` | assinatura dos cookies (`openssl rand -base64 32`) |
| `SESSION_COOKIE` / `TENANT_COOKIE` | nomes dos cookies (padrão `zi_session` / `zi_tenant`) |
| `COOKIE_SECURE` | `1` em HTTPS, `0` em HTTP direto |
| `DEFAULT_AGENCY_SLUG` | fallback apenas em localhost |
| `PLATFORM_ADMIN_EMAIL` / `PLATFORM_ADMIN_PASSWORD` | usados pelo seed |
| `PORT` | porta do Next (padrão 3000) |

Nunca exponha `.env`. Senhas do seed são apenas para bootstrap; troque-as após o primeiro login.

## 5. Backup e restore

```bash
# dump online (SQLite)
sqlite3 /var/lib/zinimobili/prod.db ".backup /var/backups/zinimobili-$(date +%F).db"
# restore: pare a app, copie o dump sobre o arquivo, suba novamente
```

Mantenha 7 dias de backup e uma cópia fora do servidor. Antes de atualizar o código: `npm run verify && npm run build`, depois reinicie e valide `curl -I https://dominio/login → 200`.

## 6. Pós-deploy (checklist)

- [ ] `JWT_SECRET` novo e `COOKIE_SECURE=1`
- [ ] Admin da plataforma com senha trocada
- [ ] Cada imobiliária com domínio próprio no Caddy e no cadastro
- [ ] Site público mostra só os imóveis daquela imobiliária
- [ ] Formulário de contato gera lead no painel correto
- [ ] Backup agendado
