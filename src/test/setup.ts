import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Без этого DOM из одного теста протекает в следующий.
afterEach(() => {
  cleanup();
});
