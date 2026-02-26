/**
 * Le Jardin Français — main.js Unit Tests
 */
/* global debounce, throttle, initHeader, initMobileMenu, initSmoothScroll, initContactForm, handleFormSubmit */

// Load this demo's main.js so globals (debounce, initHeader, etc.) are available
beforeAll(() => {
  require('../../public/js/main.js');
});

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

    it('should reset timer on repeated calls', () => {
      const mockFn = jest.fn();
      const debounced = debounce(mockFn, 200);

      debounced();
      jest.advanceTimersByTime(100);
      debounced();
      jest.advanceTimersByTime(100);

      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(200);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('throttle', () => {
    jest.useFakeTimers();

    it('should limit function execution frequency', () => {
      const mockFn = jest.fn();
      const throttled = throttle(mockFn, 200);

      throttled();
      throttled();
      throttled();

      expect(mockFn).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(200);
      throttled();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });
});

describe('DOM Manipulation', () => {
  describe('initHeader', () => {
    it('should initialize header without error', () => {
      document.body.innerHTML = '<header id="header"></header>';
      expect(() => initHeader()).not.toThrow();
    });

    it('should handle missing header gracefully', () => {
      document.body.innerHTML = '';
      expect(() => initHeader()).not.toThrow();
    });
  });

  describe('initMobileMenu', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <button id="hamburger" aria-expanded="false" aria-controls="globalNav"></button>
        <nav id="globalNav"></nav>
      `;
    });

    it('should toggle nav visibility and aria attribute on click', () => {
      initMobileMenu();
      const hamburger = document.getElementById('hamburger');
      const nav = document.getElementById('globalNav');

      hamburger.click();
      expect(hamburger.getAttribute('aria-expanded')).toBe('true');
      expect(nav.classList.contains('is-open')).toBe(true);

      hamburger.click();
      expect(hamburger.getAttribute('aria-expanded')).toBe('false');
      expect(nav.classList.contains('is-open')).toBe(false);
    });

    it('should close when clicking outside', () => {
      initMobileMenu();
      const hamburger = document.getElementById('hamburger');

      hamburger.click();
      expect(hamburger.getAttribute('aria-expanded')).toBe('true');

      document.body.click();
      expect(hamburger.getAttribute('aria-expanded')).toBe('false');
    });

    it('should close when resizing above breakpoint', () => {
      jest.useFakeTimers();
      initMobileMenu();
      const hamburger = document.getElementById('hamburger');
      const nav = document.getElementById('globalNav');

      hamburger.click();
      expect(nav.classList.contains('is-open')).toBe(true);

      Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true });
      window.dispatchEvent(new Event('resize'));
      jest.advanceTimersByTime(300);

      expect(hamburger.getAttribute('aria-expanded')).toBe('false');
      expect(nav.classList.contains('is-open')).toBe(false);
    });
  });

  describe('initSmoothScroll', () => {
    it('should handle smooth scroll links without errors', () => {
      document.body.innerHTML = `
        <a href="#section1" id="link1">Jump</a>
        <section id="section1"></section>
      `;
      expect(() => initSmoothScroll()).not.toThrow();

      const link = document.getElementById('link1');
      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(clickEvent);
    });
  });
});

describe('Error Handling', () => {
  it('should handle global errors gracefully', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const errorEvent = new ErrorEvent('error', { message: 'test error' });
    window.dispatchEvent(errorEvent);
    consoleSpy.mockRestore();
  });

  it('should handle unhandled promise rejections', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const evt = new Event('unhandledrejection');
    evt.reason = 'test rejection';
    window.dispatchEvent(evt);
    consoleSpy.mockRestore();
  });
});

describe('Assets', () => {
  it('should have compiled CSS file', () => {
    const fs = require('fs');
    const path = require('path');
    const cssPath = path.resolve(__dirname, '../../public/css/style.css');
    expect(fs.existsSync(cssPath)).toBe(true);
  });
});

describe('Contact Form', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <form id="contactForm">
        <input name="name" value="山田 太郎">
        <input name="email" value="test@example.com">
        <input name="date" value="2024-12-01">
        <select name="time"><option value="19:00" selected>19:00</option></select>
        <select name="guests"><option value="2" selected>2名</option></select>
        <textarea name="message">テスト予約です。</textarea>
      </form>
      <div id="formStatus"></div>
      <button id="submitBtn">送信する</button>
    `;
  });

  it('should submit form and show success message', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: async () => ({ success: true }),
      })
    );

    initContactForm();

    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

    await handleFormSubmit(form, statusEl, submitBtn);

    expect(statusEl.classList.contains('is-success')).toBe(true);
    expect(statusEl.textContent).toContain('受け付けました');
  });

  it('should show error on fetch failure', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('network error')));

    const form = document.getElementById('contactForm');
    const statusEl = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

    await handleFormSubmit(form, statusEl, submitBtn);

    expect(statusEl.classList.contains('is-error')).toBe(true);
  });
});
