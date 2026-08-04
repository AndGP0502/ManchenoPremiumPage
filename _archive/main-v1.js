/* ==========================================================================
   Grupo Mancheno · main.js
   JS vanilla, sin dependencias. Cero listeners de scroll: todo con
   IntersectionObserver para no bloquear el hilo principal.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Año en el pie ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 2. Estado sticky del header ---------- */
  var header = document.getElementById('siteHeader');
  var sentinel = document.getElementById('topSentinel');
  if (header && sentinel && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      header.classList.toggle('is-stuck', !entries[0].isIntersecting);
    }, { rootMargin: '-40px 0px 0px 0px', threshold: 0 }).observe(sentinel);
  }

  /* ---------- 3. Menú móvil ---------- */
  var toggle = document.getElementById('navToggle');
  var drawer = document.getElementById('drawer');
  var scrim = document.getElementById('scrim');

  function setMenu(open) {
    if (!toggle || !drawer || !scrim) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    drawer.classList.toggle('is-open', open);
    if (header) header.classList.toggle('is-menu', open);
    scrim.hidden = false;
    scrim.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
    if (e.matches) setMenu(false);
  });

  /* ---------- 4. Reveal al entrar en viewport ---------- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 5. Enlace activo en la navegación ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var watched = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if (watched.length && 'IntersectionObserver' in window) {
    var visible = new Map();
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
      });
      var bestId = '';
      var bestRatio = 0;
      visible.forEach(function (ratio, id) {
        if (ratio > bestRatio) { bestRatio = ratio; bestId = id; }
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', bestId !== '' && link.getAttribute('href') === '#' + bestId);
      });
    }, { threshold: [0, 0.25, 0.5, 0.75], rootMargin: '-30% 0px -45% 0px' });
    watched.forEach(function (section) { navObserver.observe(section); });
  }

  /* ---------- 6. Formulario ---------- */
  var form = document.getElementById('leadForm');
  var status = document.getElementById('formStatus');

  var MESSAGES = {
    nombre: 'Ingresa tus nombres y apellidos.',
    telefono: 'Ingresa un teléfono de contacto válido.',
    correo: 'Ingresa un correo electrónico válido.',
    credito: 'Selecciona el tipo de crédito.'
  };

  function fieldOf(control) { return control.closest('.field') || control.closest('.consent'); }

  function validate(control) {
    var wrap = fieldOf(control);
    if (!wrap) return true;
    var ok = control.checkValidity();

    if (ok && control.id === 'telefono') {
      ok = (control.value.replace(/\D/g, '').length >= 7);
    }

    wrap.classList.toggle('is-invalid', !ok);
    var slot = wrap.querySelector('.field__error');
    if (slot) slot.textContent = ok ? '' : (MESSAGES[control.id] || 'Revisa este campo.');
    control.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }

  if (form) {
    var controls = Array.prototype.slice.call(form.querySelectorAll('input, select, textarea'));

    controls.forEach(function (control) {
      control.addEventListener('blur', function () {
        if (control.value !== '' || control.required) validate(control);
      });
      control.addEventListener('input', function () {
        var wrap = fieldOf(control);
        if (wrap && wrap.classList.contains('is-invalid')) validate(control);
      });
    });

    form.addEventListener('submit', function (e) {
      // Sin backend: se valida y confirma en el cliente.
      // Con Netlify Forms activo, eliminar preventDefault y agregar el atributo `netlify` al <form>.
      e.preventDefault();

      var firstInvalid = null;
      controls.forEach(function (control) {
        if (!validate(control) && !firstInvalid) firstInvalid = control;
      });

      if (firstInvalid) {
        if (status) status.classList.remove('is-visible');
        firstInvalid.focus({ preventScroll: false });
        return;
      }

      form.reset();
      controls.forEach(function (control) {
        var wrap = fieldOf(control);
        if (wrap) wrap.classList.remove('is-invalid');
        control.removeAttribute('aria-invalid');
        var slot = wrap && wrap.querySelector('.field__error');
        if (slot) slot.textContent = '';
      });

      if (status) {
        status.classList.add('is-visible');
        clearTimeout(form._statusTimer);
        form._statusTimer = setTimeout(function () {
          status.classList.remove('is-visible');
        }, 8000);
      }
    });
  }
})();
