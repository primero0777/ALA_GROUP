/* ARCHIRAM BUILDING : thème, langue FR/EN, menu, formulaires WhatsApp, galerie. */
(function () {
  'use strict';
  var WA = '22898067744';
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var lang = store.get('ala-lang') === 'en' ? 'en' : 'fr';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var t = function (fr, en) { return lang === 'en' ? en : fr; };

  /* ---------- langue : le français est dans le HTML, l'anglais dans data-en ---------- */
  var ATTRS = ['alt', 'aria-label', 'placeholder', 'title', 'content'];
  function applyLang(l) {
    lang = l;
    root.lang = l;
    $$('[data-en]').forEach(function (el) {
      if (el.dataset.fr === undefined) el.dataset.fr = el.tagName === 'TITLE' ? el.textContent : el.innerHTML;
      var v = l === 'en' ? el.dataset.en : el.dataset.fr;
      if (el.tagName === 'TITLE') el.textContent = v; else el.innerHTML = v;
    });
    ATTRS.forEach(function (a) {
      $$('[data-en-' + a + ']').forEach(function (el) {
        var k = 'fr' + a.replace(/-/g, '');
        if (el.dataset[k] === undefined) el.dataset[k] = el.getAttribute(a) || '';
        el.setAttribute(a, l === 'en' ? el.getAttribute('data-en-' + a) : el.dataset[k]);
      });
    });
    var lbl = $('#langLabel');
    if (lbl) lbl.textContent = l === 'en' ? 'FR' : 'EN';
    var btn = $('#langBtn');
    if (btn) btn.setAttribute('aria-pressed', l === 'en' ? 'true' : 'false');
    clearErrors();
  }
  var langBtn = $('#langBtn');
  if (langBtn) langBtn.addEventListener('click', function () {
    var next = lang === 'fr' ? 'en' : 'fr';
    store.set('ala-lang', next);
    applyLang(next);
  });
  if (lang === 'en') applyLang('en');

  /* ---------- thème ---------- */
  var themeBtn = $('#themeBtn');
  function setTheme(v) {
    root.setAttribute('data-theme', v);
    store.set('ala-theme', v);
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', v === 'dark' ? '#0B1517' : '#F1F2EE');
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
  if (root.getAttribute('data-theme') === 'dark') setTheme('dark');

  /* ---------- menu mobile ---------- */
  var top = $('#top'), menuBtn = $('#menuBtn');
  function closeMenu() {
    if (!top.hasAttribute('data-open')) return;
    top.removeAttribute('data-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = top.hasAttribute('data-open');
      if (open) return closeMenu();
      top.setAttribute('data-open', '');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    });
    $$('#nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); menuBtn.focus(); } });
    window.matchMedia('(min-width: 961px)').addEventListener('change', closeMenu);
  }

  /* ---------- galerie : agrandissement dans un <dialog> ---------- */
  var lb = $('#lb');
  if (lb && lb.showModal) {
    $$('.gal__b').forEach(function (b) {
      b.addEventListener('click', function () {
        var img = $('#lbImg');
        img.src = b.dataset.full;
        img.alt = lang === 'en' ? b.dataset.capEn : b.dataset.cap;
        $('#lbCap').textContent = img.alt;
        lb.showModal();
      });
    });
    $('#lbClose').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  /* ---------- aides formulaires ---------- */
  function setErr(id, msg) {
    var field = document.getElementById(id), out = document.getElementById(id + '-err');
    if (out) out.textContent = msg || '';
    if (field) { if (msg) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid'); }
    return !msg;
  }
  function clearErrors() {
    $$('.fld__err').forEach(function (e) { e.textContent = ''; });
    $$('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
  }
  var MSG = function () { return {
    req: t('Ce champ est obligatoire.', 'This field is required.'),
    mail: t('Saisissez une adresse email valide.', 'Enter a valid email address.'),
    phone: t('Saisissez un numéro de téléphone valide.', 'Enter a valid phone number.'),
    type: t('Choisissez un type de projet.', 'Choose a project type.')
  }; };
  function val(id) { return document.getElementById(id).value.trim(); }
  function checkReq(id) { return setErr(id, val(id) ? '' : MSG().req); }
  function checkPhone(id) {
    var v = val(id);
    if (!v) return setErr(id, MSG().req);
    return setErr(id, v.replace(/\D/g, '').length >= 8 ? '' : MSG().phone);
  }
  function checkMail(id) {
    var v = val(id);
    return setErr(id, !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : MSG().mail);
  }
  function focusFirstError(form) { var f = $('[aria-invalid="true"]', form); if (f) f.focus(); }
  function openWA(text) {
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    window.open(url, '_blank', 'noopener');
    return url;
  }
  function selText(id) { var s = document.getElementById(id); return s.value ? s.options[s.selectedIndex].text : ''; }

  /* ---------- formulaire de contact ---------- */
  var cf = $('#contactForm');
  if (cf) cf.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = [checkReq('c-name'), checkPhone('c-phone'), checkMail('c-email'),
              setErr('c-type', val('c-type') ? '' : MSG().type), checkReq('c-msg')].every(Boolean);
    if (!ok) return focusFirstError(cf);
    var lines = [t('Bonjour ARCHIRAM BUILDING,', 'Hello ARCHIRAM BUILDING,'), '',
      t('Nom : ', 'Name: ') + val('c-name'),
      t('Téléphone : ', 'Phone: ') + val('c-phone')];
    if (val('c-email')) lines.push('Email : ' + val('c-email'));
    lines.push(t('Type de projet : ', 'Project type: ') + selText('c-type'), '', t('Message :', 'Message:'), val('c-msg'));
    openWA(lines.join('\n'));
  });

  /* ---------- devis en trois étapes ---------- */
  var df = $('#devisForm');
  if (df) {
    var step = 1, panes = $$('.wiz__pane', df), prev = $('#wPrev'), next = $('#wNext'), send = $('#wSend');
    var stepsEls = $$('.wiz__steps li');
    var show = function (n) {
      step = n;
      panes.forEach(function (p) { p.hidden = Number(p.dataset.pane) !== n; });
      stepsEls.forEach(function (s) {
        var k = Number(s.dataset.step);
        s.classList.toggle('is-on', k === n);
        s.classList.toggle('is-done', k < n);
        if (k === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      prev.hidden = n === 1; next.hidden = n === 3; send.hidden = n !== 3;
      var h = $('legend', panes[n - 1]); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    };
    var valid = function (n) {
      if (n === 1) {
        var okType = !!$('input[name="ptype"]:checked', df);
        document.getElementById('d-ptype-err').textContent = okType ? '' : MSG().type;
        return okType;
      }
      if (n === 2) return checkReq('d-desc');
      return [checkReq('d-name'), checkPhone('d-phone'), checkMail('d-email'), checkReq('d-city')].every(Boolean);
    };
    next.addEventListener('click', function () { if (valid(step)) show(step + 1); else focusFirstError(df); });
    prev.addEventListener('click', function () { show(step - 1); });
    $$('input[name="ptype"]').forEach(function (r) { r.addEventListener('change', function () { document.getElementById('d-ptype-err').textContent = ''; }); });
    df.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid(3)) return focusFirstError(df);
      var type = $('input[name="ptype"]:checked', df).closest('.opt').textContent.trim();
      var b = $('input[name="budget"]:checked', df);
      var lines = [t('Bonjour ARCHIRAM BUILDING, je souhaite un devis.', 'Hello ARCHIRAM BUILDING, I would like a quote.'), '',
        t('Type de projet : ', 'Project type: ') + type];
      if (b) lines.push(t('Budget estimé : ', 'Estimated budget: ') + $('strong', b.closest('.opt')).textContent);
      if (val('d-tl') || document.getElementById('d-tl').value) lines.push(t('Démarrage : ', 'Start: ') + selText('d-tl'));
      lines.push(t('Ville : ', 'City: ') + val('d-city'), '', t('Description :', 'Description:'), val('d-desc'), '',
        t('Nom : ', 'Name: ') + val('d-name'), t('Téléphone : ', 'Phone: ') + val('d-phone'));
      if (val('d-email')) lines.push('Email : ' + val('d-email'));
      var url = openWA(lines.join('\n'));
      $('#wRetry').href = url;
      df.hidden = true;
      $$('.wiz__steps').forEach(function (s) { s.hidden = true; });
      var ok = $('#wOk'); ok.hidden = false; ok.focus();
    });
  }
})();

/* Animations au défilement */
(function () {
  var root = document.documentElement;
  var top = document.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var groups = ['.sec__head > *', '.idx__g', '.steps__i', '.pill', '.trio > *', '.split__text > *', '.split__media', '.gal__b', '.vals > *', '.faq__item', '.cta__in > *', '.fld', '.foot__grid > *', '.sec__lead', '.contact__col'];
  var els = [];
  groups.forEach(function (sel) {
    var parents = [];
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.hero') || el.closest('.pagehead')) return;
      var p = el.parentNode, i = parents.indexOf(p);
      if (i < 0) { parents.push(p); i = parents.length - 1; el.__n = 0; p.__c = 0; }
      el.style.setProperty('--i', Math.min(p.__c || 0, 5)); p.__c = (p.__c || 0) + 1;
      el.setAttribute('data-rv', ''); els.push(el);
    });
  });
  root.classList.add('js');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();

/* Mobile : langue et thème passent dans le menu */
(function () {
  var nav = document.querySelector('.nav'), tools = document.querySelector('.top__tools');
  var lang = document.getElementById('langBtn'), theme = document.getElementById('themeBtn'), cta = document.querySelector('.top__cta');
  if (!nav || !tools || !lang || !theme) return;
  var box = document.createElement('div'); box.className = 'nav__prefs'; nav.appendChild(box);
  var mq = window.matchMedia('(max-width: 960px)');
  function place() {
    if (mq.matches) { box.appendChild(lang); box.appendChild(theme); }
    else { tools.insertBefore(theme, cta || tools.lastElementChild); tools.insertBefore(lang, theme); }
  }
  place();
  if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
})();
