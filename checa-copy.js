/* =========================================================
   Verificador do site. Roda em 1 segundo, falha alto.
   Existe porque revisar 5 HTMLs a olho nu nao pega:
     1. travessao (regra do Joca: nao usar)
     2. sobra de marca antiga (DM2, dm2ambientes, Cambui)
     3. telefone antigo (19 99966-1974)
     4. asset que nao existe mais
     5. JSON-LD quebrado, alt faltando, meta faltando
     6. mojibake de encoding

   Uso: node checa-copy.js
   Sai com codigo 1 se achar qualquer coisa.
   ========================================================= */

const fs = require('fs');
const path = require('path');

const RAIZ = __dirname;
const PAGINAS = ['index.html', 'vidracarias.html', 'marcenarias.html', 'arquitetos.html', 'links.html'];

// travessao (em dash) e meia risca (en dash), montados por codigo para o
// proprio arquivo nao depender de encoding na leitura
const TRAVESSAO = String.fromCharCode(0x2014);
const MEIA_RISCA = String.fromCharCode(0x2013);

const PROIBIDOS = [
  { termo: TRAVESSAO, rotulo: 'travessao (—)' },
  { termo: MEIA_RISCA, rotulo: 'meia risca (–)' },
  { termo: 'DM2', rotulo: 'marca antiga "DM2"' },
  { termo: 'dm2ambientes', rotulo: 'dominio antigo' },
  { termo: 'Cambu', rotulo: 'bairro antigo (Cambui)' },
  { termo: '5519999661974', rotulo: 'WhatsApp antigo' },
  { termo: '9966-1974', rotulo: 'telefone antigo' },
  { termo: 'Miranda', rotulo: 'nome do socio antigo' },
  // "placeholder" so vale como erro no texto visivel. Como atributo de input
  // e legitimo, entao a regra ignora a forma placeholder="...".
  { regex: /placeholder(?!=")/g, rotulo: 'texto placeholder no conteudo' },
];

const erros = [];

for (const pag of PAGINAS) {
  const arq = path.join(RAIZ, pag);
  if (!fs.existsSync(arq)) { erros.push(pag + ': arquivo nao existe'); continue; }
  const html = fs.readFileSync(arq, 'utf8');

  for (const { termo, regex, rotulo } of PROIBIDOS) {
    const n = regex ? (html.match(regex) || []).length : html.split(termo).length - 1;
    if (n > 0) erros.push(pag + ': ' + n + 'x ' + rotulo);
  }

  const MOJIBAKE = new RegExp(String.fromCharCode(0xc3) + [String.fromCharCode(0x80), String.fromCharCode(0xbf)].join(String.fromCharCode(45)).replace(/^/, String.fromCharCode(91)) + String.fromCharCode(93));
  if (MOJIBAKE.test(html)) erros.push(pag + ': mojibake de encoding');
  const TEM_ACENTO = new RegExp(String.fromCharCode(91, 0xe7, 0xe3, 0xe9, 93));
  if (!TEM_ACENTO.test(html)) erros.push(pag + ': sem acentos, suspeito');

  // assets locais
  const refs = [...html.matchAll(/(?:src|href)="(?!https?:|mailto:|tel:|#|\/")([^"]+)"/g)].map((m) => m[1]);
  for (const r of new Set(refs)) {
    if (r === '/') continue;
    const alvo = path.join(RAIZ, decodeURIComponent(r.split('?')[0].split('#')[0]));
    if (!fs.existsSync(alvo)) erros.push(pag + ': asset faltando -> ' + r);
  }
  for (const b of new Set([...html.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]))) {
    if (!fs.existsSync(path.join(RAIZ, b))) erros.push(pag + ': imagem de fundo faltando -> ' + b);
  }

  // JSON-LD
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].forEach((m, i) => {
    try { JSON.parse(m[1]); } catch (e) { erros.push(pag + ': JSON-LD #' + (i + 1) + ' invalido'); }
  });

  // basico de SEO e acessibilidade
  for (const t of ['<title>', 'name="description"', 'rel="canonical"', 'og:image', 'lang="pt-BR"']) {
    if (!html.includes(t)) erros.push(pag + ': falta ' + t);
  }
  [...html.matchAll(/<img\b[^>]*>/g)].forEach((t) => {
    if (!/\balt=/.test(t[0])) erros.push(pag + ': img sem alt -> ' + t[0].slice(0, 60));
  });

  // uma CTA de WhatsApp no minimo
  if (!html.includes('api.whatsapp.com')) erros.push(pag + ': nenhuma CTA de WhatsApp');
}

if (erros.length) {
  console.error('REPROVADO (' + erros.length + '):\n- ' + erros.join('\n- '));
  process.exit(1);
}
console.log('OK: 5 paginas limpas. Sem travessao, sem marca antiga, assets e SEO conferidos.');
