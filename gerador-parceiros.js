/* =========================================================
   Gera as 3 paginas de parceria (vidracarias, marcenarias,
   arquitetos) a partir de um template unico.
   Elas diferem em ~20 strings. Manter 3 HTMLs a mao e o
   caminho garantido para uma sair do padrao.

   Uso:  node gerador-parceiros.js
   Saida: vidracarias.html · marcenarias.html · arquitetos.html
   (HTML estatico: publicar nao precisa deste script)

   REGRA DE ESTILO: nada de travessao no texto visivel.
   O verificador scripts/checa-copy-site.js reprova.
   ========================================================= */

const fs = require('fs');
const path = require('path');

const FONE = '5551993658201';
const FONE_EXIBE = '(51) 99365-8201';
const ENDERECO = 'R. Padre João Batista Réus, 1322, sobreloja, Caminho Novo';
const CIDADE = 'Palhoça/SC, 88132-300';
const MAPS = 'https://www.google.com/maps/search/?api=1&query=R.+Padre+Jo%C3%A3o+Batista+R%C3%A9us%2C+1322+-+Caminho+Novo%2C+Palho%C3%A7a+-+SC%2C+88132-300';

const zap = (msg) =>
  'https://api.whatsapp.com/send/?phone=' + FONE + '&type=phone_number&app_absent=0&text=' +
  encodeURIComponent(msg);

/* ---------------- conteudo por pagina ---------------- */
const PAGINAS = [
  {
    arquivo: 'vidracarias.html',
    slug: 'vidracarias',
    publico: 'vidraçarias',
    titulo: 'Horizon | Persianas white label para vidraçarias',
    descricao: 'Todo cliente que fecha sacada precisa de persiana logo depois. Agregue à mesma proposta, sem estoque e sem showroom, e some de R$ 400 a R$ 1.000 por obra.',
    eyebrow: 'Para vidraçarias',
    h1: 'Persianas <em>white label</em> para a sua vidraçaria.',
    lead: 'Somos fábrica. Todo cliente que fecha sacada com você precisa de persiana logo depois, e ela pode sair com a marca da sua vidraçaria, sem carregar o nome de uma marca grande. Sem estoque e sem showroom.',
    stats: [
      ['R$ 400 a 1.000', 'de margem em cada obra'],
      ['até 40%', 'abaixo do preço de vitrine'],
      ['7 dias úteis', 'do pedido à peça pronta'],
    ],
    servico: 'fecha a sacada',
    momento: 'Você já está na obra, já tem a medida e já tem a confiança do cliente. É a venda mais barata que existe.',
    imagemSplit: 'assets/hero/05.webp',
    altSplit: 'Sacada envidraçada com persianas instaladas',
    marcaWhiteLabel: 'da sua vidraçaria',
    mostruario: 'o mostruário certo para vidraçaria',
    zapMsg: 'Olá, *Horizon*! Tenho vidraçaria e quero somar persianas às minhas obras.',
    calcPadrao: '700',
  },
  {
    arquivo: 'marcenarias.html',
    slug: 'marcenarias',
    publico: 'marcenarias',
    titulo: 'Horizon | Persianas white label para marcenarias',
    descricao: 'Quem aprova um planejado aprova a persiana do mesmo ambiente. Some de R$ 400 a R$ 1.000 por projeto, sem estoque e sem showroom.',
    eyebrow: 'Para marcenarias',
    h1: 'Persianas <em>white label</em> para a sua marcenaria.',
    lead: 'Somos fábrica. Quem aprova um planejado aprova a persiana do mesmo ambiente quase sem pensar, e ela pode sair com a marca da sua marcenaria. Você já tem a medida, a confiança e a visita feita.',
    stats: [
      ['R$ 400 a 1.000', 'de margem em cada projeto'],
      ['até 40%', 'abaixo do preço de vitrine'],
      ['7 dias úteis', 'do pedido à peça pronta'],
    ],
    servico: 'aprova o planejado',
    momento: 'A visita já está paga, a medida já está tirada e a confiança já está construída. A segunda venda custa quase nada.',
    imagemSplit: 'assets/products/rolo-blackout.webp',
    altSplit: 'Persiana blecaute em quarto com armário planejado',
    marcaWhiteLabel: 'da sua marcenaria',
    mostruario: 'o mostruário certo para marcenaria',
    zapMsg: 'Olá, *Horizon*! Tenho marcenaria e quero somar persianas aos meus projetos.',
    calcPadrao: '700',
  },
  {
    arquivo: 'arquitetos.html',
    slug: 'arquitetos',
    publico: 'arquitetos e decoradores',
    titulo: 'Horizon | Persianas white label para arquitetos e decoradores',
    descricao: 'Especifique com certificação internacional e preço até 40% abaixo da loja. Margem média acima de R$ 1.400 por projeto, com peças maquete do seu próprio projeto.',
    eyebrow: 'Para arquitetos e decoradores',
    h1: 'Persianas <em>white label</em> com a sua assinatura.',
    lead: 'Você já especifica a persiana. A diferença é comprar direto da fábrica, com certificação internacional e a peça entregue com a sua assinatura, em vez de mandar o seu cliente para o balcão de uma marca grande.',
    stats: [
      ['acima de R$ 1.400', 'de margem média por projeto'],
      ['até 40%', 'abaixo do preço de vitrine'],
      ['peças maquete', 'do seu próprio projeto'],
    ],
    servico: 'aprova o projeto',
    momento: 'A especificação já é sua. O que muda é quem fica com a margem da peça que você indicou.',
    imagemSplit: 'assets/hero/04.webp',
    altSplit: 'Ambiente projetado com persianas sob medida',
    marcaWhiteLabel: 'com a sua assinatura',
    mostruario: 'o mostruário e as peças maquete do seu projeto',
    zapMsg: 'Olá, *Horizon*! Sou arquiteto(a)/decorador(a) e quero especificar persianas com margem.',
    calcPadrao: '1400',
  },
];

