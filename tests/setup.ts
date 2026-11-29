import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom lacks canvas; ECharts init would fail. Stub echarts, capturing every
// setOption call so tests can assert the real chart options (markLine y
// position = interface threshold) rather than only React-level attributes.
const setOptionCalls: unknown[] = [];
const instances: Array<{ setOption: (options: unknown) => void; dispose: () => void; resize: () => void }> = [];

function makeInstance() {
  const instance = {
    setOption: (options: unknown) => {
      setOptionCalls.push(options);
    },
    dispose: () => {},
    resize: () => {},
  };
  instances.push(instance);
  return instance;
}

vi.mock('echarts', () => ({
  init: vi.fn(() => makeInstance()),
  // test helpers
  __instances: instances,
  __setOptionCalls: setOptionCalls,
  __reset: () => {
    setOptionCalls.length = 0;
    instances.length = 0;
  },
}));

afterEach(() => {
  cleanup();
  setOptionCalls.length = 0;
  instances.length = 0;
});
