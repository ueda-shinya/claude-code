/**
 * Main.js Unit Tests
 * Following TESTING_STRATEGY.md
 */
/* global debounce, throttle, initHeader, initMobileMenu, initSmoothScroll, initContactForm */

describe('Utility Functions', () => {
  describe('debounce', () => {
    jest.useFakeTimers();

    it('should delay function execution', () => {
      const mockFn = jest.fn();
      const debounced = debounce(mockFn, 300);

      debounced();
      debounced();
      debounced();

      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(300);

      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    afterEach(() => {
      jest.clearAllTimers();
    });
  });

  describe('throttle', () => {
    jest.useFakeTimers();

    it('should limit function execution frequency', () => {
      const mockFn = jest.fn();
      const throttled = throttle(mockFn, 300);

      throttled();
      throttled();
      throttled();

      expect(mockFn).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(300);

      throttled();

      expect(mockFn).toHaveBeenCalledTimes(2);
    });

    afterEach(() => {
      jest.clearAllTimers();
    });
  });
});

describe('DOM Manipulation', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <header class="l-header">Header</header>
      <a href="#section">Link</a>
      <section id="section">Section</section>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('initHeader', () => {
    it('should initialize header', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      initHeader();

      expect(document.querySelector('.l-header')).toBeTruthy();
      expect(consoleSpy).toHaveBeenCalledWith('[Claude Café] Header initialized');

      consoleSpy.mockRestore();
    });

    it('should handle missing header gracefully', () => {
      document.body.innerHTML = '';
      expect(() => initHeader()).not.toThrow();
    });
  });

  describe('initMobileMenu', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <header class="l-header">
          <div class="l-container">
            <div class="l-header__inner">
              <h1 class="l-header__logo"><a href="./">Logo</a></h1>
              <button class="c-hamburger" aria-label="メニュー" aria-expanded="false" aria-controls="headerNav">
                <span></span><span></span><span></span>
              </button>
              <nav id="headerNav" class="l-header__nav">
                <ul class="l-nav"><li class="l-nav__item"><a href="#">Home</a></li></ul>
              </nav>
            </div>
          </div>
        </header>
      `;
    });

    it('should toggle nav visibility and aria attribute on click', () => {
      initMobileMenu();
      const button = document.querySelector('.c-hamburger');
      const nav = document.querySelector('.l-header__nav');
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(nav.classList.contains('is-open')).toBe(false);

      button.click();
      expect(button.getAttribute('aria-expanded')).toBe('true');
      expect(button.classList.contains('is-open')).toBe(true);
      expect(nav.classList.contains('is-open')).toBe(true);

      button.click();
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(button.classList.contains('is-open')).toBe(false);
      expect(nav.classList.contains('is-open')).toBe(false);
    });

    it('should close when clicking outside', () => {
      initMobileMenu();
      const button = document.querySelector('.c-hamburger');
      const nav = document.querySelector('.l-header__nav');

      button.click();
      expect(nav.classList.contains('is-open')).toBe(true);

      document.body.click();
      expect(nav.classList.contains('is-open')).toBe(false);
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });

    it('should close when resizing above breakpoint', () => {
      initMobileMenu();
      const button = document.querySelector('.c-hamburger');
      const nav = document.querySelector('.l-header__nav');

      button.click();
      expect(nav.classList.contains('is-open')).toBe(true);

      // simulate resize event
      window.innerWidth = 1024;
      window.dispatchEvent(new Event('resize'));

      expect(nav.classList.contains('is-open')).toBe(false);
      expect(button.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('initSmoothScroll', () => {
    it('should handle smooth scroll links', () => {
      const link = document.querySelector('a[href="#section"]');
      const section = document.getElementById('section');

      const scrollIntoViewSpy = jest.spyOn(section, 'scrollIntoView').mockImplementation();

      initSmoothScroll();

      const event = new MouseEvent('click', { bubbles: true });
      link.dispatchEvent(event);

      expect(scrollIntoViewSpy).toHaveBeenCalledWith({ behavior: 'smooth' });

      scrollIntoViewSpy.mockRestore();
    });
  });
});

describe('Error Handling', () => {
  it('should handle global errors gracefully', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    window.dispatchEvent(
      new ErrorEvent('error', {
        error: new Error('Test error'),
      }),
    );

    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should handle unhandled promise rejections', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    window.dispatchEvent(
      new PromiseRejectionEvent('unhandledrejection', {
        reason: 'Test rejection',
      }),
    );

    expect(consoleSpy).toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});

// ===== Asset existence tests =====
describe('Assets', () => {
  const fs = require('fs');
  const path = require('path');

  it('should have compiled CSS file', () => {
    const cssPath = path.resolve(__dirname, '../../public/css/style.css');
    expect(fs.existsSync(cssPath)).toBe(true);
  });
});

// ===== Contact form tests =====
describe('Contact Form', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <form id="contactForm">
        <input name="name" value="Test User" />
        <input name="email" value="test@example.com" />
        <textarea name="message">Hello</textarea>
      </form>
      <div id="formStatus"></div>
    `;
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
    document.body.innerHTML = '';
  });

  it('should submit form and show success message', async () => {
    fetch.mockResolvedValueOnce({
      json: async () => ({ status: 'success', message: 'OK' }),
    });

    const helper = initContactForm();
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');

    const submitEvent = new Event('submit');
    form.dispatchEvent(submitEvent);

    // wait for the form submit flow to finish
    if (helper && typeof helper.waitForSubmit === 'function') {
      await helper.waitForSubmit();
    } else {
      // fallback: wait a microtask
      await new Promise((r) => setTimeout(r, 0));
    }

    expect(fetch).toHaveBeenCalledWith('/api/contact.php', expect.any(Object));
    expect(status.textContent).toBe('OK');
  });
});
