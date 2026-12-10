(function () {
  // Global mobile menu toggle (works across all pages)
  window.toggleMobileMenu = function () {
    var menu = document.getElementById('mobile-menu');
    if (!menu) return;
    var isHidden = menu.classList.toggle('hidden');
    var btn = document.querySelector('header button[aria-controls="mobile-menu"], header button[onclick*="toggleMobileMenu"]');
    if (btn) {
      btn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
    }
  };

  // Cookie & Tracking Opt-Out Helper
  var COOKIE_PREF_KEY = 'dmz_cookie_preference';
  window.getCookiePreference = function () {
    try { return localStorage.getItem(COOKIE_PREF_KEY); } catch (e) { return null; }
  };
  window.setCookieOptOut = function (optedOut) {
    try {
      localStorage.setItem(COOKIE_PREF_KEY, optedOut ? 'opted-out' : 'acknowledged');
    } catch (e) {}
    if (optedOut) {
      window.dmzTrackingDisabled = true;
    } else {
      window.dmzTrackingDisabled = false;
    }
    var banner = document.getElementById('dmz-cookie-banner');
    if (banner) banner.remove();
    var statusEl = document.getElementById('cookie-pref-status');
    if (statusEl) {
      statusEl.textContent = optedOut
        ? 'Current preference: Opted out of analytics and advertising measurement cookies.'
        : 'Current preference: Analytics and advertising measurement cookies acknowledged.';
    }
  };

  function initCookieBanner() {
    var pref = window.getCookiePreference();
    if (pref === 'opted-out') {
      window.dmzTrackingDisabled = true;
      return;
    }
    if (pref === 'acknowledged') {
      return;
    }
    var banner = document.createElement('aside');
    banner.id = 'dmz-cookie-banner';
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie and tracking notice');
    banner.innerHTML =
      '<p class="m-0 text-[#E2E8F0]">This site uses cookies for analytics and advertising measurement.</p>' +
      '<div class="flex items-center gap-4 shrink-0">' +
      '<a href="privacy.html" class="text-white underline underline-offset-4 hover:text-[#B69A65]">Privacy policy</a>' +
      '<button type="button" id="dmz-cookie-opt-out" class="px-3.5 py-1.5 rounded border border-[#B69A65] text-[#FAF9F6] hover:bg-[#B69A65] hover:text-[#0B1929] font-medium transition-colors">Opt out</button>' +
      '</div>';
    document.body.appendChild(banner);

    var optOutBtn = document.getElementById('dmz-cookie-opt-out');
    if (optOutBtn) {
      optOutBtn.addEventListener('click', function () {
        window.setCookieOptOut(true);
      });
    }
  }

  // D11 External Website Exit Confirmation Modal
  function initExternalExitModal() {
    var exemptHosts = [
      'localhost',
      '127.0.0.1',
      'dougzator.com',
      'www.dougzator.com',
      'finra.org',
      'www.finra.org',
      'brokercheck.finra.org',
      'sipc.org',
      'www.sipc.org',
      'emersonequity.com',
      'www.emersonequity.com'
    ];

    var pendingHref = null;
    var pendingTarget = '_blank';
    var lastFocused = null;

    var modal = document.createElement('div');
    modal.id = 'dmz-exit-modal';
    modal.className = 'hidden fixed inset-0 z-[70] bg-midnight/70 flex items-center justify-center p-4';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'dmz-exit-modal-title');
    modal.innerHTML =
      '<div class="bg-surface-white w-full max-w-md rounded-md border border-border-subtle p-6 sm:p-8 flex flex-col gap-5 shadow-xl">' +
      '<div class="flex items-start justify-between gap-4 border-b border-border-subtle pb-3">' +
      '<h2 id="dmz-exit-modal-title" class="font-headline text-[20px] leading-[28px] text-primary">Leaving dougzator.com</h2>' +
      '<button type="button" id="dmz-exit-close" aria-label="Close dialog" class="p-1 text-on-surface-muted hover:text-primary"><span class="material-symbols-outlined">close</span></button>' +
      '</div>' +
      '<p class="font-body text-[16px] leading-[26px] text-slate-700">You are leaving dougzator.com. The site you are going to is not operated by Douglas M. Zator or Emerson Equity LLC, which are not responsible for its content.</p>' +
      '<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">' +
      '<button type="button" id="dmz-exit-stay" class="w-full sm:w-auto px-5 py-2.5 rounded border border-primary text-primary hover:bg-surface-alt font-label text-[15px] font-medium">Stay on this site</button>' +
      '<button type="button" id="dmz-exit-continue" class="w-full sm:w-auto px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-midnight font-label text-[15px] font-medium">Continue</button>' +
      '</div>' +
      '</div>';
    document.body.appendChild(modal);

    function closeExitModal() {
      modal.classList.add('hidden');
      pendingHref = null;
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.getElementById('dmz-exit-stay').addEventListener('click', closeExitModal);
    document.getElementById('dmz-exit-close').addEventListener('click', closeExitModal);
    document.getElementById('dmz-exit-continue').addEventListener('click', function () {
      if (pendingHref) {
        window.open(pendingHref, pendingTarget || '_blank', 'noopener,noreferrer');
      }
      closeExitModal();
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeExitModal();
    });

    document.addEventListener('click', function (e) {
      var anchor = e.target.closest('a[href]');
      if (!anchor) return;
      var href = anchor.getAttribute('href');
      if (!href || !/^https?:\/\//i.test(href)) return;
      try {
        var url = new URL(href);
        var host = url.hostname.toLowerCase();
        if (exemptHosts.indexOf(host) !== -1) return;
        e.preventDefault();
        lastFocused = anchor;
        pendingHref = href;
        pendingTarget = anchor.getAttribute('target') || '_blank';
        modal.classList.remove('hidden');
        document.getElementById('dmz-exit-stay').focus();
      } catch (err) {}
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var menu = document.getElementById('mobile-menu');
        if (menu && !menu.classList.contains('hidden')) {
          menu.classList.add('hidden');
        }
        if (!modal.classList.contains('hidden')) {
          closeExitModal();
        }
      }
    });
  }

  // State "Other" D4 Disclaimer Handler
  function initStateOtherDisclaimer() {
    document.querySelectorAll('select').forEach(function (sel) {
      var hasOther = Array.prototype.some.call(sel.options, function (opt) {
        return opt.value.toLowerCase() === 'other' || opt.text.trim().toLowerCase() === 'other';
      });
      if (!hasOther) return;
      var notice = document.createElement('p');
      notice.className = 'hidden mt-2 p-3 rounded bg-surface-alt border-l-2 border-accent font-body text-[14px] leading-[1.5] text-primary';
      notice.textContent = 'Douglas M. Zator is registered to conduct securities business only with residents of AZ, CA, FL, IL, MN, NV, NY, OR, PA, TX and WA. Information on this site is not a solicitation in any other state.';
      sel.parentNode.appendChild(notice);
      sel.addEventListener('change', function () {
        if (sel.value.toLowerCase() === 'other') {
          notice.classList.remove('hidden');
        } else {
          notice.classList.add('hidden');
        }
      });
    });
  }

  function initScrollReveal() {
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    var targets = [];
    var sections = document.querySelectorAll('main > section, main > div');
    sections.forEach(function (sec, idx) {
      if (idx === 0) return;
      targets.push(sec);
    });

    var cards = document.querySelectorAll('main section .grid > *, main details');
    cards.forEach(function (card) {
      if (targets.indexOf(card) === -1) {
        targets.push(card);
      }
    });

    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add('reveal-on-scroll');
      }
    });

    document.querySelectorAll('main section .grid').forEach(function (grid) {
      var children = Array.prototype.slice.call(grid.children);
      children.forEach(function (child, i) {
        if (child.classList.contains('reveal-on-scroll')) {
          child.style.transitionDelay = Math.min(i * 65, 260) + 'ms';
        }
      });
    });

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal-on-scroll').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    document.querySelectorAll('.reveal-on-scroll').forEach(function (el) {
      observer.observe(el);
    });
  }

  function onReady() {
    document.addEventListener('click', function (e) {
      var pending = e.target.closest('a[data-post-pending="true"]');
      if (pending) {
        e.preventDefault();
      }
    });
    initCookieBanner();
    initExternalExitModal();
    initStateOtherDisclaimer();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
