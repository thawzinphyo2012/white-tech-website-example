/**
 * Load CMS content from Laravel API and apply to the page.
 */
(function () {
  const origin = window.location.origin;
  const API_BASE =
    (origin.includes('127.0.0.1') || origin.includes('localhost')) && window.location.port === '8000'
      ? origin
      : 'http://127.0.0.1:8000';

  const SERVICE_DEFAULT_PHOTOS = {
    cloud: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    cpu: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
    shield: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    code: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80',
    chart: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    support: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
  };

  const SERVICE_ICONS = {
    cloud:
      '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />',
    cpu: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />',
    shield:
      '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />',
    code: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />',
    chart:
      '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />',
    support:
      '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />',
  };

  function esc(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applySettings(settings) {
    if (!settings) return;
    if (settings['contact.email']) {
      document.querySelectorAll('a[href^="mailto:hello"]').forEach(function (a) {
        a.href = 'mailto:' + settings['contact.email'];
        if (a.textContent.includes('@')) a.textContent = settings['contact.email'];
      });
    }
    if (settings['contact.support_email']) {
      document.querySelectorAll('a[href^="mailto:support"]').forEach(function (a) {
        a.href = 'mailto:' + settings['contact.support_email'];
        a.textContent = settings['contact.support_email'];
      });
    }
    if (settings['contact.phone']) {
      var tel = settings['contact.phone'].replace(/\D/g, '');
      document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
        a.href = 'tel:+' + tel;
        if (a.textContent.match(/\+?\d/)) a.textContent = settings['contact.phone'];
      });
    }
    var aboutImg = document.getElementById('about-image');
    if (aboutImg && settings['about.image_url']) aboutImg.src = settings['about.image_url'];
    var partners = document.getElementById('partners-marquee');
    if (partners && settings['partners.list']) {
      partners.innerHTML = settings['partners.list']
        .split('\n')
        .map(function (n) {
          return n.trim();
        })
        .filter(Boolean)
        .map(function (n) {
          return '<span>' + esc(n) + '</span>';
        })
        .join('');
    }
    var dashHost = document.getElementById('hero-dash-hostname');
    if (dashHost && settings['hero.dash.hostname']) dashHost.textContent = settings['hero.dash.hostname'];
    ['uptime', 'requests', 'latency'].forEach(function (key) {
      var el = document.getElementById('hero-dash-' + key);
      if (el && settings['hero.dash.' + key]) el.textContent = settings['hero.dash.' + key];
    });
    [1, 2, 3, 4, 5].forEach(function (n) {
      var img = document.getElementById('design-image-' + n);
      if (img && settings['design.' + n + '.image_url']) img.src = settings['design.' + n + '.image_url'];
    });
    [1, 2, 3].forEach(function (n) {
      var el = document.getElementById('design-stat-' + n + '-value');
      if (el && settings['design.stat' + n + '.value']) el.textContent = settings['design.stat' + n + '.value'];
    });
    var map = document.getElementById('contact-map');
    if (map && settings['map.embed_url']) map.src = settings['map.embed_url'];
  }

  function applyPageTitle() {
    if (!window.I18n) return;
    var page = document.body.getAttribute('data-page');
    var key = page === 'contact' ? 'page.contactTitle'
      : page === 'get-started' ? 'page.getStartedTitle'
      : 'page.title';
    var title = I18n.get(key);
    if (title) document.title = title;
  }

  function applyStats(stats) {
    if (!stats || !stats.length) return;
    stats.forEach(function (stat) {
      var el = document.querySelector('[data-stat-label="' + stat.label_key + '"]');
      if (!el) return;
      el.dataset.count = stat.value;
      if (stat.suffix) el.dataset.suffix = stat.suffix;
      else delete el.dataset.suffix;
      if (stat.decimals != null) el.dataset.decimals = String(stat.decimals);
      el.dataset.counted = '';
      el.textContent = '0';
    });
  }

  function renderTeam(team) {
    var grid = document.getElementById('team-grid');
    if (!grid || !team || !team.length) return;
    var lang = window.I18n ? I18n.lang : 'en';
    grid.innerHTML = team
      .map(function (m, i) {
        var role = lang === 'my' && m.role_my ? m.role_my : m.role || '';
        var photo =
          m.photo_url ||
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&h=256&crop=faces';
        return (
          '<div class="card-lift reveal-scale text-center p-6 rounded-2xl bg-white border border-slate-200" data-delay="' +
          i * 100 +
          '">' +
          '<img src="' +
          esc(photo) +
          '" alt="' +
          esc(m.name) +
          '" width="96" height="96" class="w-24 h-24 mx-auto rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-600 shadow-md bg-slate-200" loading="lazy" decoding="async" />' +
          '<p class="mt-4 font-semibold">' +
          esc(m.name) +
          '</p>' +
          '<p class="text-sm text-slate-500">' +
          esc(role) +
          '</p></div>'
        );
      })
      .join('');
    if (window.__observeRevealAll) window.__observeRevealAll(grid);
  }

  function servicePhoto(svc) {
    return (
      svc.photo_url ||
      SERVICE_DEFAULT_PHOTOS[svc.icon] ||
      SERVICE_DEFAULT_PHOTOS.cloud
    );
  }

  function renderServices(services) {
    var grid = document.getElementById('services-grid');
    if (!grid || !services || !services.length) return;
    var lang = window.I18n ? I18n.lang : 'en';
    grid.innerHTML = services
      .map(function (svc, i) {
        var icon = SERVICE_ICONS[svc.icon] || SERVICE_ICONS.cloud;
        var photo = servicePhoto(svc);
        var title = lang === 'my' && svc.title_my ? svc.title_my : svc.title;
        var desc = lang === 'my' && svc.description_my ? svc.description_my : svc.description;
        var featList = lang === 'my' && svc.features_my && svc.features_my.length ? svc.features_my : svc.features || [];
        var features = featList
          .map(function (f) {
            return '<li>• ' + esc(f) + '</li>';
          })
          .join('');
        return (
          '<article class="service-card card-lift reveal group border border-slate-200 hover:border-slate-300 overflow-hidden rounded-2xl" data-delay="' +
          (i % 6) * 100 +
          '">' +
          '<div class="service-card-media">' +
          '<img src="' +
          esc(photo) +
          '" alt="' +
          esc(title) +
          '" loading="lazy" decoding="async" />' +
          '<div class="service-card-overlay"></div>' +
          '<div class="service-card-icon">' +
          '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
          icon +
          '</svg></div></div>' +
          '<div class="service-card-body p-6 sm:p-8">' +
          '<h3 class="text-xl font-semibold">' +
          esc(title) +
          '</h3>' +
          '<p class="mt-3 text-slate-500 leading-relaxed">' +
          esc(desc) +
          '</p>' +
          (features ? '<ul class="mt-4 space-y-2 text-sm text-slate-600">' + features + '</ul>' : '') +
          '</div></article>'
        );
      })
      .join('');
    if (window.__observeRevealAll) window.__observeRevealAll(grid);
  }

  function renderTestimonials(items) {
    if (!items || !items.length) return;
    var featured = items.find(function (t) {
      return t.is_featured;
    }) || items[0];
    var others = items.filter(function (t) {
      return t.id !== featured.id;
    });

    var fq = document.getElementById('testimonial-featured-quote');
    var fn = document.getElementById('testimonial-featured-name');
    var fr = document.getElementById('testimonial-featured-role');
    var fi = document.getElementById('testimonial-featured-img');
    if (fq) fq.textContent = '"' + featured.quote.replace(/^"|"$/g, '') + '"';
    if (fn) fn.textContent = featured.author_name;
    if (fr)
      fr.textContent = [featured.author_role, featured.author_company].filter(Boolean).join(', ');
    if (fi) fi.alt = featured.author_name;

    var track = document.getElementById('testimonial-track');
    if (!track || !others.length) return;

    var avatar =
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=96&h=96&crop=faces';
    track.innerHTML = others
      .map(function (t, i) {
        var role = [t.author_role, t.author_company].filter(Boolean).join(', ');
        return (
          '<article class="testimonial-slide reveal-fade" data-delay="' + i * 60 + '"><div class="card-lift h-full p-8 rounded-2xl border border-slate-200 bg-white">' +
          '<p class="text-slate-600 leading-relaxed">"' +
          esc(t.quote.replace(/^"|"$/g, '')) +
          '"</p>' +
          '<div class="mt-6 flex items-center gap-3">' +
          '<img src="' +
          avatar +
          '" alt="' +
          esc(t.author_name) +
          '" width="44" height="44" class="w-11 h-11 rounded-full object-cover ring-2 ring-slate-100 shrink-0 bg-slate-200" loading="lazy" />' +
          '<div><p class="font-medium text-sm">' +
          esc(t.author_name) +
          '</p><p class="text-xs text-slate-500">' +
          esc(role) +
          '</p></div></div></div></article>'
        );
      })
      .join('');
    track.querySelectorAll('.reveal-fade').forEach(function (el) {
      if (window.__observeReveal) window.__observeReveal(el);
    });
    window.__cmsTestimonialsReload = true;
  }

  async function load() {
    try {
      var res = await fetch(API_BASE + '/api/content', { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  window.__cmsRerender = function () {
    if (!window.CmsData) return;
    if (window.I18n) I18n.apply(I18n.lang);
    renderTeam(window.CmsData.team);
    renderServices(window.CmsData.services);
    applyPageTitle();
  };

  window.CmsPromise = load().then(function (data) {
    if (!data) return data;
    window.CmsData = data;
    if (window.I18n && data.strings) I18n.merge(data.strings);
    applySettings(data.settings);
    applyStats(data.stats);
    renderTeam(data.team);
    renderServices(data.services);
    renderTestimonials(data.testimonials);
    if (window.I18n) {
      I18n.apply(I18n.lang);
      applyPageTitle();
    }
    document.dispatchEvent(new CustomEvent('cms:ready', { detail: data }));
    return data;
  });
})();
