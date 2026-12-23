import { useState } from 'react';
import type { SliceItem } from '@/data/mock/dashboard';

interface DonutChartProps {
  data: SliceItem[];
  /** 环形内中心文案 */
  centerLabel?: string;
}

/** 圆环占比图（与设计稿 1:1：环形 + 右侧图例，悬停高亮） */
export default function DonutChart({ data, centerLabel }: DonutChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const r = 50;
  const C = 2 * Math.PI * r; // ≈314
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const legendY = (180 - data.length * 24) / 2 + 8;

  let acc = 0;

  return (
    <svg viewBox="0 0 280 180" className="w-full h-full">
      <g transform="translate(100, 90)">
        {data.map((d, i) => {
          const len = (d.value / total) * C;
          const offset = -acc;
          acc += len;
          const isActive = active === i;
          return (
            <circle
              key={d.label}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={isActive ? 20 : 16}
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={offset}
              transform="rotate(-90)"
              style={{
                cursor: 'pointer',
                transition: 'stroke-width .2s ease, opacity .2s ease',
                opacity: active === null || isActive ? 1 : 0.35,
              }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            />
          );
        })}
        {centerLabel && (
          <text y="5" textAnchor="middle" fontSize="13" fill="var(--zhfr-muted-foreground)">
            {centerLabel}
          </text>
        )}
      </g>
      <g>
        {data.map((d, i) => {
          const isActive = active === i;
          return (
            <g
              key={d.label}
              transform={`translate(170, ${legendY + i * 24})`}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              <circle r="4" fill={d.color} />
              <text
                x="12"
                y="4"
                fontSize="12"
                fill={active === null || isActive ? 'var(--zhfr-foreground)' : 'var(--zhfr-muted-foreground)'}
              >
                {d.label} {d.value}%
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