/* ---------------- FAQ ---------------- */
const faq = (p) => [
  ['Preciso investir em estoque ou showroom?',
    'Não. Você trabalha com um mostruário simples e de custo baixo. A peça só entra em produção depois de vendida, então não existe capital parado. E 5% de cada venda voltam para você até recuperar o valor do mostruário.'],
  ['Quanto sobra para mim em cada venda?',
    'No Rolô da coleção Solar, entre R$ 400 e R$ 1.000 por cliente atendido. Em projeto com várias peças, passa de R$ 1.400. Varia conforme modelo, coleção, acionamento e tamanho da peça.'],
  ['Em quanto tempo a peça fica pronta?',
    'De 5 a 15 dias úteis conforme modelo e coleção. Rolô Solar e Blecaute saem em até 7 dias úteis. A loja de rua costuma prometer mais de 10, então o prazo passa a jogar a seu favor.'],
  ['E se o cliente aparecer com um preço menor?',
    'Nos modelos Rolô e nas coleções Solar e Blecaute, a gente ajuda você a cobrir esse preço. Perder venda por causa de tabela de fornecedor não faz sentido para nenhum dos dois lados.'],
  ['Como funciona o frete?',
    'Consulte a cobertura e o valor para a sua cidade conforme o volume de compra. Para distâncias maiores, indicamos transportadoras de confiança.'],
  ['Preciso ter exclusividade?',
    'Não. Continue comprando de quem já compra. A gente prefere ganhar o seu pedido todo mês a prender você num contrato.'],
  ['Com quem eu falo quando der problema?',
    'Direto com quem decide, e com retorno em até 24 horas em dia útil. Sem fila de atendimento e sem ficar sem resposta no meio de uma obra.'],
  ['Posso vender com a minha marca?',
    'Sim. Produzimos com a marca ' + p.marcaWhiteLabel + ', na sua etiqueta e no seu padrão de apresentação. O cliente compra de você.'],
  ['Qual é a garantia?',
    'Até 5 anos contra defeito de fabricação, no tecido e na motorização, conforme modelo e coleção. Garantia longa é o que evita que retrabalho coma a sua margem.'],
  ['Como eu começo?',
    'Chame no WhatsApp, marque 30 minutos de conversa, receba a tabela montada para o seu volume e ' + p.mostruario + '. A partir daí é vender.'],
];

/* ---------------- icones ---------------- */
const ICONE = {
  cifrao: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  etiqueta: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M9 15h6M9 11h3"/>',
  escudo: '<path d="M12 2 4 6v6c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10V6l-8-4Z"/><path d="m9 12 2 2 4-4"/>',
  trofeu: '<circle cx="12" cy="8" r="6"/><path d="m8.2 13.5-1.7 7.3L12 18l5.5 2.8-1.7-7.3"/>',
  linhas: '<path d="M4 7h16M4 12h16M4 17h10"/>',
};

