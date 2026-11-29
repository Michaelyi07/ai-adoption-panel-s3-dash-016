import { useEffect, useState } from 'react';
import type { AdoptionPanelData, PanelStatus } from './types';
import { FunctionTable } from './components/FunctionTable';
import { AdoptionTrend } from './components/AdoptionTrend';
import { RejectionReasonChart } from './components/RejectionReasonChart';

export interface AdoptionPanelProps {
  /** data loader; defaults to the S3-DASH-015 mock (swap point for the real service) */
  fetchData?: () => Promise<AdoptionPanelData>;
}

type State =
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: AdoptionPanelData };

/**
 * AI adoption rate panel: loading / empty / error / ready state machine,
 * function table with threshold bars and low-adoption alerts, monthly trend
 * lines (top-6 + other merge), rejection-reason chart (proposal commitment).
 */
export function AdoptionPanel({ fetchData }: AdoptionPanelProps) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const load = fetchData ?? defaultFetch;
    load()
      .then((data) => {
        if (cancelled) return;
        setState(data.functions.length === 0 ? { status: 'empty' } : { status: 'ready', data });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({ status: 'error', message: err instanceof Error ? err.message : String(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [fetchData]);

  if (state.status === 'loading') {
    return <div data-testid="panel-loading">加载中…</div>;
  }
  if (state.status === 'empty') {
    return <div data-testid="panel-empty">暂无 AI 功能数据</div>;
  }
  if (state.status === 'error') {
    return <div data-testid="panel-error">加载失败：{state.message}</div>;
  }

  const { data } = state;
  return (
    <div data-testid="adoption-panel" className="adoption-panel">
      <h2>AI 采纳率面板</h2>
      <section aria-label="按功能的采纳率表格">
        <FunctionTable functions={data.functions} />
      </section>
      <section aria-label="采纳率月度趋势">
        <h3>采纳率月度趋势</h3>
        <AdoptionTrend trends={data.trends} threshold={data.threshold} />
      </section>
      <section aria-label="驳回原因分布">
        <h3>主要驳回原因</h3>
        <RejectionReasonChart functions={data.functions} />
      </section>
    </div>
  );
}

function defaultFetch(): Promise<AdoptionPanelData> {
  // Connection point: replace with the real S3-DASH-015 aggregation client.
  // Kept as a lazy import so the mock stays swappable (see README).
  return import('./mocks/aggregation').then((m) => m.getAdoptionPanelData());
}

export type { PanelStatus };
