import { useState } from 'react';

interface BarChartProps {
  data: { label: string; value: number }[];
  color?: string;
}

/** 竖向柱状图（与设计稿 1:1：5 组柱体 + 网格线 + 数值/标签，悬停高亮） */
export default function BarChart({ data, color = 'var(--zhfr-primary)' }: BarChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value)) || 1;
  const scale = 80 / max; // 最大值对应 80px 柱高
  const spacing = 40; // 柱体中心间距（设计稿取值）
  const W = 24;

  return (
    <svg viewBox="0 0 280 180" className="w-full h-full">
      <line x1="30" y1="150" x2="270" y2="150" stroke="var(--zhfr-border)" strokeWidth="1" />
      <line x1="30" y1="110" x2="270" y2="110" stroke="var(--zhfr-border)" strokeWidth="1" strokeDasharray="4 2" />
      <line x1="30" y1="70" x2="270" y2="70" stroke="var(--zhfr-border)" strokeWidth="1" strokeDasharray="4 2" />
      <line x1="30" y1="30" x2="270" y2="30" stroke="var(--zhfr-border)" strokeWidth="1" strokeDasharray="4 2" />

      {data.map((d, i) => {
        const h = d.value * scale;
        const cx = 54 + i * spacing;
        const x = cx - W / 2;
        const y = 150 - h;
        const isActive = active === i;
        return (
          <g
            key={d.label}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <rect
              x={x}
              y={y}
              width={W}
              height={h}
              rx="2"
              fill={color}
              opacity={active === null || isActive ? 1 : 0.35}
            />
            <text
              x={cx}
              y={y - 7}
              textAnchor="middle"
              fontSize="11"
              fill={isActive ? 'var(--zhfr-primary)' : 'var(--zhfr-foreground)'}
            >
              {d.value}
            </text>
            <text
              x={cx}
              y="168"
              textAnchor="middle"
              fontSize="11"
              fill={isActive ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)'}
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
