/* ==========================================================================
   Grupo Mancheno · main.js
   Vanilla, sin dependencias. Cero listeners de scroll: IntersectionObserver
   y animaciones CSS. Los movimientos por puntero van throttled con rAF.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var desktop = window.matchMedia('(min-width: 1024px)');
  var IO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Año ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Entrada del hero ---------- */
  var hero = $('#hero');
  if (hero) requestAnimationFrame(function () { hero.classList.add('is-ready'); });

  /* ---------- Ticker: duplica el set para un bucle sin costura ---------- */
  var ticker = $('#ticker');
  if (ticker && !reduce.matches) {
    var set = ticker.firstElementChild;
    if (set) {
      var copy = set.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      ticker.appendChild(copy);
    }
  }

  /* ---------- Header fijo ---------- */
  var nav = $('#nav');
  var sentinel = $('#top');
  if (nav && sentinel && IO) {
    new IntersectionObserver(function (e) {
      nav.classList.toggle('is-stuck', !e[0].isIntersecting);
    }, { rootMargin: '-32px 0px 0px 0px' }).observe(sentinel);
  }

  /* ---------- Menú móvil ---------- */
  var burger = $('#burger'), sheet = $('#sheet'), scrim = $('#scrim');
  function menu(open) {
    if (!burger || !sheet || !scrim) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    sheet.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    if (nav) nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  }
  if (burger) burger.addEventListener('click', function () {
    menu(burger.getAttribute('aria-expanded') !== 'true');
  });
  if (scrim) scrim.addEventListener('click', function () { menu(false); });
  if (sheet) sheet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  desktop.addEventListener('change', function (e) { if (e.matches) menu(false); });

  /* ---------- Revelado al entrar ---------- */
  var items = $$('[data-reveal]');
  if (reduce.matches || !IO) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        obs.unobserve(en.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { revealer.observe(el); });
  }

  /* ---------- Indicador deslizante + sección activa ---------- */
  var links = $$('.nav__link');
  var ind = $('#navInd');

  function moveInd(link) {
    if (!ind) return;
    if (!link || !link.offsetWidth) { ind.style.setProperty('--o', '0'); return; }
    var host = link.parentElement.getBoundingClientRect();
    var box = link.getBoundingClientRect();
    ind.style.setProperty('--x', (box.left - host.left) + 'px');
    ind.style.setProperty('--sx', (box.width / 100).toFixed(4));
    ind.style.setProperty('--o', '1');
  }

  var targets = links.map(function (l) { return $(l.getAttribute('href')); }).filter(Boolean);
  if (targets.length && IO) {
    var ratios = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        ratios[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0;
      });
      var best = '', top = 0;
      Object.keys(ratios).forEach(function (id) { if (ratios[id] > top) { top = ratios[id]; best = id; } });
      var live = null;
      links.forEach(function (l) {
        var on = best !== '' && l.getAttribute('href') === '#' + best;
        l.classList.toggle('is-active', on);
        if (on) live = l;
      });
      moveInd(live);
    }, { threshold: [0, 0.2, 0.5, 0.8], rootMargin: '-26% 0px -50% 0px' });
    targets.forEach(function (t) { spy.observe(t); });
  }

  /* ---------- Beats del acto navy ---------- */
  var beats = $$('.beat');
  var rail = $('#rail');
  if (beats.length && IO && !reduce.matches) {
    var liveCount = 0;
    var beatObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('is-live', en.isIntersecting);
      });
      liveCount = 0;
      beats.forEach(function (b, i) { if (b.classList.contains('is-live')) liveCount = i + 1; });
      // Respaldo para navegadores sin animation-timeline: view()
      if (rail) rail.style.setProperty('--p', (liveCount / beats.length).toFixed(3));
    }, { rootMargin: '-42% 0px -34% 0px' });
    beats.forEach(function (b) { beatObs.observe(b); });
  } else {
    beats.forEach(function (b) { b.classList.add('is-live'); });
    if (rail) rail.style.setProperty('--p', '1');
  }

  /* ---------- Foco que sigue al puntero (solo transform) ---------- */
  var act = $('#plazos'), glow = $('#glow');
  if (act && glow && fine.matches && !reduce.matches) {
    var gx = 0, gy = 0, queued = false;
    function paint() {
      queued = false;
      glow.style.setProperty('--gx', gx + 'px');
      glow.style.setProperty('--gy', gy + 'px');
    }
    act.addEventListener('pointermove', function (e) {
      var r = act.getBoundingClientRect();
      gx = e.clientX - r.left; gy = e.clientY - r.top;
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    });
    act.addEventListener('pointerenter', function () { glow.style.opacity = '1'; });
    act.addEventListener('pointerleave', function () { glow.style.opacity = '0'; });
  }

  /* ---------- Acordeón de documentos ---------- */
  $$('.acc__item').forEach(function (item) {
    var btn = $('.acc__btn', item), panel = $('.acc__panel', item);
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      // Altura explícita: transición interrumpible en ambos sentidos
      if (open) {
        panel.style.height = panel.firstElementChild.offsetHeight + 'px';
      } else {
        panel.style.height = panel.firstElementChild.offsetHeight + 'px';
        requestAnimationFrame(function () { panel.style.height = '0px'; });
      }
    });
    panel.addEventListener('transitionend', function (e) {
      if (e.propertyName === 'height' && item.classList.contains('is-open')) panel.style.height = 'auto';
    });
  });
  window.addEventListener('resize', function () {
    $$('.acc__item.is-open .acc__panel').forEach(function (p) { p.style.height = 'auto'; });
  });

  /* ---------- Pestañas de edades (indicador recortado) ---------- */
  var tabsWrap = $('#tabs');
  if (tabsWrap) {
    var real = $$('.tabs__layer:not(.tabs__layer--top) .tab', tabsWrap);
    var top = $('.tabs__layer--top', tabsWrap);
    var panels = real.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    function clipTo(i) {
      if (!top || !real[i]) return;
      var host = top.getBoundingClientRect(), b = real[i].getBoundingClientRect();
      top.style.setProperty('--l', (b.left - host.left) + 'px');
      top.style.setProperty('--r', (b.right - host.left) + 'px');
      top.style.setProperty('--t', (b.top - host.top) + 'px');
      top.style.setProperty('--b', (b.bottom - host.top) + 'px');
    }
    function select(i, focus) {
      real.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.tabIndex = k === i ? 0 : -1;
      });
      panels.forEach(function (p, k) {
        if (!p) return;
        p.hidden = k !== i;
        p.classList.toggle('is-live', k === i);
      });
      clipTo(i);
      if (focus && real[i]) real[i].focus();
    }
    real.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1
              : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : null;
        if (n === null) return;
        e.preventDefault();
        select((n + real.length) % real.length, true);
      });
    });
    var current = function () { return Math.max(0, real.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; })); };
    clipTo(current());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { clipTo(current()); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { clipTo(current()); }).observe(tabsWrap);
  }

  /* ---------- Contadores ---------- */
  var counters = $$('[data-count]');
  if (counters.length) {
    if (reduce.matches || !IO) {
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
    } else {
      var countObs = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          obs.unobserve(en.target);
          var el = en.target, end = parseInt(el.getAttribute('data-count'), 10) || 0, t0 = 0;
          function step(t) {
            if (!t0) t0 = t;
            var p = Math.min(1, (t - t0) / 900);
            el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { el.textContent = '0'; countObs.observe(el); });
    }
  }

  /* ---------- Barra flotante móvil ---------- */
  var dock = $('#dock');
  if (dock && hero && IO) {
    new IntersectionObserver(function (e) {
      dock.classList.toggle('is-up', !e[0].isIntersecting);
    }, { rootMargin: '-70% 0px 0px 0px' }).observe(hero);
  }

  /* ---------- Formulario ---------- */
  var form = $('#form'), ok = $('#ok');
  var MSG = {
    nombre: 'Ingresa tus nombres y apellidos.',
    telefono: 'Ingresa un teléfono de contacto válido.',
    correo: 'Ingresa un correo electrónico válido.',
    credito: 'Selecciona el tipo de crédito.',
    consent: 'Necesitamos tu autorización para contactarte.'
  };
  function wrap(c) { return c.closest('.field') || c.closest('.consent'); }
  function check(c) {
    var w = wrap(c);
    if (!w) return true;
    var good = c.checkValidity();
    if (good && c.id === 'telefono') good = c.value.replace(/\D/g, '').length >= 7;
    w.classList.toggle('is-bad', !good);
    var slot = $('.field__err', w);
    if (slot) slot.textContent = good ? '' : (MSG[c.id] || 'Revisa este campo.');
    c.setAttribute('aria-invalid', good ? 'false' : 'true');
    return good;
  }

  if (form) {
    var fields = $$('input, select, textarea', form);
    fields.forEach(function (c) {
      c.addEventListener('blur', function () { if (c.value !== '' || c.required) check(c); });
      c.addEventListener('input', function () {
        var w = wrap(c);
        if (w && w.classList.contains('is-bad')) check(c);
      });
      c.addEventListener('change', function () { if (c.type === 'checkbox') check(c); });
    });

    var btn = $('button[type="submit"]', form);

    form.addEventListener('submit', function (e) {
      // Envío vía FormSubmit (AJAX): validamos en el cliente y mandamos
      // los datos al correo configurado en el action del <form>.
      e.preventDefault();

      var bad = null;
      fields.forEach(function (c) { if (!check(c) && !bad) bad = c; });
      if (bad) {
        form.classList.remove('is-sent');
        if (ok) ok.classList.remove('is-on');
        bad.focus();
        return;
      }

      if (btn) btn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; }); })
        .then(function (r) {
          if (!r.ok) throw new Error((r.data && r.data.message) || 'Error al enviar');

          // Éxito: mostramos confirmación y limpiamos el formulario.
          form.classList.add('is-sent');
          if (ok) { ok.textContent = 'Un asesor te contactará a la brevedad.'; ok.classList.add('is-on'); }
          form.reset();
          fields.forEach(function (c) {
            var w = wrap(c);
            if (w) w.classList.remove('is-bad');
            c.removeAttribute('aria-invalid');
            var slot = w && $('.field__err', w);
            if (slot) slot.textContent = '';
          });
          clearTimeout(form._t);
          form._t = setTimeout(function () {
            form.classList.remove('is-sent');
            if (ok) ok.classList.remove('is-on');
          }, 9000);
        })
        .catch(function () {
          // Fallo de red o servicio: avisamos sin perder los datos escritos.
          if (ok) {
            ok.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.';
            ok.classList.add('is-on');
          }
        })
        .then(function () { if (btn) btn.disabled = false; });
    });
  }
})();
