import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom lacks canvas; ECharts init would fail. Stub echarts to a no-op mock
// so component tests assert React-level behavior (data attributes, badge
// rendering); chart-option correctness is covered by pure-function tests
// and the markLine data flow asserted via data-threshold attributes.
vi.mock('echarts', () => {
  const setOption = vi.fn();
  const instance = {
    setOption,
    dispose: vi.fn(),
    resize: vi.fn(),
  };
  return {
    init: vi.fn(() => instance),
    __mockInstance: instance,
  };
});

afterEach(() => {
  cleanup();
});