const RAZOES = [
  ['etiqueta', 'White label com a sua marca', 'A peça sai com a sua etiqueta e o seu padrão. O cliente compra de você, sem levar o nome de uma marca grande junto.'],
  ['relogio', 'Produção rápida', 'Rolô Solar e Blecaute prontos em até 7 dias úteis, enquanto a loja de rua promete dez.'],
  ['cifrao', 'Preço de fornecedor', 'Tabela de fábrica, até 40% abaixo do que a vitrine cobra. Margem de manobra para cobrir o concorrente.'],
  ['escudo', 'Certificações comprovadas', 'Certificação de proteção UV, antichamas e hipoalergênico abre hospital, clínica, escola e academia. Ticket alto e menos disputa de preço.'],
  ['trofeu', 'Garantia de até 5 anos', 'Até 5 anos de garantia no tecido e no motor. Retrabalho é o que come a margem de quem compra barato demais.'],
  ['linhas', 'Sem exclusividade', 'Continue comprando de quem já compra. Parceria se ganha todo mês, não por contrato.'],
];

/* ---------------- template ---------------- */
function montar(p) {
  const perguntas = faq(p);
  const linkZap = zap(p.zapMsg);

  const faqHtml = perguntas.map(([q, a], i) => `          <details${i === 0 ? ' open' : ''}>
            <summary>${q}</summary>
            <p>${a}</p>
          </details>`).join('\n');

  const faqJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: perguntas.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }, null, 2);

  const statsHtml = p.stats.map(([v, r]) =>
    `        <div class="numeros__item"><strong>${v}</strong><span>${r}</span></div>`).join('\n');

  const razoesHtml = RAZOES.map(([ic, t, d]) => `          <article class="card">
            <div class="card__icone" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONE[ic]}</svg>
            </div>
            <h3>${t}</h3>
            <p>${d}</p>
          </article>`).join('\n');

  const opcao = (valor, rotulo) =>
    `<option value="${valor}"${p.calcPadrao === valor ? ' selected' : ''}>${rotulo}</option>`;

  return `<!doctype html>
<html lang="pt-BR">

<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${p.titulo}</title>
  <meta name="description" content="${p.descricao}" />
  <link rel="canonical" href="https://horizonads.com.br/${p.slug}" />
  <meta name="theme-color" content="#202A44" />

  <meta property="og:type" content="website" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:site_name" content="Horizon" />
  <meta property="og:title" content="${p.titulo}" />
  <meta property="og:description" content="${p.descricao}" />
  <meta property="og:image" content="https://horizonads.com.br/${p.imagemSplit}" />
  <meta property="og:url" content="https://horizonads.com.br/${p.slug}" />
  <meta name="twitter:card" content="summary_large_image" />

  <link rel="icon" type="image/svg+xml" href="assets/horizon/simbolo-horizonte.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Noto+Serif:wght@400;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="assets/css/estilo.css" />
  <link rel="preload" as="image" href="assets/hero/04.webp" fetchpriority="high" />

  <script type="application/ld+json">
${faqJson}
  </script>

  <script>
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", "wwr1x29gdv");
  </script>
</head>

<body>
  <a class="sr-only" href="#conteudo">Pular para o conteúdo</a>

  <header class="header">
    <div class="header__inner">
      <a class="header__logo" href="index.html" aria-label="Horizon, página inicial">
        <img src="assets/horizon/assinatura-branco.svg" alt="Horizon" width="132" height="28" />
      </a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-principal" aria-label="Abrir menu">
        <span></span><span></span><span></span>
      </button>
      <nav class="nav" id="menu-principal" aria-label="Navegação principal">
        <a href="#cadastro">Receber a tabela</a>
        <a href="#motivos">Por que muda</a>
        <a href="#duvidas">Dúvidas</a>
        <a href="index.html">Tenho loja</a>
      </nav>
      <a class="btn btn--primario header__cta" href="${linkZap}" target="_blank" rel="noreferrer">Ver a tabela</a>
    </div>
  </header>

  <main id="conteudo">

    <!-- HERO -->
    <section class="hero" id="inicio">
      <div class="hero__slides" aria-hidden="true">
        <div class="hero__slide is-ativo" style="background-image:url('assets/hero/04.webp')"></div>
        <div class="hero__slide" style="background-image:url('assets/hero/05.webp')"></div>
        <div class="hero__slide" style="background-image:url('assets/hero/07.webp')"></div>
        <div class="hero__slide" style="background-image:url('assets/hero/01.webp')"></div>
        <div class="hero__slide" style="background-image:url('assets/hero/03.webp')"></div>
      </div>
      <div class="hero__veu" aria-hidden="true"></div>

      <div class="container hero__grid">
        <div>
          <p class="eyebrow eyebrow--claro">${p.eyebrow}</p>
          <h1>${p.h1}</h1>
          <p class="hero__lead">${p.lead}</p>
          <ul class="hero__selos">
            <li>White label, a marca é sua</li>
            <li>Certificações internacionais</li>
            <li>Garantia de até 5 anos</li>
            <li>Sem estoque e sem showroom</li>
          </ul>
          <div class="btn-grupo">
            <a class="btn btn--primario" href="${linkZap}" target="_blank" rel="noreferrer">Ver a tabela de fornecimento</a>
            <a class="btn btn--vazado" href="#cadastro">Fazer a conta</a>
          </div>
        </div>

        <aside class="captura" id="cadastro" aria-labelledby="t-form">
          <p class="captura__titulo" id="t-form">Receba a tabela de fornecimento</p>
          <p class="captura__sub">Preencha e a gente manda a tabela e as condições no seu WhatsApp.</p>

          <form class="captura__campos" data-form-lead data-msg="${p.zapMsg}" novalidate>
            <div class="campo">
              <label for="f-nome">Seu nome</label>
              <input id="f-nome" name="nome" type="text" autocomplete="name" placeholder="Como podemos te chamar"
                required />
              <span class="erro">Preencha o seu nome.</span>
            </div>
            <div class="campo">
              <label for="f-loja">Nome da loja</label>
              <input id="f-loja" name="loja" type="text" autocomplete="organization" placeholder="A sua empresa"
                required />
              <span class="erro">Preencha o nome da loja.</span>
            </div>
            <div class="captura__campos captura__campos--duplo">
              <div class="campo">
                <label for="f-fone">WhatsApp</label>
                <input id="f-fone" name="telefone" type="tel" autocomplete="tel" inputmode="tel"
                  placeholder="(00) 00000-0000" required />
                <span class="erro">Telefone com DDD.</span>
              </div>
              <div class="campo">
                <label for="f-email">E-mail</label>
                <input id="f-email" name="email" type="email" autocomplete="email" placeholder="voce@empresa.com.br"
                  required />
                <span class="erro">E-mail inválido.</span>
              </div>
            </div>
            <button class="btn btn--verde captura__cta" type="submit">Quero a tabela</button>
          </form>

          <p class="captura__aviso">Resposta em até 24 horas em dia útil. Sem spam e sem lista de e-mail.</p>

          <div class="captura__ok" role="status" aria-live="polite">
            <strong>Recebemos os seus dados.</strong>
            <p>Abrimos o WhatsApp para você confirmar. Se não abrir, chame no (51) 99365-8201.</p>
          </div>
        </aside>
      </div>

      <div class="container">
        <div class="hero__pontos" aria-hidden="true">
          <span class="is-ativo"></span><span></span><span></span><span></span><span></span>
        </div>
      </div>
    </section>

    <!-- NÚMEROS -->
    <section class="numeros" aria-label="A parceria em números">
      <div class="container numeros__grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
${statsHtml}
      </div>
    </section>

    <!-- O MOMENTO -->
    <section class="secao" aria-labelledby="t-dif">
      <div class="container split revela">
        <div>
          <p class="eyebrow">A segunda venda</p>
          <h2 class="titulo-secao" id="t-dif">O cliente mais caro do mês é o que você já conquistou.</h2>
          <p class="lead">
            Você gastou anúncio, tempo e visita para chegar até ele. Quando ele ${p.servico}, a próxima compra
            dele já está decidida: falta só saber de quem.
          </p>
          <p class="lead">${p.momento}</p>
          <ul class="lista-check">
            <li>Sem estoque parado e sem showroom para manter.</li>
            <li>Você apresenta e fecha, a produção começa depois da venda.</li>
            <li>5% de cada venda voltam até você recuperar o mostruário.</li>
            <li>Peça com a marca ${p.marcaWhiteLabel}, se você quiser.</li>
          </ul>
          <div class="btn-grupo" style="margin-top:1.75rem">
            <a class="btn btn--verde" href="${linkZap}" target="_blank" rel="noreferrer">Quero começar</a>
          </div>
        </div>
        <div class="split__midia">
          <img src="${p.imagemSplit}" alt="${p.altSplit}" loading="lazy" width="900" height="700" />
        </div>
      </div>
    </section>

    <!-- MOTIVOS -->
    <section class="secao secao--escura" id="motivos" aria-labelledby="t-mot">
      <div class="container">
        <p class="eyebrow eyebrow--claro" style="text-align:center">Por que muda</p>
        <h2 class="titulo-secao titulo-secao--centro" id="t-mot">Seis motivos que o seu cliente sente no produto.</h2>
        <div class="cards revela">
${razoesHtml}
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="secao secao--nevoa" id="duvidas" aria-labelledby="t-faq">
      <div class="container">
        <p class="eyebrow eyebrow--centro" style="text-align:center">Dúvidas</p>
        <h2 class="titulo-secao titulo-secao--centro" id="t-faq">O que ${p.publico} perguntam antes de começar.</h2>
        <div class="faq">
${faqHtml}
        </div>
      </div>
    </section>

    <!-- CTA FINAL -->
    <section class="secao secao--escura" id="contato" aria-labelledby="t-cta">
      <div class="container" style="text-align:center">
        <p class="eyebrow eyebrow--claro">Próximo passo</p>
        <h2 class="titulo-secao titulo-secao--centro" id="t-cta">Trinta minutos resolvem se faz sentido pra você.</h2>
        <p class="lead lead--centro" style="text-align:center">
          Se não fizer sentido, a gente fala isso na própria reunião e não toma mais o seu tempo.
          Atendimento de segunda a sexta, até as 18h.
        </p>
        <div class="btn-grupo" style="justify-content:center;margin-top:1.75rem">
          <a class="btn btn--verde" href="${linkZap}" target="_blank" rel="noreferrer">Falar agora no WhatsApp</a>
          <a class="btn btn--vazado" href="tel:+${FONE}">Ligar: ${FONE_EXIBE}</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer__grid">
        <div>
          <img class="footer__logo" src="assets/horizon/assinatura-branco.svg" alt="Horizon" width="150" height="32" />
          <p>Fábrica de persianas white label sob medida para lojistas, vidraçarias, marcenarias, arquitetos e decoradores.</p>
        </div>
        <div>
          <h4>Para o seu negócio</h4>
          <ul>
            <li><a href="vidracarias.html">Vidraçarias</a></li>
            <li><a href="marcenarias.html">Marcenarias</a></li>
            <li><a href="arquitetos.html">Arquitetos e decoradores</a></li>
            <li><a href="index.html">Tenho loja</a></li>
          </ul>
        </div>
        <div>
          <h4>Contato</h4>
          <ul>
            <li><a href="tel:+${FONE}">${FONE_EXIBE}</a></li>
            <li><a href="${MAPS}" target="_blank" rel="noreferrer">${ENDERECO}<br />${CIDADE}</a></li>
            <li>Segunda a sexta, até as 18h</li>
          </ul>
        </div>
      </div>
      <div class="footer__base">
        <span>© <span id="ano">2026</span> Horizon. Todos os direitos reservados.</span>
      </div>
    </div>
  </footer>

  <div class="barra-mobile">
    <a class="btn btn--verde" href="${linkZap}" target="_blank" rel="noreferrer">Ver a tabela no WhatsApp</a>
  </div>

  <a class="zap-float" href="${linkZap}" target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp">
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.1 3C9.5 3 4.1 8.4 4.1 15c0 2.1.6 4.2 1.6 6L4 28.1l7.3-1.7c1.7.9 3.6 1.4 5.5 1.4h.1c6.6 0 12-5.4 12-12S22.7 3 16.1 3zm6.9 17.1c-.3.8-1.7 1.5-2.4 1.6-.6.1-1.4.1-2.2-.1-.5-.1-1.1-.4-1.9-.7-3.3-1.4-5.5-4.7-5.6-4.9-.2-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.5.7 1.8.8 1.9.1.2.1.3 0 .5-.1.2-.2.4-.3.5-.2.2-.3.3-.5.5-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1.2-.2.8-.9 1-1.1.2-.3.5-.3.8-.2.3.1 1.9.9 2.2 1.1.3.2.5.3.6.4.1.2.1.9-.2 1.7z" />
    </svg>
  </a>

  <script>document.getElementById('ano').textContent = new Date().getFullYear();</script>
  <script src="assets/js/site.js" defer></script>
</body>

</html>
`;
}

for (const p of PAGINAS) {
  fs.writeFileSync(path.join(__dirname, p.arquivo), montar(p), 'utf8');
  console.log('gerado:', p.arquivo);
}
