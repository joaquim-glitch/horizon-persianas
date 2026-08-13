/* =========================================================
   Horizon, comportamento do site
   Sem dependências. Tudo progressivo: se o JS falhar,
   o conteúdo continua legível (é HTML estático).
   ========================================================= */
(function () {
  'use strict';

  var FONE = '5551993658201';

  /* ---------- menu mobile ---------- */
  var btnMenu = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btnMenu && nav) {
    btnMenu.addEventListener('click', function () {
      var aberto = btnMenu.getAttribute('aria-expanded') === 'true';
      btnMenu.setAttribute('aria-expanded', String(!aberto));
      nav.classList.toggle('is-aberta', !aberto);
      document.body.style.overflow = !aberto ? 'hidden' : '';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName !== 'A') return;
      btnMenu.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-aberta');
      document.body.style.overflow = '';
    });
  }

  /* ---------- hero: troca de fotos ---------- */
  var slides = document.querySelectorAll('.hero__slide');
  var pontos = document.querySelectorAll('.hero__pontos span');
  if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var atual = 0;
    setInterval(function () {
      slides[atual].classList.remove('is-ativo');
      if (pontos[atual]) pontos[atual].classList.remove('is-ativo');
      atual = (atual + 1) % slides.length;
      slides[atual].classList.add('is-ativo');
      if (pontos[atual]) pontos[atual].classList.add('is-ativo');
    }, 5200);
  }

  /* ---------- revelar seções ao rolar ---------- */
  var alvos = document.querySelectorAll('.revela');
  if (alvos.length && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visivel');
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    alvos.forEach(function (a) { obs.observe(a); });
  } else {
    alvos.forEach(function (a) { a.classList.add('is-visivel'); });
  }

  /* ---------- esteiras: marcas atendidas e certificações ---------- */
  var MARCAS = ['A Academia', 'Azul', 'Blue Tree Hotels', 'Bosch', 'Cargill', 'Ciranda', 'Coca-Cola',
    'Copersucar', 'Dell', 'Dra Edilene', 'EAC', 'Eco Vila', 'Educação Adventista', 'Faveiro', 'Globo',
    'Grand Hyatt', 'Grupo Abril', 'Helbor', 'Hospital Unicamp', 'IHARA', 'Johnson and Johnson',
    'Lake Vilas', 'Life Fitness', 'Med Plex', 'Meirelles', 'MultiPharma', 'Patriani', 'Petrobras',
    'Plaenge', 'Psicologa Denise', 'Santo André', 'Shelton', 'Sky FIT', 'Sorrifácil', 'Swiss Park',
    'Taormina', 'Tegra', 'terra', 'Tryp', 'Unilever', 'Unimed', 'VW'];
  var CERTIFICADOS = ['44', '45', '46', '47', '48', '49', '50', '51', '52'];

  var alvoMarcas = document.querySelector('[data-clientes]');
  if (alvoMarcas) {
    alvoMarcas.innerHTML = MARCAS.map(function (m) {
      return '<img src="assets/clients/' + encodeURIComponent(m) + '.png" alt="' + m +
        '" loading="lazy" width="120" height="54">';
    }).join('');
  }
  var alvoCert = document.querySelector('[data-certificados]');
  if (alvoCert) {
    alvoCert.innerHTML = CERTIFICADOS.map(function (c) {
      return '<img src="assets/certifications/' + c +
        '.webp" alt="Selo de certificação" loading="lazy" width="120" height="76">';
    }).join('');
  }

  /* ---------- esteira infinita: duplica o conteúdo ---------- */
  document.querySelectorAll('.esteira__trilho').forEach(function (trilho) {
    trilho.innerHTML += trilho.innerHTML;
  });

  /* ---------- rastreio: leva a origem do lead para o WhatsApp ---------- */
  // Sem isso o lead chega sem saber de qual anúncio/página veio.
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  function origemDoLead() {
    var busca = new URLSearchParams(window.location.search);
    var partes = [];
    PARAMS.forEach(function (p) {
      var v = busca.get(p);
      if (v) partes.push(p.replace('utm_', '') + '=' + v);
    });
    var pagina = window.location.pathname.replace(/\/$/, '') || '/home';
    partes.unshift('pag=' + pagina);
    return partes.join(' | ');
  }
  var origem = origemDoLead();
  document.querySelectorAll('a[href*="api.whatsapp.com"]').forEach(function (a) {
    try {
      var url = new URL(a.href);
      var texto = url.searchParams.get('text') || '';
      url.searchParams.set('text', texto + '\n\n[origem: ' + origem + ']');
      a.href = url.toString();
    } catch (e) { /* link malformado: deixa como está */ }
  });

  /* ---------- formulário de captura ----------
     Sem back-end: valida, monta a mensagem e abre o WhatsApp já
     preenchido. Para mandar o lead direto ao CRM, basta um fetch
     para o webhook do n8n no lugar marcado abaixo. */
  var form = document.querySelector('[data-form-lead]');
  if (form) {
    var cartao = form.closest('.captura');

    function so(digitos) { return (digitos || '').replace(/\D/g, ''); }

    // máscara de telefone enquanto digita
    var campoFone = form.querySelector('[name="telefone"]');
    if (campoFone) {
      campoFone.addEventListener('input', function () {
        var d = so(campoFone.value).slice(0, 11);
        var out = d;
        if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
        if (d.length > 7) {
          var corte = d.length > 10 ? 7 : 6;
          out = '(' + d.slice(0, 2) + ') ' + d.slice(2, corte) + '-' + d.slice(corte);
        }
        campoFone.value = out;
      });
    }

    function valido(campo) {
      var v = campo.value.trim();
      if (campo.name === 'telefone') return so(v).length >= 10;
      if (campo.name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      return v.length >= 2;
    }

    form.querySelectorAll('input').forEach(function (campo) {
      campo.addEventListener('blur', function () {
        campo.setAttribute('aria-invalid', valido(campo) ? 'false' : 'true');
      });
      campo.addEventListener('input', function () {
        if (campo.getAttribute('aria-invalid') === 'true' && valido(campo)) {
          campo.setAttribute('aria-invalid', 'false');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var campos = [].slice.call(form.querySelectorAll('input'));
      var quebrou = null;
      campos.forEach(function (campo) {
        var ok = valido(campo);
        campo.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !quebrou) quebrou = campo;
      });
      if (quebrou) { quebrou.focus(); return; }

      var dados = {};
      campos.forEach(function (campo) { dados[campo.name] = campo.value.trim(); });
      dados.origem = origem;
      dados.pagina = window.location.pathname;

      // AQUI entra o webhook do n8n quando quiser o lead no CRM:
      // fetch('https://n8n.horizonads.com.br/webhook/lead-persianas', {
      //   method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(dados)
      // });

      if (window.clarity) { try { window.clarity('event', 'lead_form'); } catch (err) { } }

      var base = form.getAttribute('data-msg') || 'Olá, *Horizon*! Quero receber a tabela de fornecimento.';
      var msg = base +
        '\n\nNome: ' + dados.nome +
        '\nLoja: ' + dados.loja +
        '\nWhatsApp: ' + dados.telefone +
        '\nE-mail: ' + dados.email +
        '\n\n[origem: ' + origem + ']';

      window.open(
        'https://api.whatsapp.com/send/?phone=' + FONE + '&type=phone_number&app_absent=0&text=' +
        encodeURIComponent(msg),
        '_blank'
      );

      if (cartao) cartao.classList.add('is-enviado');
    });
  }

  /* ---------- FAQ: só uma aberta por vez ---------- */
  var faqs = document.querySelectorAll('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqs.forEach(function (outro) { if (outro !== d) outro.open = false; });
    });
  });
})();
