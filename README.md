# Horizon | Site de fornecimento de persianas

Landing page de conversão da **Horizon** para fornecimento de persianas a lojistas,
vidraçarias, marcenarias, arquitetos e decoradores.

Nasceu do site do parceiro DM2 Ambientes (`dm2ambientes.vercel.app`), que era um SPA
React/Vite. O conteúdo foi extraído dos bundles, a estrutura foi refeita em HTML estático
e a marca passou a ser Horizon do começo ao fim.

---

## No ar

**https://joaquim-glitch.github.io/horizon-persianas/**

GitHub Pages, repo `joaquim-glitch/horizon-persianas`. Para atualizar: copiar a pasta
para o clone do repo, commitar e dar push. O build sai em cerca de 30 segundos.

## Formulário de captura

Hero das 4 páginas principais. Campos: nome, nome da loja, WhatsApp e e-mail.
Valida em tempo real, mascara o telefone, e ao enviar abre o WhatsApp com todos os
dados e a origem do lead já na mensagem. Não precisa de back-end.

Para mandar o lead direto ao CRM, existe um ponto marcado em `assets/js/site.js`
(procure por "webhook do n8n"): é um `fetch` de uma linha para
`n8n.horizonads.com.br`. Digo quando quiser que eu monte o fluxo.

## Como publicar em outro lugar

Projeto 100% estático, sem build.

```bash
cd app/horizon-persianas
vercel --prod
```

`vercel.json` já traz `cleanUrls: true`, então as URLs ficam `/vidracarias`,
`/marcenarias`, `/arquitetos` e `/links`, sem `.html`.

---

## Estrutura

```
app/horizon-persianas/
├─ index.html               home, público lojista
├─ vidracarias.html         ┐
├─ marcenarias.html         ├ geradas por gerador-parceiros.js
├─ arquitetos.html          ┘
├─ links.html               linktree, noindex
├─ gerador-parceiros.js     template das 3 páginas de parceria
├─ checa-copy.js            VERIFICADOR, roda antes de publicar
├─ vercel.json · robots.txt · sitemap.xml
└─ assets/
   ├─ css/estilo.css        design system inteiro, um arquivo
   ├─ js/site.js            menu, hero, formulário, rastreio, esteiras
   ├─ horizon/              assinatura e símbolo do brand kit
   └─ hero/ products/ clients/ certifications/
```

### Antes de qualquer publicação

```bash
node checa-copy.js
```

Falha alto se achar travessão, sobra da marca antiga, telefone antigo, asset quebrado,
JSON-LD inválido, `alt` faltando, meta faltando ou mojibake de encoding.
Existe porque revisar cinco HTMLs a olho nu não pega nada disso.

### Editar as páginas de parceria

Não edite os três HTMLs à mão. Eles diferem em umas 20 strings e uma sai do padrão na
primeira distração. Edite o objeto `PAGINAS` em `gerador-parceiros.js` e rode
`node gerador-parceiros.js`.

---

## A cópia

A página não vende persiana. Vende **faturamento**. Toda a hierarquia parte disso.

| Camada | O que faz |
|---|---|
| H1 | Promessa de dinheiro, não de produto: "Sua loja fatura mais com o mesmo anúncio" |
| Formulário no hero | Nome, loja, WhatsApp e e-mail, antes de o lojista rolar a página |
| Barra de números | Margem, prazo, desconto e a nota 5,0 do Google |
| O problema | O orçamento que some para a loja da frente |
| Seis motivos | Todos começam com "Você": preço, prazo, marca, laudo, pós venda, liberdade |
| Produtos | Não é catálogo, é argumento de venda por peça |
| FAQ | Objeção de quem vai trocar de fornecedor, não dúvida de consumidor |

Regras de escrita, valem para qualquer alteração futura:

1. **Nada de travessão.** O verificador reprova. Use vírgula, dois pontos ou ponto.
2. **Nada de CAIXA ALTA gritada.** Ênfase se faz com hierarquia.
3. **Sem número que não dê para provar.** Toda faixa citada tem origem declarada.
4. **Lojista falando com lojista.** Sem jargão de agência.

---

## Rastreio de origem do lead

`assets/js/site.js` intercepta todo link de WhatsApp e acrescenta uma linha na mensagem:

```
[origem: pag=/vidracarias | source=facebook | campaign=... | content=<ad.id>]
```

Pega `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid` e
`fbclid`. Sem isso o lead chega no WhatsApp sem dizer de qual anúncio veio, e some da
análise de MQL.

O formulário vai além: monta a mensagem já com nome, loja, telefone, e-mail e origem.
O lead chega identificado, sem o vendedor precisar perguntar nada básico.

---

## Dados da Horizon usados no site

| Campo | Valor |
|---|---|
| WhatsApp e telefone | (51) 99365-8201 |
| Endereço | R. Padre João Batista Réus, 1322, sobreloja, Caminho Novo, Palhoça/SC, 88132-300 |
| Atendimento | Segunda a sexta, até as 18h |
| Prova social | 5,0 no Google |

## Pendências

1. **E-mail e Instagram.** Não foram colocados porque eu não tinha os corretos da Horizon.
   Assim que vierem, entram no bloco de contato e no `LocalBusiness` do JSON-LD.
2. **Domínio.** `canonical`, `og:url` e `sitemap.xml` apontam para `horizonads.com.br`.
   Se a página for para um subdomínio ou subpasta, ajustar nos cinco HTMLs e no sitemap.
3. **Clarity.** O script de mapa de calor está com o ID herdado do site de origem
   (`wwr1x29gdv`). Trocar pelo ID da conta da Horizon.
4. **Números da operação.** Margem de R$ 400 a R$ 1.000, prazo de 7 dias úteis, até 40%
   abaixo de vitrine, 5 anos de garantia e certificações vieram do material de origem.
   Confirmar cada um antes de publicar, porque agora são promessa da Horizon.
5. **Fotos.** As imagens são do site de origem. Vale trocar por material próprio.
