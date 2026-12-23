import { useState } from 'react';

interface LineChartProps {
  labels: string[];
  data: number[];
}

/** 折线趋势图（与设计稿 1:1：折线 + 圆点 + 底部标签，悬停显示数值气泡） */
export default function LineChart({ labels, data }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const n = data.length;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const xs = labels.map((_, i) => 20 + (i * 216) / (n - 1));
  const ys = data.map((v) => 85 - ((v - min) / range) * 30);
  const points = xs.map((x, i) => `${x},${ys[i]}`).join(' ');

  return (
    <svg viewBox="0 0 260 120" className="w-full h-full">
      <g stroke="var(--zhfr-border)" strokeWidth="1">
        <line x1="20" y1="100" x2="240" y2="100" />
        <line x1="20" y1="70" x2="240" y2="70" strokeDasharray="3 2" />
        <line x1="20" y1="40" x2="240" y2="40" strokeDasharray="3 2" />
        <line x1="20" y1="10" x2="240" y2="10" strokeDasharray="3 2" />
      </g>

      <polyline points={points} fill="none" stroke="var(--zhfr-primary)" strokeWidth="2" />

      {data.map((v, i) => {
        const isActive = active === i;
        return (
          <g
            key={i}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <circle cx={xs[i]} cy={ys[i]} r={isActive ? 5 : 3} fill="var(--zhfr-primary)" />
            {isActive && (
              <g>
                <rect
                  x={xs[i] - 24}
                  y={ys[i] - 30}
                  width="48"
                  height="20"
                  rx="3"
                  fill="var(--zhfr-popover)"
                  stroke="var(--zhfr-border)"
                />
                <text x={xs[i]} y={ys[i] - 16} textAnchor="middle" fontSize="11" fill="var(--zhfr-foreground)">
                  {v}起
                </text>
              </g>
            )}
            <text
              x={xs[i]}
              y="115"
              textAnchor="middle"
              fontSize="10"
              fill={isActive ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)'}
            >
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
