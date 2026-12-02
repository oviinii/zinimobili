# DESIGN.md — ZinImobili (contrato de marca)

> Fonte visual oficial. Tela gerada por dev ou IA **deve** seguir este arquivo. Vale a versão mais restritiva em acessibilidade. Derivado da identidade Zinbox (`zinbox` + `zinleads`) e do rigor de `zinbox-loja`.

## 1. Identidade

- **Nome:** ZinImobili. Personalidade: confiável, direta, acolhedora — sem luxo frio, sem infantil.
- **Marca:** tinta (`--brand`, padrão `#08080D`) + volt (`--volt`, padrão `#D4FF3F`) + superfícies claras. Cada imobiliária pode trocar as duas cores; a estrutura permanece.
- **Regra do volt:** é assinatura, não cor de ação comum. Use em monograma, faixa de assinatura, destaque de KPI, foco e CTA secundário. Botão primário é tinta com texto branco.
- **Monograma:** quadrado 36–44px, raio 10px, fundo tinta, iniciais em volt em negrito. Favicon SVG inline com o mesmo monograma.
- **Referências:** Linear (hierarquia), Stripe (números/dinheiro), Apple HIG + Liquid Glass (controles flutuantes do ZinLeads).
- **Anti-referência (banido):** roxo com gradiente, Inter solitária + 3 cards genéricos, emoji como ícone funcional, lorem ipsum.

## 2. Tokens

```css
:root {
  --brand: #08080D;          /* ação principal (sobrescrito por imobiliária) */
  --brand-press: #000000;
  --brand-tint: rgba(8,8,13,.10);
  --volt: #D4FF3F;           /* assinatura (sobrescrito por imobiliária) */
  --volt-soft: rgba(212,255,63,.16);
  --canvas: #F5F5F7;
  --surface: #FFFFFF;
  --surface-2: #F2F2F7;
  --label: #1D1D1F;
  --label-2: rgba(60,60,67,.72);
  --label-3: rgba(60,60,67,.45);
  --separator: rgba(60,60,67,.14);
  --fill: rgba(118,118,128,.12);
}
```

- **Tipografia:** `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto`; corpo 15–16px/1.5; títulos com `letter-spacing: -.02em`; números sempre `tabular-nums` (`R$ 1.234,56`, pt-BR).
- **Escala:** display 36–60/700, h1 24–30/700, h2 18–22/600, corpo 15–16, caption 11–12.
- **Espaçamento:** escala 8pt (4/8/12/16/24/32/48/64); container máx. 1280, gutter 16 mobile / 24 desktop.
- **Raios concêntricos:** externo 26px (hero/sheets), grupos 18px, controles 10px, pílulas 999px.
- **Sombras:** `card` `0 1px 2px rgba(0,0,0,.05)`; `glass` `0 10px 40px rgba(0,0,0,.14), 0 2px 6px rgba(0,0,0,.06)`.
- **Vidro:** `rgba(255,255,255,.74)` + `blur(28px) saturate(180%)` — só em camada de controle (busca/header), nunca no conteúdo.
- **Movimento:** `cubic-bezier(.2,.8,.2,1)` em 120–300ms, `transform/opacity`, `:active scale(.98)`; `prefers-reduced-motion` desliga tudo.

## 3. Componentes

| Componente | Regra |
|---|---|
| Botão primário | fundo tinta, texto branco, 40–48px, `active:scale(.98)`; um por tela |
| Botão volt | fundo volt, texto tinta, negrito — CTA comercial (WhatsApp, "Ver imóveis") |
| Botão secundário/ghost | borda separador ou fundo transparente; perigo só vermelho com confirmação |
| Campo | 40–44px, fundo branco, borda 1px, fonte 16px (sem zoom iOS), label sempre visível, erro em vermelho abaixo |
| Badge | pílula 11px/600; volt = destaque/novo, verde = publicado/ok, âmbar = atenção, vermelho = erro |
| Card de imóvel | foto 4:3, badges sobrepostos, título 2 linhas, metadados com Lucide 15px, preço `tabular` 20px, seta circular tinta |
| KPI | número 30–36px tabular; principal em painel tinta com número volt; demais em cards claros |
| Sidebar do painel | 250px fixa, fundo tinta, borda superior volt, itens em pílula; seleção `volt/15` + ring `volt/30` |
| Toast/alerta | sucesso verde-soft, erro vermelho-soft, sempre com texto (nunca só cor) |

## 4. Padrões por tela

- **Home:** hero tinta com pattern de pontos volt, título grande, CTAs; barra de busca em vidro sobrepondo o fim do hero; faixa de 3 KPIs; grid de destaque; bloco "como funciona"; contato; rodapé tinta.
- **Listagem:** título + busca + chips de filtro (pílulas, rolagem horizontal no mobile); contador de resultados; grid 1/2/3 colunas; vazio com CTA.
- **Detalhe:** galeria 16:10 + miniaturas; dados em coluna sticky com preço e CTA de WhatsApp; formulário de contato pré-preenchido com o título do imóvel; relacionados abaixo.
- **Painel:** sidebar tinta + conteúdo claro; página começa com eyebrow/título/descrição e uma ação primária à direita; tabelas densas mas respiráveis (linha ~52px).

## 5. Estados obrigatórios

Toda tela/formulário cobre: **vazio** (título + frase + ação), **carregando** (skeleton ou spinner inline com `aria-busy`), **erro** (vermelho-soft + o que aconteceu + tentar de novo), **sucesso** (confirmação inline), **ideal**.

## 6. Acessibilidade (innegociável)

- Foco visível: `outline 3px var(--volt) + offset 2px` em todo elemento interativo.
- Alvos ≥44px nas ações principais; inputs com 16px; contraste ≥4.5:1 em texto e ≥3:1 em UI grande.
- HTML semântico (`nav`, `main`, `article`, `table`), `aria-label`/`aria-pressed` onde precisa, `role="alert"`/`role="status"` em mensagens.
- Teclado 100%; zoom 200% sem quebrar; ícones Lucide 16–20px, stroke 2.
- `SmartImage` sempre com `alt` e fallback local (`/images/placeholder.svg`).

## 7. Checklist antes de entregar

- [ ] Um botão primário por tela, hierarquia clara
- [ ] Cores vêm das CSS vars (tema da imobiliária), nunca hex solto no JSX
- [ ] 5 estados implementados
- [ ] `tabular-nums` em dinheiro/números e formatação pt-BR
- [ ] Foco visível, labels, ARIA, reduced-motion
- [ ] Sem slop: sem lorem, sem 3 cards genéricos, sem emoji decorativo
- [ ] `npm run verify` e fluxo afetado testados

---
*Versão 1.0 — 02/12/2026. Base: ID Zinbox (ink `#08080D` + volt `#D4FF3F`), design system ZinLeads e contrato de acessibilidade zinbox-loja.*
