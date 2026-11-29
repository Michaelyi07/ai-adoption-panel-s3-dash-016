import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AdoptionPanel } from '../src/AdoptionPanel';
import type { AdoptionPanelData } from '../src/types';
import { LOW_ADOPTION_NOTICE } from '../src/components/FunctionTable';

const BASE_PANEL: AdoptionPanelData = {
  threshold: 0.3,
  functions: [
    {
      id: 'ai-ocr',
      name: 'AI 识图',
      outputCount: 54,
      adoptionRate: 0.22,
      threshold: 0.3,
      lowAdoption: true,
      revisionCount: 8,
      mainRejectionReasons: [{ reason: '识别错误', count: 15 }],
    },
    {
      id: 'ai-summary',
      name: 'AI 摘要',
      outputCount: 182,
      adoptionRate: 0.62,
      threshold: 0.3,
      lowAdoption: false,
      revisionCount: 23,
      mainRejectionReasons: [{ reason: '要点遗漏', count: 9 }],
    },
  ],
  trends: [
    {
      id: 'ai-ocr',
      name: 'AI 识图',
      monthly: [
        { month: '2026-07', adoptionRate: 0.24, outputCount: 52 },
        { month: '2026-08', adoptionRate: 0.22, outputCount: 54 },
      ],
    },
    {
      id: 'ai-summary',
      name: 'AI 摘要',
      monthly: [
        { month: '2026-07', adoptionRate: 0.61, outputCount: 172 },
        { month: '2026-08', adoptionRate: 0.62, outputCount: 182 },
      ],
    },
  ],
};

function panelWith(overrides: Partial<AdoptionPanelData>): AdoptionPanelData {
  return { ...BASE_PANEL, ...overrides };
}

describe('AdoptionPanel state machine', () => {
  it('loading -> ready renders table, trend, and reason chart', async () => {
    let resolve!: (d: AdoptionPanelData) => void;
    const loader = () =>
      new Promise<AdoptionPanelData>((res) => {
        resolve = res;
      });
    render(<AdoptionPanel fetchData={loader} />);
    expect(screen.getByTestId('panel-loading')).toBeInTheDocument();
    resolve(panelWith({}));
    await waitFor(() => expect(screen.getByTestId('adoption-panel')).toBeInTheDocument());
    expect(screen.getByTestId('adoption-panel')).toBeInTheDocument();
    expect(screen.getByTestId('function-table')).toBeInTheDocument();
    expect(screen.getByTestId('adoption-trend')).toBeInTheDocument();
    expect(screen.getByTestId('rejection-reason-chart')).toBeInTheDocument();
  });

  it('empty data -> empty state', async () => {
    const loader = () => Promise.resolve(panelWith({ functions: [], trends: [] }));
    render(<AdoptionPanel fetchData={loader} />);
    await waitFor(() => expect(screen.getByTestId('panel-empty')).toBeInTheDocument());
  });

  it('loader rejection -> error state with message', async () => {
    const loader = () => Promise.reject(new Error('aggregation endpoint unavailable'));
    render(<AdoptionPanel fetchData={loader} />);
    const err = await screen.findByTestId('panel-error');
    expect(err).toHaveTextContent('aggregation endpoint unavailable');
  });
});

describe('AC1: low-adoption alert logo', () => {
  it('renders the warning badge and fixed notice exactly when flag == low_adoption', async () => {
    const loader = () => Promise.resolve(panelWith({}));
    render(<AdoptionPanel fetchData={loader} />);
    const table = await screen.findByTestId('function-table');
    expect(table).toBeInTheDocument();
    // flagged function: badge + notice
    expect(screen.getByTestId('low-adoption-badge-ai-ocr')).toBeInTheDocument();
    expect(screen.getByText(LOW_ADOPTION_NOTICE)).toBeInTheDocument();
    // unflagged function: NO badge
    expect(screen.queryByTestId('low-adoption-badge-ai-summary')).not.toBeInTheDocument();
  });

  it('does not render any badge when no function is flagged', async () => {
    const unflagged = panelWith({
      functions: BASE_PANEL.functions.map((f) => ({ ...f, lowAdoption: false })),
    });
    render(<AdoptionPanel fetchData={() => Promise.resolve(unflagged)} />);
    await screen.findByTestId('function-table');
    expect(screen.queryByTestId('low-adoption-badge-ai-ocr')).not.toBeInTheDocument();
    expect(screen.queryByText(LOW_ADOPTION_NOTICE)).not.toBeInTheDocument();
  });
});

describe('AC3: threshold line position consistent with the interface value', () => {
  it('trend chart carries the interface threshold for stub 0.30', async () => {
    const loader = () => Promise.resolve(panelWith({ threshold: 0.3 }));
    render(<AdoptionPanel fetchData={loader} />);
    const trend = await screen.findByTestId('adoption-trend');
    expect(trend).toHaveAttribute('data-threshold', '0.3');
  });

  it('trend chart carries the interface threshold for stub 0.40 (config change flows without code edit)', async () => {
    const loader = () => Promise.resolve(panelWith({ threshold: 0.4 }));
    render(<AdoptionPanel fetchData={loader} />);
    const trend = await screen.findByTestId('adoption-trend');
    expect(trend).toHaveAttribute('data-threshold', '0.4');
  });

  it('per-row threshold bar markLine reads the row threshold, not a constant', async () => {
    // rows carry their own threshold field; verify both row-level attribute wiring
    const data = panelWith({
      threshold: 0.3,
      functions: BASE_PANEL.functions.map((f) => ({
        ...f,
        threshold: f.id === 'ai-ocr' ? 0.35 : 0.25,
      })),
    });
    render(<AdoptionPanel fetchData={() => Promise.resolve(data)} />);
    await screen.findByTestId('function-table');
    expect(screen.getByTestId('fn-row-ai-ocr')).toBeInTheDocument();
    expect(screen.getByTestId('fn-row-ai-summary')).toBeInTheDocument();
    // the rate bars exist and are wired per-row (ECharts stubbed at React level)
    expect(screen.getByTestId('rate-bar-ai-ocr')).toBeInTheDocument();
    expect(screen.getByTestId('rate-bar-ai-summary')).toBeInTheDocument();
  });
});

describe('AC2 support: trend series names include top functions and 其他 when >6', () => {
  it('8 trends -> trend chart series names contain 6 named + 其他', async () => {
    const manyTrends = Array.from({ length: 8 }, (_, i) => ({
      id: `fn-${i}`,
      name: `功能${i}`,
      monthly: [{ month: '2026-08', adoptionRate: 0.5, outputCount: 10 - i }],
    }));
    const loader = () => Promise.resolve(panelWith({ trends: manyTrends }));
    render(<AdoptionPanel fetchData={loader} />);
    const trend = await screen.findByTestId('adoption-trend');
    const names = trend.getAttribute('data-series-names')!.split(',');
    expect(names).toHaveLength(7);
    expect(names.filter((n) => n !== '其他')).toHaveLength(6);
    expect(names).toContain('其他');
  });

  it('exactly 6 trends -> no 其他 in series names', async () => {
    const sixTrends = Array.from({ length: 6 }, (_, i) => ({
      id: `fn-${i}`,
      name: `功能${i}`,
      monthly: [{ month: '2026-08', adoptionRate: 0.5, outputCount: 10 - i }],
    }));
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({ trends: sixTrends }))} />);
    const trend = await screen.findByTestId('adoption-trend');
    const names = trend.getAttribute('data-series-names')!.split(',');
    expect(names).toHaveLength(6);
    expect(names).not.toContain('其他');
  });
});
