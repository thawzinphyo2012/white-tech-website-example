/**
 * Shared UI: i18n, theme, mobile menu, scroll reveal, header shadow, section nav
 */
(function () {
  function adminLoginUrl() {
    if (window.location.protocol === 'file:') {
      return 'http://127.0.0.1:8000/admin/login';
    }
    return window.location.origin + '/admin/login';
  }

  function redirectIfLoginHash() {
    if (window.location.hash.toLowerCase() === '#login') {
      window.location.replace(adminLoginUrl());
      return true;
    }
    return false;
  }

  window.addEventListener('hashchange', redirectIfLoginHash);

  function boot() {
    if (redirectIfLoginHash()) return;
    startUi();
  }

  if (window.CmsPromise) {
    window.CmsPromise.then(boot).catch(boot);
  } else {
    boot();
  }

  function startUi() {
  var adminLink = document.getElementById('admin-panel-link');
  if (adminLink) {
    if (window.location.protocol === 'file:') {
      adminLink.href = adminLoginUrl();
      adminLink.target = '_blank';
      adminLink.rel = 'noopener';
    } else {
      adminLink.href = '/admin';
      adminLink.removeAttribute('target');
      adminLink.removeAttribute('rel');
    }
  }

  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  if (window.I18n) {
    I18n.apply(I18n.lang);
    document.getElementById('lang-toggle')?.addEventListener('click', function () {
      I18n.toggle();
      if (window.__cmsRerender) window.__cmsRerender();
    });
  }

  function setTheme(dark) {
    root.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    if (themeToggle) themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }

  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', root.classList.contains('dark') ? 'true' : 'false');
    themeToggle.addEventListener('click', function () {
      setTheme(!root.classList.contains('dark'));
    });
  }

  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add('hidden');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuBtn?.setAttribute('aria-expanded', 'false');
    menuBtn?.setAttribute('aria-label', 'Open menu');
    menuIconOpen?.classList.remove('hidden');
    menuIconClose?.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('hidden');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuBtn?.setAttribute('aria-expanded', 'true');
    menuBtn?.setAttribute('aria-label', 'Close menu');
    menuIconOpen?.classList.add('hidden');
    menuIconClose?.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  menuBtn?.addEventListener('click', function () {
    if (mobileMenu?.classList.contains('hidden')) openMobileMenu();
    else closeMobileMenu();
  });

  mobileMenu?.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 768) closeMobileMenu();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMobileMenu();
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealSelector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade, .reveal-stagger';

  function applyRevealDelay(el) {
    const delay = el.dataset.delay || 0;
    if (delay) el.style.transitionDelay = delay + 'ms';
  }

  function observeReveal(el) {
    if (!el || el.dataset.revealObserved) return;
    el.dataset.revealObserved = '1';
    revealObserver.observe(el);
  }

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade').forEach(applyRevealDelay);

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
  );

  document.querySelectorAll(revealSelector).forEach(observeReveal);

  window.__observeReveal = function (el) {
    if (!el) return;
    applyRevealDelay(el);
    observeReveal(el);
  };

  window.__observeRevealAll = function (root) {
    (root || document).querySelectorAll(revealSelector).forEach(function (el) {
      applyRevealDelay(el);
      observeReveal(el);
    });
  };

  const bars = document.querySelectorAll('.bar-grow');
  if (bars.length) {
    function showBars() {
      bars.forEach(function (bar) {
        bar.classList.add('is-visible');
      });
    }
    if (prefersReduced) {
      showBars();
    } else {
      const chart = document.getElementById('chart-bars');
      if (chart) {
        const barObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              showBars();
              barObserver.unobserve(entry.target);
            });
          },
          { threshold: 0.3 }
        );
        barObserver.observe(chart);
      } else {
        setTimeout(showBars, 900);
      }
    }
  }

  const header = document.getElementById('site-header');
  if (header) {
    window.addEventListener(
      'scroll',
      function () {
        header.classList.toggle('shadow-sm', window.scrollY > 8);
      },
      { passive: true }
    );
  }

  document.querySelectorAll('.faq-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  const sectionIds = ['home', 'about', 'services', 'design', 'testimonial', 'faq'].filter(function (id) {
    return document.getElementById(id);
  });

  if (sectionIds.length) {
    const navLinks = document.querySelectorAll('header nav a[href^="#"], #mobile-menu a[href^="#"]');
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach(function (link) {
            const active = link.getAttribute('href') === '#' + id;
            link.classList.toggle('text-slate-900', active && !link.classList.contains('mobile-nav-link'));
            link.classList.toggle('font-medium', active && !link.classList.contains('mobile-nav-link'));
            link.classList.toggle('text-slate-600', !active && !link.classList.contains('mobile-nav-link'));
            link.classList.toggle('is-active', active && link.classList.contains('mobile-nav-link'));
          });
        });
      },
      { threshold: 0.35, rootMargin: '-20% 0px -55% 0px' }
    );
    sectionIds.forEach(function (id) {
      const sec = document.getElementById(id);
      if (sec) sectionObserver.observe(sec);
    });
  }

  ['team-grid', 'services-grid', 'testimonial-track', 'partners-marquee'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) window.__observeRevealAll(el);
  });

  document.addEventListener('cms:ready', function () {
    window.__observeRevealAll(document);
  });
  }
})();
