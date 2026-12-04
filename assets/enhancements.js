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

  // Close mobile menu on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var menu = document.getElementById('mobile-menu');
      if (menu && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
      }
    }
  });

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  function initScrollReveal() {
    var targets = [];
    // Select main sections (skip the very first hero section so above-the-fold is instant)
    var sections = document.querySelectorAll('main > section, main > div');
    sections.forEach(function (sec, idx) {
      if (idx === 0) return;
      targets.push(sec);
    });

    // Also add staggered reveal to cards / grid items inside sections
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollReveal);
  } else {
    initScrollReveal();
  }
})();
