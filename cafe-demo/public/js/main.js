/**
 * Claude Café - Main JavaScript
 * Follows CODE_STANDARDS_JS.md
 */

// ===== Utility Functions =====

/**
 * Debounce function to limit function execution
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle function to limit function execution
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit time in milliseconds
 * @returns {Function} Throttled function
 */
const throttle = (func, limit) => {
  let inThrottle;
  return function throttledFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
};

/**
 * Safe event listener wrapper
 * @param {string} selector - CSS selector
 * @param {string} event - Event type
 * @param {Function} handler - Event handler
 */
const addEventListener = (selector, event, handler) => {
  const elements = document.querySelectorAll(selector);
  elements.forEach((element) => {
    element.addEventListener(event, handler);
  });
};

// ===== DOM Manipulation =====

/**
 * Initialize header functionality
 */
const initHeader = () => {
  const header = document.querySelector('.l-header');
  if (!header) return;

  // Mobile menu toggle (future enhancement)
  console.log('[Claude Café] Header initialized');
};

/**
 * Initialize mobile hamburger menu for small screens
 */
const initMobileMenu = () => {
  const button = document.querySelector('.c-hamburger');
  const nav = document.querySelector('.l-header__nav');
  if (!button || !nav) return;

  const closeNav = () => {
    nav.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    button.classList.remove('is-open');
  };

  button.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = nav.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(isOpen));
    button.classList.toggle('is-open', isOpen);
  });

  // close when clicking outside
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !button.contains(e.target)) {
      closeNav();
    }
  });

  // close when resizing above breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      closeNav();
    }
  });
};

/**
 * Smooth scroll for internal links
 */
const initSmoothScroll = () => {
  addEventListener('a[href^="#"]', 'click', function handleScrollClick(event) {
    const href = this.getAttribute('href');
    if (href === '#') {
      event.preventDefault();
      return;
    }

    const target = document.querySelector(href);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
};

/**
 * Lazy load images (future enhancement)
 */
const initLazyLoad = () => {
  const images = document.querySelectorAll('img[data-src]');
  if (images.length === 0) return;

  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });

  images.forEach((img) => {
    imageObserver.observe(img);
  });

  console.log('[Claude Café] Lazy loading initialized');
};

/**
 * Initialize analytics (placeholder)
 */
const initAnalytics = () => {
  // Placeholder for analytics initialization
  console.log('[Claude Café] Analytics initialized');
};

/**
 * Handle window resize events
 */
const handleResize = debounce(() => {
  console.log('[Claude Café] Window resized');
}, 250);

/**
 * Handle scroll events
 */
const handleScroll = throttle(() => {
  const scrollTop = window.scrollY;
  if (scrollTop > 100) {
    // Add scroll effect classes if needed
  }
}, 100);

// ===== Contact form =====

/**
 * Handle contact form submission via AJAX
 */
const initContactForm = () => {
  const form = document.getElementById('contactForm');
  const statusDiv = document.getElementById('formStatus');
  if (!form || !statusDiv) return null;

  // Promise helpers so tests can await submission completion
  let lastSubmitResolve = null;
  let lastSubmitPromise = null;

  const waitForSubmit = () => lastSubmitPromise;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusDiv.textContent = '送信中...';

    // create a promise that resolves when this submit finishes
    lastSubmitPromise = new Promise((resolve) => {
      lastSubmitResolve = resolve;
    });

    const getValue = (selector) => {
      const el = form.querySelector(`[name="${selector}"]`);
      return el && typeof el.value === 'string' ? el.value.trim() : '';
    };

    const data = {
      name: getValue('name'),
      email: getValue('email'),
      message: getValue('message'),
    };

    try {
      const res = await fetch('/api/contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (json.status === 'success') {
        statusDiv.textContent = json.message;
        form.reset();
      } else if (json.errors) {
        statusDiv.textContent = Object.values(json.errors).join(' ');
      } else {
        statusDiv.textContent = json.message || '送信に失敗しました。';
      }
    } catch (err) {
      console.error(err);
      statusDiv.textContent = 'ネットワークエラーが発生しました。';
    } finally {
      if (typeof lastSubmitResolve === 'function') {
        lastSubmitResolve();
        lastSubmitResolve = null;
      }
    }
  });

  return { form, waitForSubmit };
};

// ===== Main Initialization =====

/**
 * Initialize all functionality
 */
const init = () => {
  // Verify DOM is ready
  if (document.readyState !== 'loading') {
    initHeader();
    initMobileMenu();
    initSmoothScroll();
    initLazyLoad();
    initAnalytics();
    initContactForm();
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      initHeader();
      initMobileMenu();
      initSmoothScroll();
      initLazyLoad();
      initAnalytics();
      initContactForm();
    });
  }

  // Event listeners
  window.addEventListener('resize', handleResize);
  window.addEventListener('scroll', handleScroll);

  console.log('[Claude Café] Application initialized successfully');
};

// ===== Error Handling =====

/**
 * Global error handler
 */
window.addEventListener('error', (event) => {
  console.error('[Claude Café] Error:', event.error);
  // In production, send error to logging service
});

/**
 * Unhandled promise rejection handler
 */
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Claude Café] Unhandled promise rejection:', event.reason);
  // In production, send error to logging service
});

// ===== Start Application =====

// If running in a browser environment, initialize automatically.
// When running under CommonJS (tests), export utilities and attach to global instead
if (typeof module === 'undefined' || !module.exports) {
  init();
} else {
  // Export for require()
  module.exports = {
    debounce,
    throttle,
    initHeader,
    initMobileMenu,
    initSmoothScroll,
    initLazyLoad,
    initAnalytics,
    initContactForm,
    init,
  };

  // Also attach to global so tests can reference them as globals
  if (typeof global !== 'undefined') {
    global.debounce = debounce;
    global.throttle = throttle;
    global.initHeader = initHeader;
    global.initMobileMenu = initMobileMenu;
    global.initSmoothScroll = initSmoothScroll;
    global.initLazyLoad = initLazyLoad;
    global.initAnalytics = initAnalytics;
    global.initContactForm = initContactForm;
    global.init = init;
  }
}
