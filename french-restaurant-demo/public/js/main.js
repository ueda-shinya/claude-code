'use strict';

/**
 * Le Jardin Français — main.js
 * Vanilla JavaScript, no framework dependencies.
 * CommonJS-compatible for Jest testing.
 */

// =============================================================================
// Utility Functions
// =============================================================================

/**
 * Debounce: delays function execution until after wait ms have elapsed
 * since the last invocation.
 * @param {Function} func
 * @param {number} wait - milliseconds
 * @returns {Function}
 */
function debounce(func, wait) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

/**
 * Throttle: limits function execution to once per limit ms.
 * @param {Function} func
 * @param {number} limit - milliseconds
 * @returns {Function}
 */
function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Safely add event listeners to multiple elements.
 * @param {string} selector - CSS selector
 * @param {string} event - event name
 * @param {Function} handler
 */
function addEventListeners(selector, event, handler) {
  const elements = document.querySelectorAll(selector);
  elements.forEach((el) => el.addEventListener(event, handler));
}

// =============================================================================
// DOM Initialization
// =============================================================================

/**
 * Initialize the sticky header with scroll-based shadow.
 */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = throttle(() => {
    if (window.scrollY > 20) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }, 100);

  window.addEventListener('scroll', onScroll, { passive: true });
}

/**
 * Initialize mobile hamburger menu toggle.
 * Manages aria-expanded and .is-open classes.
 */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('globalNav');
  if (!hamburger || !nav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!isOpen));
    hamburger.classList.toggle('is-open');
    nav.classList.toggle('is-open');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !nav.contains(e.target)) {
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.classList.remove('is-open');
      nav.classList.remove('is-open');
    }
  });

  // Close menu on resize above breakpoint
  window.addEventListener(
    'resize',
    debounce(() => {
      if (window.innerWidth > 768) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.classList.remove('is-open');
        nav.classList.remove('is-open');
      }
    }, 250)
  );
}

/**
 * Initialize smooth scroll for anchor links.
 */
function initSmoothScroll() {
  addEventListeners('a[href^="#"]', 'click', (e) => {
    const href = e.currentTarget.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

/**
 * Initialize IntersectionObserver-based lazy loading for images.
 */
function initLazyLoad() {
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          const src = img.getAttribute('data-src');
          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
          }
          observer.unobserve(img);
        }
      });
    },
    { rootMargin: '200px' }
  );

  document.querySelectorAll('img[data-src]').forEach((img) => observer.observe(img));
}

/**
 * Initialize sticky menu nav offset (accounts for header height).
 */
function initMenuNav() {
  const menuNav = document.querySelector('.p-menu-nav');
  if (!menuNav) return;

  const header = document.getElementById('header');
  if (header) {
    const headerH = header.offsetHeight;
    menuNav.style.top = headerH + 'px';
  }
}

// =============================================================================
// Contact / Reservation Form
// =============================================================================

/**
 * Initialize the contact/reservation form with AJAX submission.
 * @returns {Promise|undefined}
 */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  if (!form || !statusEl) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    return handleFormSubmit(form, statusEl, submitBtn);
  });
}

/**
 * Handle form submission.
 * @param {HTMLFormElement} form
 * @param {HTMLElement} statusEl
 * @param {HTMLButtonElement} submitBtn
 * @returns {Promise}
 */
function handleFormSubmit(form, statusEl, submitBtn) {
  const getVal = (name) => {
    const el = form.elements[name];
    return el ? el.value : '';
  };
  const data = {
    name: getVal('name'),
    email: getVal('email'),
    date: getVal('date'),
    time: getVal('time'),
    guests: getVal('guests'),
    message: getVal('message'),
  };

  statusEl.className = 'c-form-status';
  statusEl.textContent = '';

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = '送信中...';
  }

  return fetch('/api/contact.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
    .then((res) => res.json())
    .then((json) => {
      if (json.success) {
        statusEl.className = 'c-form-status is-success';
        statusEl.textContent =
          'ご予約リクエストを受け付けました。2営業日以内にご連絡いたします。';
        form.reset();
      } else {
        statusEl.className = 'c-form-status is-error';
        statusEl.textContent = json.message || '送信に失敗しました。時間をおいて再度お試しください。';
      }
    })
    .catch(() => {
      statusEl.className = 'c-form-status is-error';
      statusEl.textContent = '通信エラーが発生しました。お電話にてお問い合わせください。';
    })
    .finally(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = '送信する';
      }
    });
}

// =============================================================================
// Error Handling
// =============================================================================

window.addEventListener('error', (e) => {
  // eslint-disable-next-line no-console
  console.warn('[LJF] Unhandled error:', e.message);
});

window.addEventListener('unhandledrejection', (e) => {
  // eslint-disable-next-line no-console
  console.warn('[LJF] Unhandled promise rejection:', e.reason);
});

// =============================================================================
// Bootstrap
// =============================================================================

function init() {
  initHeader();
  initMobileMenu();
  initSmoothScroll();
  initLazyLoad();
  initMenuNav();
  initContactForm();
}

// Support both browser and CommonJS (Jest)
if (typeof module !== 'undefined' && module.exports) {
  const g = typeof global !== 'undefined' ? global : window;
  g.debounce = debounce;
  g.throttle = throttle;
  g.initHeader = initHeader;
  g.initMobileMenu = initMobileMenu;
  g.initSmoothScroll = initSmoothScroll;
  g.initLazyLoad = initLazyLoad;
  g.initContactForm = initContactForm;
  g.handleFormSubmit = handleFormSubmit;

  module.exports = {
    debounce,
    throttle,
    initHeader,
    initMobileMenu,
    initSmoothScroll,
    initLazyLoad,
    initContactForm,
    handleFormSubmit,
    init,
  };
} else {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
