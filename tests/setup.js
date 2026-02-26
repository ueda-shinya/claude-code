// Jest setup for claude-code
// - Provides extended matchers via @testing-library/jest-dom
// - Loads demo site's main JS so global functions used in tests are defined

const testingLibrary = require('@testing-library/jest-dom');

const path = require('path');

// Load the demo site's main.js so functions like debounce, initHeader are available globally
try {
  const mainJs = path.resolve(__dirname, '../cafe-demo/public/js/main.js');
  require(mainJs);
} catch (err) {
  // If file not found, log for debugging; tests may mock needed functions instead
  // Do not throw here to avoid failing setup on CI if demo not present
  // eslint-disable-next-line no-console
  console.warn('[jest setup] could not require demo main.js:', err.message);
}

// Ensure global.fetch exists for tests (can be mocked in each test)
if (typeof global.fetch === 'undefined') {
  global.fetch = jest.fn(() => Promise.resolve({ json: async () => ({}) }));
}

// Polyfill Element.scrollIntoView for jsdom
if (
  typeof window !== 'undefined' &&
  window.HTMLElement &&
  !window.HTMLElement.prototype.scrollIntoView
) {
  window.HTMLElement.prototype.scrollIntoView = function () {};
}

// Polyfill PromiseRejectionEvent for environments that lack it
if (typeof global.PromiseRejectionEvent === 'undefined') {
  global.PromiseRejectionEvent = function (type, opts) {
    const e = new Event(type);
    e.reason = opts && opts.reason;
    return e;
  };
}
