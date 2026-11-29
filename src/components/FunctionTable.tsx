import { useMemo } from 'react';
import { Tag, Tooltip } from 'tdesign-react';
import type { AiFunctionRow, RejectionReason } from '../types';
import { useECharts } from '../useECharts';

export const LOW_ADOPTION_NOTICE = '采纳率连续 2 个月低于阈值，需改进或下线评估';

interface FunctionTableProps {
  functions: AiFunctionRow[];
}

/**
 * Per-function table: output count, adoption-rate bar with threshold line,
 * revision volume, main rejection reasons. Rows flagged low_adoption render
 * a warning badge and the fixed notice line (scope R2 / AC1).
 */
export function FunctionTable({ functions }: FunctionTableProps) {
  return (
    <table data-testid="function-table" className="fn-table">
      <thead>
        <tr>
          <th>功能</th>
          <th>输出数</th>
          <th>采纳率（阈值线）</th>
          <th>修改幅度</th>
          <th>主要驳回原因</th>
        </tr>
      </thead>
      <tbody>
        {functions.map((fn) => (
          <FunctionTableRow key={fn.id} fn={fn} />
        ))}
      </tbody>
    </table>
  );
}

function FunctionTableRow({ fn }: { fn: AiFunctionRow }) {
  const options = useMemo(
    () => ({
      grid: { left: 0, right: 0, top: 0, bottom: 0 },
      xAxis: { type: 'value' as const, min: 0, max: 1, show: false },
      yAxis: { type: 'category' as const, show: false, data: [''] },
      series: [
        {
          type: 'bar' as const,
          data: [fn.adoptionRate],
          barWidth: 12,
          itemStyle: { color: fn.lowAdoption ? '#e6a23c' : '#409eff' },
          markLine: {
            silent: true,
            symbol: 'none',
            label: { show: false },
            lineStyle: { color: '#f56c6c', type: 'solid' as const },
            data: [{ xAxis: fn.threshold }],
          },
        },
      ],
    }),
    [fn.adoptionRate, fn.threshold, fn.lowAdoption],
  );
  const { containerRef } = useECharts(options);

  return (
    <tr data-testid={`fn-row-${fn.id}`}>
      <td>
        <span className="fn-name">{fn.name}</span>
        {fn.lowAdoption && (
          <Tooltip content={LOW_ADOPTION_NOTICE}>
            <Tag
              data-testid={`low-adoption-badge-${fn.id}`}
              theme="warning"
              variant="light-outline"
              icon={<span aria-hidden>⚠</span>}
            >
              低采纳
            </Tag>
          </Tooltip>
        )}
        {fn.lowAdoption && <div className="low-adoption-notice">{LOW_ADOPTION_NOTICE}</div>}
      </td>
      <td data-testid={`output-${fn.id}`}>{fn.outputCount}</td>
      <td className="rate-cell">
        <div ref={containerRef} className="rate-bar" data-testid={`rate-bar-${fn.id}`} />
        <span className="rate-value">{(fn.adoptionRate * 100).toFixed(0)}%</span>
      </td>
      <td data-testid={`revision-${fn.id}`}>{fn.revisionCount}</td>
      <td data-testid={`reasons-${fn.id}`}>
        {fn.mainRejectionReasons.map((r: RejectionReason) => `${r.reason}(${r.count})`).join('、')}
      </td>
    </tr>
  );
}
