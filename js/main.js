/* ===== トータルリペア はらの - main.js =====
   Decap CMS 連携 + UI制御
*/

function getValueByPath(obj, path) {
  return path.split('.').reduce(function (o, key) {
    return (o && o[key] !== undefined) ? o[key] : undefined;
  }, obj);
}

function applyEdits(sourceKey, data) {
  if (!data) return;

  if (sourceKey === 'settings') {
    document.querySelectorAll('[data-edit]').forEach(function (el) {
      var key = el.getAttribute('data-edit');
      var value = getValueByPath(data, key);
      if (value !== undefined && value !== null && value !== '') {
        el.textContent = value;
      }
    });
    document.querySelectorAll('[data-edit-href]').forEach(function (el) {
      var spec = el.getAttribute('data-edit-href');
      var parts = spec.split('|');
      var value;
      if (parts.length === 2) {
        value = getValueByPath(data, parts[1]);
        if (value !== undefined && value !== null && value !== '') {
          el.setAttribute('href', parts[0] + ':' + value);
        }
      } else {
        value = getValueByPath(data, spec);
        if (value !== undefined && value !== null && value !== '') {
          el.setAttribute('href', value);
        }
      }
    });
  }

  if (sourceKey === 'photos') {
    document.querySelectorAll('[data-edit-src]').forEach(function (el) {
      var key = el.getAttribute('data-edit-src');
      var value = getValueByPath(data, key);
      if (value !== undefined && value !== null && value !== '') {
        el.setAttribute('src', value);
      }
    });
    document.querySelectorAll('[data-edit-bg]').forEach(function (el) {
      var key = el.getAttribute('data-edit-bg');
      var value = getValueByPath(data, key);
      if (value !== undefined && value !== null && value !== '') {
        el.style.backgroundImage = 'url(' + value + ')';
      }
    });
  }
}

fetch('/_data/settings.json', { cache: 'no-cache' })
  .then(function (res) { return res.ok ? res.json() : null; })
  .then(function (data) { applyEdits('settings', data); })
  .catch(function (err) { console.warn('settings.json load failed:', err); });

fetch('/_data/photos.json', { cache: 'no-cache' })
  .then(function (res) { return res.ok ? res.json() : null; })
  .then(function (data) { applyEdits('photos', data); })
  .catch(function (err) { console.warn('photos.json load failed:', err); });


/* --- ハンバーガーメニュー --- */
document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !expanded);
      siteNav.classList.toggle('is-open');
    });

    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
});


/* --- スムーススクロール --- */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (href === '#' || href === '') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        var offset = 130;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });
});


/* --- フッター年号 --- */
document.addEventListener('DOMContentLoaded', function () {
  var yearEl = document.querySelector('.footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});


/* --- IntersectionObserver: スクロールで要素を fade+slide でフェードイン --- */
document.addEventListener('DOMContentLoaded', function () {
  var revealItems = document.querySelectorAll('[data-reveal]');
  if (!revealItems.length) return;

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -8% 0px'
    });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }
});


/* --- ヘッダー スクロール時の縮小化 --- */
document.addEventListener('DOMContentLoaded', function () {
  var header = document.querySelector('.site-header');
  if (!header) return;

  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (y > 40) header.classList.add('is-scrolled');
    else        header.classList.remove('is-scrolled');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});


/* --- 数値カウントアップ(料金表示など) --- */
document.addEventListener('DOMContentLoaded', function () {
  var nums = document.querySelectorAll('.amount-num');
  if (!nums.length || !('IntersectionObserver' in window)) return;

  function countUp(el, target) {
    var duration = 1400;
    var start = performance.now();
    function tick(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(target * eased);
      el.textContent = current.toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(tick);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        var raw = el.textContent.replace(/,/g, '').replace(/[^\d]/g, '');
        var target = parseInt(raw, 10);
        if (target > 0) {
          el.textContent = '0';
          countUp(el, target);
        }
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  nums.forEach(function (el) { observer.observe(el); });
});
