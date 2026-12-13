(function (window, document) {
  'use strict';

  var DAVR = window.DAVR || (window.DAVR = {});
  var STORAGE_LANG = 'davr.lang';
  var STORAGE_THEME = 'davr.theme';
  var state = {
    lang: 'uz',
    theme: 'auto',
    news: [],
    lightboxIndex: 0,
    lastFocused: null,
    formOpenedAt: Date.now()
  };

  function getDict() {
    var dicts = DAVR.i18n || {};
    return dicts[state.lang] || dicts.uz || {};
  }

  function t(key) {
    var dict = getDict();
    return dict[key] || (DAVR.i18n && DAVR.i18n.uz && DAVR.i18n.uz[key]) || '';
  }

  function getCurrentFile() {
    var path = window.location.pathname || '';
    var parts = path.split('/');
    var file = parts[parts.length - 1];
    if (!file || file === '') {
      return 'index.html';
    }
    return file;
  }

  /* Toast */
  function showToast(message, variant) {
    var stack = document.getElementById('toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }

    while (stack.children.length >= 3) {
      stack.removeChild(stack.firstChild);
    }

    var toast = document.createElement('div');
    toast.className = 'toast' + (variant ? ' toast-' + variant : '');
    toast.textContent = message;
    stack.appendChild(toast);

    window.setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 2600);
  }

  /* Theme */
  function resolveTheme(mode) {
    if (mode === 'dark' || mode === 'light') {
      return mode;
    }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  function applyTheme(mode) {
    state.theme = mode;
    var resolved = resolveTheme(mode);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-mode', mode);
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i += 1) {
      var label = mode === 'auto' ? t('theme_auto') : mode === 'dark' ? t('theme_dark') : t('theme_light');
      btns[i].setAttribute('aria-label', t('theme_toggle') + ': ' + label);
      btns[i].setAttribute('title', t('theme_toggle') + ': ' + label);
      btns[i].setAttribute('data-mode', mode);
    }
  }

  function initTheme() {
    var saved = 'auto';
    try {
      saved = window.localStorage.getItem(STORAGE_THEME) || 'auto';
    } catch (e) {
      saved = 'auto';
    }
    if (saved !== 'auto' && saved !== 'light' && saved !== 'dark') {
      saved = 'auto';
    }
    applyTheme(saved);

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if (state.theme === 'auto') {
          applyTheme('auto');
        }
      };
      if (mq.addEventListener) {
        mq.addEventListener('change', onChange);
      }
    }

    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i += 1) {
      btns[i].addEventListener('click', function () {
        var next = state.theme === 'auto' ? 'dark' : state.theme === 'dark' ? 'light' : 'auto';
        try {
          window.localStorage.setItem(STORAGE_THEME, next);
        } catch (e) {}
        applyTheme(next);
      });
    }
  }

  /* Language */
  function applyLang(lang) {
    state.lang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = state.lang;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i += 1) {
      var key = nodes[i].getAttribute('data-i18n');
      var val = t(key);
      if (val) {
        nodes[i].textContent = val;
      }
    }

    var attrNodes = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < attrNodes.length; j += 1) {
      var aKey = attrNodes[j].getAttribute('data-i18n-aria');
      var aVal = t(aKey);
      if (aVal) {
        attrNodes[j].setAttribute('aria-label', aVal);
      }
    }

    var langBtns = document.querySelectorAll('[data-lang-btn]');
    for (var k = 0; k < langBtns.length; k += 1) {
      var btnLang = langBtns[k].getAttribute('data-lang-btn');
      langBtns[k].setAttribute('aria-pressed', btnLang === state.lang ? 'true' : 'false');
    }

    applyTheme(state.theme);
    renderGalleryContent();
    renderNewsList();
    renderNewsTeaser();
    renderDocumentsList();
  }

  function initLang() {
    var saved = 'uz';
    try {
      saved = window.localStorage.getItem(STORAGE_LANG) || 'uz';
    } catch (e) {
      saved = 'uz';
    }
    state.lang = saved === 'ru' ? 'ru' : 'uz';

    var btns = document.querySelectorAll('[data-lang-btn]');
    for (var i = 0; i < btns.length; i += 1) {
      btns[i].addEventListener('click', function () {
        var next = this.getAttribute('data-lang-btn');
        try {
          window.localStorage.setItem(STORAGE_LANG, next);
        } catch (e) {}
        applyLang(next);
      });
    }

    applyLang(state.lang);
  }

  /* Header & Mobile Menu */
  function initHeader() {
    var header = document.querySelector('.site-header');
    var currentFile = getCurrentFile();

    var navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    for (var i = 0; i < navLinks.length; i += 1) {
      var href = navLinks[i].getAttribute('href') || '';
      if (href === currentFile) {
        navLinks[i].setAttribute('aria-current', 'page');
      } else {
        navLinks[i].removeAttribute('aria-current');
      }
    }

    function onScroll() {
      if (!header) return;
      if (window.scrollY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var menu = document.getElementById('mobile-menu');
    var openBtn = document.getElementById('menu-open-btn');
    var closeBtn = document.getElementById('menu-close-btn');
    if (!menu || !openBtn || !closeBtn) return;

    function setMenuOpen(open) {
      if (open) {
        menu.classList.add('is-open');
        menu.removeAttribute('hidden');
        openBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      } else {
        menu.classList.remove('is-open');
        openBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        openBtn.focus();
      }
    }

    openBtn.addEventListener('click', function () {
      setMenuOpen(true);
    });

    closeBtn.addEventListener('click', function () {
      setMenuOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* Back to top */
  function initBackToTop() {
    var btn = document.getElementById('back-top-btn');
    if (!btn) return;
    function toggle() {
      if (window.scrollY > 600) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
    btn.addEventListener('click', function () {
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* Counters */
  function initCounters() {
    var els = document.querySelectorAll('[data-counter]');
    if (!els.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function finish(el) {
      var target = parseInt(el.getAttribute('data-counter') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      el.textContent = String(target) + suffix;
      el.setAttribute('data-done', '1');
    }

    function animate(el) {
      if (el.getAttribute('data-done') === '1') return;
      if (reduced) {
        finish(el);
        return;
      }
      var target = parseInt(el.getAttribute('data-counter') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 900;
      var start = performance.now();
      el.setAttribute('data-done', '1');

      function step(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var val = Math.round(target * eased);
        el.textContent = String(val) + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window) || reduced) {
      for (var i = 0; i < els.length; i += 1) {
        finish(els[i]);
      }
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j += 1) {
        if (entries[j].isIntersecting) {
          animate(entries[j].target);
          io.unobserve(entries[j].target);
        }
      }
    }, { threshold: 0.25 });

    for (var k = 0; k < els.length; k += 1) {
      io.observe(els[k]);
    }
  }

  /* Reveal */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      for (var i = 0; i < els.length; i += 1) {
        els[i].classList.add('is-visible');
      }
      return;
    }

    document.documentElement.classList.add('js-ready');
    var io = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j += 1) {
        if (entries[j].isIntersecting) {
          entries[j].target.classList.add('is-visible');
          io.unobserve(entries[j].target);
        }
      }
    }, { threshold: 0.1 });

    for (var k = 0; k < els.length; k += 1) {
      io.observe(els[k]);
    }
  }

  /* Gallery & Lightbox */
  function getGalleryItems() {
    return (DAVR.config && DAVR.config.galleryItems) || [];
  }

  function renderGalleryContent() {
    var tiles = document.querySelectorAll('[data-gallery-id]');
    var items = getGalleryItems();
    for (var i = 0; i < tiles.length; i += 1) {
      var id = tiles[i].getAttribute('data-gallery-id');
      for (var j = 0; j < items.length; j += 1) {
        if (items[j].id === id) {
          var title = state.lang === 'ru' ? items[j].titleRu : items[j].titleUz;
          var alt = state.lang === 'ru' ? items[j].altRu : items[j].altUz;
          var titleEl = tiles[i].querySelector('.gallery-item-title');
          if (titleEl) titleEl.textContent = title;
          var imgEl = tiles[i].querySelector('img');
          if (imgEl) imgEl.setAttribute('alt', alt);
          var soonEl = tiles[i].querySelector('.gallery-soon-text');
          if (soonEl) soonEl.textContent = title;
        }
      }
    }
  }

  function initGallery() {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    var filterBtns = document.querySelectorAll('[data-filter]');
    var activeFilter = 'all';

    function applyFilter(cat) {
      activeFilter = cat;
      for (var i = 0; i < filterBtns.length; i += 1) {
        var f = filterBtns[i].getAttribute('data-filter');
        filterBtns[i].setAttribute('aria-pressed', f === cat ? 'true' : 'false');
      }
      var tiles = grid.querySelectorAll('.gallery-tile');
      for (var j = 0; j < tiles.length; j += 1) {
        var tileCat = tiles[j].getAttribute('data-category');
        if (cat === 'all' || tileCat === cat) {
          tiles[j].removeAttribute('hidden');
        } else {
          tiles[j].setAttribute('hidden', '');
        }
      }
    }

    for (var k = 0; k < filterBtns.length; k += 1) {
      filterBtns[k].addEventListener('click', function () {
        applyFilter(this.getAttribute('data-filter'));
      });
    }

    applyFilter(activeFilter);
  }

  function initLightbox() {
    var dialog = document.getElementById('gallery-lightbox');
    var grid = document.getElementById('gallery-grid');
    if (!dialog || !grid) return;

    var stage = document.getElementById('lightbox-stage');
    var caption = document.getElementById('lightbox-caption');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    var closeBtn = document.getElementById('lightbox-close');

    function getVisibleTiles() {
      var all = grid.querySelectorAll('.gallery-tile');
      var vis = [];
      for (var i = 0; i < all.length; i += 1) {
        if (!all[i].hasAttribute('hidden')) {
          vis.push(all[i]);
        }
      }
      return vis;
    }

    function renderAt(idx) {
      var tiles = getVisibleTiles();
      if (!tiles.length) return;
      state.lightboxIndex = (idx + tiles.length) % tiles.length;
      var tile = tiles[state.lightboxIndex];
      var id = tile.getAttribute('data-gallery-id');
      var items = getGalleryItems();
      var item = null;
      for (var i = 0; i < items.length; i += 1) {
        if (items[i].id === id) {
          item = items[i];
          break;
        }
      }
      if (!item) return;

      stage.innerHTML = '';
      var title = state.lang === 'ru' ? item.titleRu : item.titleUz;
      var alt = state.lang === 'ru' ? item.altRu : item.altUz;
      caption.textContent = title;

      if (item.src) {
        var img = document.createElement('img');
        img.src = item.src;
        img.alt = alt;
        img.width = item.width;
        img.height = item.height;
        stage.appendChild(img);
      } else {
        var box = document.createElement('div');
        box.className = 'gallery-placeholder';
        box.style.minHeight = '280px';
        box.textContent = title;
        stage.appendChild(box);
      }
    }

    function openAt(tile) {
      var tiles = getVisibleTiles();
      var idx = tiles.indexOf(tile);
      if (idx < 0) idx = 0;
      state.lastFocused = document.activeElement;
      renderAt(idx);
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
      if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
        state.lastFocused.focus();
      }
    }

    grid.addEventListener('click', function (e) {
      var tile = e.target.closest ? e.target.closest('.gallery-tile') : null;
      if (tile) {
        openAt(tile);
      }
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        renderAt(state.lightboxIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        renderAt(state.lightboxIndex + 1);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) {
        closeLightbox();
      }
    });

    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!dialog.hasAttribute('open')) return;
      if (e.key === 'ArrowLeft') {
        renderAt(state.lightboxIndex - 1);
      } else if (e.key === 'ArrowRight') {
        renderAt(state.lightboxIndex + 1);
      } else if (e.key === 'Escape') {
        closeLightbox();
      }
    });
  }

  /* News */
  var MONTHS_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  function formatNewsDate(iso) {
    var parts = (iso || '').split('-');
    if (parts.length !== 3) return iso;
    var y = parts[0];
    var m = parseInt(parts[1], 10) - 1;
    var d = parseInt(parts[2], 10);
    if (state.lang === 'ru') {
      return d + ' ' + (MONTHS_RU[m] || '') + ' ' + y;
    }
    return d + '-' + (MONTHS_UZ[m] || '') + ', ' + y;
  }

  function renderNewsTeaser() {
    var section = document.getElementById('news-teaser-section');
    var list = document.getElementById('news-teaser-grid');
    if (!section || !list) return;
    if (!state.news.length) {
      section.setAttribute('hidden', '');
      return;
    }
    section.removeAttribute('hidden');
    list.innerHTML = '';
    var count = Math.min(state.news.length, 2);
    for (var i = 0; i < count; i += 1) {
      var item = state.news[i];
      var card = document.createElement('article');
      card.className = 'card card-interactive';
      card.innerHTML =
        '<div class="meta-line"><span>' + escapeHtml(item.tag || t('nav_news')) + '</span><span class="meta-sep">·</span><span class="tnum">' + escapeHtml(formatNewsDate(item.date)) + '</span></div>' +
        '<h3>' + escapeHtml(item.title) + '</h3>' +
        '<p>' + escapeHtml(item.excerpt || '') + '</p>' +
        '<a class="card-link" href="yangiliklar.html#/yangi-' + encodeURIComponent(item.id) + '">' + escapeHtml(t('news_read_more')) + ' →</a>';
      list.appendChild(card);
    }
  }

  function renderNewsList() {
    var container = document.getElementById('news-list-container');
    var empty = document.getElementById('news-empty');
    if (!container || !empty) return;

    if (!state.news.length) {
      container.innerHTML = '';
      empty.removeAttribute('hidden');
      return;
    }

    empty.setAttribute('hidden', '');
    container.innerHTML = '';

    for (var i = 0; i < state.news.length; i += 1) {
      var item = state.news[i];
      var article = document.createElement('article');
      article.className = 'news-card';
      var mediaHtml = item.image
        ? '<div class="news-card-media"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '" loading="lazy" decoding="async"></div>'
        : '';
      article.innerHTML =
        mediaHtml +
        '<div class="news-card-body">' +
        '<div class="meta-line"><span>' + escapeHtml(item.tag || t('nav_news')) + '</span><span class="meta-sep">·</span><span class="tnum">' + escapeHtml(formatNewsDate(item.date)) + '</span></div>' +
        '<h3>' + escapeHtml(item.title) + '</h3>' +
        '<p>' + escapeHtml(item.excerpt || '') + '</p>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-news-open="' + escapeHtml(item.id) + '">' + escapeHtml(t('news_read_more')) + '</button>' +
        '</div>';
      container.appendChild(article);
    }
  }

  function openNewsById(id) {
    var dialog = document.getElementById('news-dialog');
    if (!dialog) return;
    var item = null;
    for (var i = 0; i < state.news.length; i += 1) {
      if (String(state.news[i].id) === String(id)) {
        item = state.news[i];
        break;
      }
    }
    if (!item) return;
    document.getElementById('news-dialog-title').textContent = item.title;
    document.getElementById('news-dialog-meta').textContent = (item.tag ? item.tag + ' · ' : '') + formatNewsDate(item.date);
    document.getElementById('news-dialog-body').textContent = item.body || item.excerpt || '';
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function initNews() {
    var needsNews = document.getElementById('news-list-container') || document.getElementById('news-teaser-grid');
    if (!needsNews) return;

    var dialog = document.getElementById('news-dialog');
    var closeBtn = document.getElementById('news-dialog-close');
    var container = document.getElementById('news-list-container');

    if (container) {
      container.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-news-open]') : null;
        if (btn) {
          var id = btn.getAttribute('data-news-open');
          window.location.hash = '/yangi-' + id;
          openNewsById(id);
        }
      });
    }

    if (closeBtn && dialog) {
      closeBtn.addEventListener('click', function () {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      });
    }

    function checkHash() {
      var h = window.location.hash || '';
      if (h.indexOf('#/yangi-') === 0) {
        openNewsById(h.replace('#/yangi-', ''));
      }
    }

    window.addEventListener('hashchange', checkHash);

    if (window.location.protocol === 'file:') {
      state.news = [];
      renderNewsList();
      renderNewsTeaser();
      return;
    }

    if (typeof window.fetch === 'function') {
      window.fetch('data/news.json')
        .then(function (res) {
          if (!res.ok) return [];
          return res.json();
        })
        .then(function (items) {
          if (Array.isArray(items)) {
            items.sort(function (a, b) {
              return String(b.date || '').localeCompare(String(a.date || ''));
            });
            state.news = items;
          } else {
            state.news = [];
          }
          renderNewsList();
          renderNewsTeaser();
          checkHash();
        })
        .catch(function () {
          state.news = [];
          renderNewsList();
          renderNewsTeaser();
        });
    }
  }

  /* Documents list (Admissions) */
  function renderDocumentsList() {
    var box = document.getElementById('required-docs-box');
    if (!box) return;
    var docs = (DAVR.config && DAVR.config.requiredDocuments) || [];
    if (!docs.length) {
      box.innerHTML =
        '<p>' + escapeHtml(t('docs_fallback')) + '</p>' +
        '<div style="margin-top:14px"><a class="btn btn-secondary btn-sm" href="tel:+998905708881">+998 90 570-88-81</a></div>';
      return;
    }
    var ul = document.createElement('ul');
    ul.className = 'footer-links';
    for (var i = 0; i < docs.length; i += 1) {
      var li = document.createElement('li');
      li.textContent = docs[i];
      ul.appendChild(li);
    }
    box.innerHTML = '';
    box.appendChild(ul);
  }

  /* Admissions Form */
  function initForm() {
    var form = document.getElementById('admission-form');
    if (!form) return;
    state.formOpenedAt = Date.now();

    var notice = document.getElementById('form-notice');
    var submitBtn = document.getElementById('form-submit-btn');

    function setError(id, msg) {
      var input = document.getElementById(id);
      var err = document.getElementById(id + '-error');
      var wrap = input ? input.closest('.field') : null;
      if (err) err.textContent = msg || '';
      if (wrap) {
        if (msg) wrap.classList.add('has-error');
        else wrap.classList.remove('has-error');
      }
    }

    function composeMessage(data) {
      return [
        'Davr Innovation School — Qabul arizasi',
        '----------------------------------------',
        'O\'quvchi: ' + data.childName,
        'Tug\'ilgan yili: ' + data.birthYear,
        'Sinf: ' + data.grade,
        'Ota-ona: ' + data.parentName,
        'Telefon: ' + data.phone,
        'Aloqa tili: ' + data.langPref,
        data.message ? 'Izoh: ' + data.message : ''
      ].filter(Boolean).join('\n');
    }

    function renderNotice(text, isSuccess, composedMsg) {
      if (!notice) return;
      notice.className = 'form-notice' + (isSuccess ? ' is-success' : '');
      notice.removeAttribute('hidden');
      notice.innerHTML =
        '<p>' + escapeHtml(text) + '</p>' +
        '<div class="form-notice-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="copy-app-msg">' + escapeHtml(t('btn_copy_msg')) + '</button>' +
        '<a class="btn btn-primary btn-sm" href="https://t.me/davr_school" target="_blank" rel="noopener">' + escapeHtml(t('btn_tg_write')) + '</a>' +
        '<a class="btn btn-secondary btn-sm" href="tel:+998905708881">+998 90 570-88-81</a>' +
        '</div>';

      var copyBtn = document.getElementById('copy-app-msg');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          copyText(composedMsg, t('toast_msg_copied'));
        });
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var hp = document.getElementById('hp-company');
      if (hp && hp.value.trim() !== '') {
        return;
      }

      var elapsed = Date.now() - state.formOpenedAt;
      if (elapsed < 5000) {
        renderNotice(t('err_time'), false, '');
        return;
      }

      var childName = (document.getElementById('child-name').value || '').trim();
      var birthYear = (document.getElementById('birth-year').value || '').trim();
      var grade = (document.getElementById('grade-select').value || '').trim();
      var parentName = (document.getElementById('parent-name').value || '').trim();
      var phone = (document.getElementById('parent-phone').value || '').trim();
      var langPref = (document.getElementById('pref-lang').value || '').trim();
      var message = (document.getElementById('extra-msg').value || '').trim();

      var valid = true;
      setError('child-name', '');
      setError('birth-year', '');
      setError('grade-select', '');
      setError('parent-name', '');
      setError('parent-phone', '');

      if (childName.length < 2) {
        setError('child-name', t('err_child'));
        valid = false;
      }

      var yearNum = parseInt(birthYear, 10);
      if (!/^\d{4}$/.test(birthYear) || yearNum < 2006 || yearNum > 2022) {
        setError('birth-year', t('err_birth'));
        valid = false;
      }

      if (!grade) {
        setError('grade-select', t('err_grade'));
        valid = false;
      }

      if (parentName.length < 2) {
        setError('parent-name', t('err_parent'));
        valid = false;
      }

      var digits = phone.replace(/\D/g, '');
      if (digits.length < 9) {
        setError('parent-phone', t('err_phone'));
        valid = false;
      }

      if (!valid) {
        var firstErr = form.querySelector('.has-error input, .has-error select');
        if (firstErr) firstErr.focus();
        return;
      }

      var payload = {
        childName: childName,
        birthYear: birthYear,
        grade: grade,
        parentName: parentName,
        phone: phone,
        langPref: langPref,
        message: message
      };
      var composed = composeMessage(payload);
      var endpoint = (DAVR.config && DAVR.config.formEndpoint) || '';

      if (endpoint && typeof window.fetch === 'function') {
        submitBtn.disabled = true;
        submitBtn.textContent = t('btn_sending');
        window.fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            renderNotice(t('notice_sent'), true, composed);
            showToast(t('notice_sent'), 'success');
            form.reset();
          })
          .catch(function () {
            renderNotice(t('notice_err'), false, composed);
          })
          .finally(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = t('btn_submit');
          });
      } else {
        var email = (DAVR.config && DAVR.config.email) || 'davr_school@mail.com';
        var subject = encodeURIComponent('Qabul arizasi — ' + childName + ' (' + grade + ')');
        var body = encodeURIComponent(composed);
        renderNotice(t('notice_mailto'), false, composed);
        window.location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + body;
      }
    });
  }

  /* Click-to-load Map */
  function initMap() {
    var btn = document.getElementById('load-map-btn');
    var container = document.getElementById('map-container');
    if (!btn || !container) return;

    btn.addEventListener('click', function () {
      var url = (DAVR.config && DAVR.config.mapEmbedUrl) || '';
      if (!url) return;
      var iframe = document.createElement('iframe');
      iframe.className = 'map-frame';
      iframe.src = url;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.title = 'Davr Innovation School — Google Maps';
      container.innerHTML = '';
      container.appendChild(iframe);
    });
  }

  /* Copy Address */
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg, 'success');
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg, 'success');
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function initCopyAddress() {
    var btn = document.getElementById('copy-address-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var addr = state.lang === 'ru' ? DAVR.config.addressRu : DAVR.config.addressUz;
      copyText(addr, t('toast_addr_copied'));
    });
  }

  /* PWA Service Worker + Install Prompt */
  function initPWA() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      return;
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }

    var installBtn = document.getElementById('pwa-install-btn');
    var deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) {
        installBtn.removeAttribute('hidden');
      }
    });

    if (installBtn) {
      installBtn.addEventListener('click', function () {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          installBtn.setAttribute('hidden', '');
        }).catch(function () {});
      });
    }

    window.addEventListener('appinstalled', function () {
      if (installBtn) {
        installBtn.setAttribute('hidden', '');
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  DAVR.init = function () {
    initTheme();
    initLang();
    initHeader();
    initBackToTop();
    initCounters();
    initReveal();
    initGallery();
    initLightbox();
    initNews();
    initForm();
    initMap();
    initCopyAddress();
    initPWA();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', DAVR.init);
  } else {
    DAVR.init();
  }
})(window, document);
