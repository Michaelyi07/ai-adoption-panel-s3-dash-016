import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as echarts from 'echarts';
import { AdoptionPanel } from '../src/AdoptionPanel';
import type { AdoptionPanelData } from '../src/types';

// The fixed notice text is asserted LITERALLY (not via the implementation
// constant import) so that any typo/change in the constant breaks the test.
const NOTICE_LITERAL = '采纳率连续 2 个月低于阈值，需改进或下线评估';

type ChartOptions = {
  series?: Array<{
    type?: string;
    markLine?: { data?: Array<{ yAxis?: number; xAxis?: number }> };
    endLabel?: { show?: boolean };
    data?: number[];
  }>;
};

const mockedEcharts = echarts as unknown as {
  __setOptionCalls: unknown[];
};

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

/** Collect every markLine y/x value passed to setOption across all charts. */
function allMarkLineValues(): Array<{ yAxis?: number; xAxis?: number }> {
  const values: Array<{ yAxis?: number; xAxis?: number }> = [];
  for (const call of mockedEcharts.__setOptionCalls) {
    const opts = call as ChartOptions;
    for (const s of opts.series ?? []) {
      for (const d of s.markLine?.data ?? []) {
        values.push({ yAxis: d.yAxis, xAxis: d.xAxis });
      }
    }
  }
  return values;
}

function endLabelFlags(): boolean[] {
  const flags: boolean[] = [];
  for (const call of mockedEcharts.__setOptionCalls) {
    const opts = call as ChartOptions;
    for (const s of opts.series ?? []) {
      if (s.endLabel) flags.push(s.endLabel.show === true);
    }
  }
  return flags;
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
    await screen.findByTestId('adoption-panel');
    expect(screen.getByTestId('function-table')).toBeInTheDocument();
    expect(screen.getByTestId('adoption-trend')).toBeInTheDocument();
    expect(screen.getByTestId('rejection-reason-chart')).toBeInTheDocument();
  });

  it('empty data -> empty state', async () => {
    const loader = () => Promise.resolve(panelWith({ functions: [], trends: [] }));
    render(<AdoptionPanel fetchData={loader} />);
    await screen.findByTestId('panel-empty');
  });

  it('loader rejection -> error state with message', async () => {
    const loader = () => Promise.reject(new Error('aggregation endpoint unavailable'));
    render(<AdoptionPanel fetchData={loader} />);
    const err = await screen.findByTestId('panel-error');
    expect(err).toHaveTextContent('aggregation endpoint unavailable');
  });
});

describe('AC1: low-adoption alert logo', () => {
  it('renders the warning badge and the literal fixed notice exactly when flag == low_adoption', async () => {
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({}))} />);
    await screen.findByTestId('function-table');
    // flagged function: badge + literal notice text
    expect(screen.getByTestId('low-adoption-badge-ai-ocr')).toBeInTheDocument();
    expect(screen.getByText(NOTICE_LITERAL)).toBeInTheDocument();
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
    expect(screen.queryByText(NOTICE_LITERAL)).not.toBeInTheDocument();
  });
});

describe('AC3: threshold line position consistent with the interface value', () => {
  it('trend chart markLine y equals the interface threshold for stub 0.30 (asserted on real chart options)', async () => {
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({ threshold: 0.3 }))} />);
    await screen.findByTestId('adoption-trend');
    const markValues = allMarkLineValues();
    expect(markValues.length).toBeGreaterThan(0);
    expect(markValues).toContainEqual({ yAxis: 0.3 });
  });

  it('trend chart markLine y equals the interface threshold for stub 0.40 (config change flows without code edit)', async () => {
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({ threshold: 0.4 }))} />);
    await screen.findByTestId('adoption-trend');
    const markValues = allMarkLineValues();
    expect(markValues).toContainEqual({ yAxis: 0.4 });
    // no markLine is pinned at the OLD value — proves nothing is hardcoded
    expect(markValues).not.toContainEqual({ yAxis: 0.3 });
  });

  it('per-row threshold bar markLine reads each row threshold from the interface data (0.35 / 0.25)', async () => {
    const data = panelWith({
      threshold: 0.3,
      functions: BASE_PANEL.functions.map((f) => ({
        ...f,
        threshold: f.id === 'ai-ocr' ? 0.35 : 0.25,
      })),
    });
    render(<AdoptionPanel fetchData={() => Promise.resolve(data)} />);
    await screen.findByTestId('function-table');
    const markValues = allMarkLineValues();
    expect(markValues).toContainEqual({ xAxis: 0.35 });
    expect(markValues).toContainEqual({ xAxis: 0.25 });
    expect(markValues).not.toContainEqual({ xAxis: 0.3 });
  });
});

describe('AC2 support: trend series names include top functions and 其他 when >6', () => {
  it('8 trends -> trend chart series names contain 6 named + 其他', async () => {
    const manyTrends = Array.from({ length: 8 }, (_, i) => ({
      id: `fn-${i}`,
      name: `功能${i}`,
      monthly: [{ month: '2026-08', adoptionRate: 0.5, outputCount: 10 - i }],
    }));
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({ trends: manyTrends }))} />);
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

  it('line series carry end-of-line name labels (endLabel.show = true)', async () => {
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({}))} />);
    await screen.findByTestId('adoption-trend');
    const flags = endLabelFlags().filter((f) => f);
    expect(flags.length).toBeGreaterThanOrEqual(2);
  });
});

describe('function table cell values (scope R1)', () => {
  it('renders output count, revision volume, and main rejection reasons per row', async () => {
    render(<AdoptionPanel fetchData={() => Promise.resolve(panelWith({}))} />);
    await screen.findByTestId('function-table');
    expect(screen.getByTestId('output-ai-ocr')).toHaveTextContent('54');
    expect(screen.getByTestId('revision-ai-ocr')).toHaveTextContent('8');
    expect(screen.getByTestId('reasons-ai-ocr')).toHaveTextContent('识别错误(15)');
    expect(screen.getByTestId('output-ai-summary')).toHaveTextContent('182');
    expect(screen.getByTestId('revision-ai-summary')).toHaveTextContent('23');
    expect(screen.getByTestId('reasons-ai-summary')).toHaveTextContent('要点遗漏(9)');
  });
});
