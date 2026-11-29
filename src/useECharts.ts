import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { ECharts } from 'echarts';

interface UseEChartsResult {
  containerRef: React.RefObject<HTMLDivElement>;
  chartRef: React.MutableRefObject<ECharts | null>;
}

/**
 * Mounts an ECharts instance into a div and keeps it in sync with options.
 * Re-renders whenever `options` changes (AC3: threshold stub changes flow
 * through without any code edit).
 */
export function useECharts(options: echarts.EChartsOption | null): UseEChartsResult {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ECharts | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = echarts.init(containerRef.current);
    chartRef.current = chart;
    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (chartRef.current && options) {
      chartRef.current.setOption(options, true);
    }
  }, [options]);

  return { containerRef, chartRef };
}
