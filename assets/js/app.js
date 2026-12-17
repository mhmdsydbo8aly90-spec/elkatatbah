/* ELKATATBAH — site behaviour (no dependencies) */
(function () {
  'use strict';

  /* ---- WhatsApp number used by the form. Replace the placeholder here too. ---- */
  var WA_NUMBER = '[[201000000000]]';

  /* ---- Sticky header ---- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- Mobile menu ---- */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  var lastFocus = null;

  function openMenu() {
    if (!menu) return;
    lastFocus = document.activeElement;
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add('is-open'); });
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'اقفل القائمة');
    var first = menu.querySelector('a');
    if (first) first.focus({ preventScroll: true });
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'فتح القائمة');
    window.setTimeout(function () { menu.hidden = true; }, 260);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      if (menu.hidden) { openMenu(); } else { closeMenu(); }
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && !menu.hidden) closeMenu();
    });
  }

  /* ---- Scroll reveal ---- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealables.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- Footer year ---- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---- Contact form -> WhatsApp ---- */
  var form = document.getElementById('lead-form');
  var status = document.getElementById('form-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#name');
      var phone = form.querySelector('#phone');
      var ok = true;

      [name, phone].forEach(function (input) {
        var field = input.closest('.field');
        var empty = !input.value.trim();
        field.classList.toggle('has-error', empty);
        if (empty) ok = false;
      });
      if (!ok) {
        if (status) {
          status.classList.add('is-error');
          status.textContent = 'محتاجين الاسم ورقم الموبايل عشان نقدر نرد عليك.';
        }
        return;
      }

      if (WA_NUMBER.indexOf('[[') !== -1) {
        if (status) {
          status.classList.add('is-error');
          status.textContent = 'الفورم جاهز، بس رقم الواتساب لسه مكان مؤقت. استبدله في الموقع الأول (التفاصيل في README).';
        }
        return;
      }

      var service = form.querySelector('#service');
      var area = form.querySelector('#area');
      var message = form.querySelector('#message');
      var lines = [
        'طلب جديد من موقع ELKATATBAH',
        'الاسم: ' + name.value.trim(),
        'الموبايل: ' + phone.value.trim(),
        'الخدمة: ' + (service ? service.value : '')
      ];
      if (area && area.value.trim()) lines.push('المساحة: ' + area.value.trim());
      if (message && message.value.trim()) lines.push('تفاصيل: ' + message.value.trim());

      var url = 'https://wa.me/' + WA_NUMBER.replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      if (status) {
        status.classList.remove('is-error');
        status.textContent = 'فتحنا واتساب برسالة جاهزة — ابعت الرسالة وهنرد عليك في أقرب وقت.';
      }
      form.reset();
    });

    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('input', function () {
        var field = el.closest('.field');
        if (field) field.classList.remove('has-error');
      });
    });
  }
})();
