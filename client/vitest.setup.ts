import '@testing-library/jest-dom/vitest';

// jsdom has no layout engine. Playwright checks the viewport separately.
Element.prototype.scrollIntoView = () => undefined;
