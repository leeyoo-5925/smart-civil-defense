// 工程孪生体 · 子页面通用数据可视化图表（自绘 SVG，贴合深色科技风）
import type { ReactNode } from 'react';

/** 圆环图项 */
export interface DonutItem {
  label: string;
  value: number;
  color: string;
}

/** 圆环图：缺省中心显示总量 */
export function Donut({
  items,
  size = 132,
  thickness = 16,
  centerLabel,
  centerValue,
}: {
  items: DonutItem[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="ts-donut">
      <div className="ts-donut-svgwrap" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--zhfr-muted)" strokeWidth={thickness} />
          {items.map((it, i) => {
            const seg = (it.value / total) * C;
            const el = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={it.color}
                strokeWidth={thickness}
                strokeDasharray={`${seg} ${C - seg}`}
                strokeDashoffset={-off}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                strokeLinecap="butt"
              />
            );
            off += seg;
            return el;
          })}
        </svg>
        <div className="ts-donut-center">
          {centerValue != null ? <b>{centerValue}</b> : <b>{total}</b>}
          <span>{centerLabel ?? '总数'}</span>
        </div>
      </div>
      <div className="ts-legend">
        {items.map((it, i) => (
          <div className="ts-legend-item" key={i}>
            <span className="ts-legend-dot" style={{ background: it.color }} />
            <span className="ts-legend-label">{it.label}</span>
            <span className="ts-legend-val">{it.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 柱状图数据：每个类别可堆叠多个分段 */
export interface BarCategory {
  label: string;
  stacks: { value: number; color: string; name?: string }[];
}

/** 竖向柱状图（支持堆叠），自带图例与网格 */
export function VBar({
  categories,
  height = 150,
  max = 0,
  topLabels = true,
}: {
  categories: BarCategory[];
  height?: number;
  max?: number;
  topLabels?: boolean;
}) {
  const W = 560;
  const H = height;
  const PAD = { t: topLabels ? 22 : 14, r: 8, b: 26, l: 30 };
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const peak = max || Math.max(...categories.map((c) => c.stacks.reduce((s, x) => s + x.value, 0))) || 1;
  const yMax = Math.max(Math.ceil(peak * 1.15), 4);
  const bw = iw / categories.length;
  const barW = Math.min(bw * 0.52, 40);
  const y = (v: number) => PAD.t + ih - (v / yMax) * ih;
  const segH = (v: number) => (v / yMax) * ih;
  // 横线参考刻度
  const grid = [0.25, 0.5, 0.75, 1].map((r) => PAD.t + ih * (1 - r));
  const allStacks = categories.flatMap((c) => c.stacks);
  const stackNames = [...new Set(allStacks.map((s) => s.name).filter(Boolean) as string[])];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="ts-trend-svg">
        {grid.map((gy, i) => (
          <line key={i} x1={PAD.l} y1={gy} x2={W - PAD.r} y2={gy} stroke="var(--zhfr-border)" strokeWidth="1" strokeDasharray="4 4" />
        ))}
        {categories.map((c, ci) => {
          const cx = PAD.l + ci * bw + bw / 2;
          let cur = 0;
          const tot = c.stacks.reduce((s, x) => s + x.value, 0);
          return (
            <g key={ci}>
              {c.stacks.map((s, si) => {
                const yTop = y(cur + s.value);
                const h = segH(s.value);
                cur += s.value;
                return (
                  <rect
                    key={si}
                    x={cx - barW / 2}
                    y={yTop}
                    width={barW}
                    height={h}
                    fill={s.color}
                    opacity={0.85}
                  />
                );
              })}
              {topLabels && (
                <text x={cx} y={y(tot) - 5} textAnchor="middle" fill="#9fb3c8" fontSize="11" fontFamily="var(--zhfr-font-mono)">
                  {tot}
                </text>
              )}
              <text x={cx} y={H - 8} textAnchor="middle" fill="#9fb3c8" fontSize="10">{c.label}</text>
            </g>
          );
        })}
      </svg>
      {stackNames.length > 0 && (
        <div className="ts-legend ts-legend-wrap">
          {stackNames.map((nm, i) => {
            const rep = allStacks.find((s) => s.name === nm)!;
            return (
              <div className="ts-legend-item" key={i}>
                <span className="ts-legend-dot" style={{ background: rep.color }} />
                <span className="ts-legend-label">{nm}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** 横向条形图行 */
export interface HRow {
  label: string;
  value: number;
  color: string;
  suffix?: string;
  sub?: ReactNode;
}

/** 横向条形图（如预案步骤时长） */
export function HBars({ rows, height = 240 }: { rows: HRow[]; height?: number }) {
  const W = 560;
  const H = height;
  const PAD = { t: 10, r: 44, b: 8, l: 118 };
  const iw = W - PAD.l - PAD.r;
  const peak = Math.max(...rows.map((r) => r.value)) || 1;
  const rowH = iw > 0 ? H - PAD.t - PAD.b : 0;
  const rh = rowH / rows.length;
  const barH = Math.min(rh * 0.55, 16);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ts-trend-svg">
      {rows.map((r, i) => {
        const yc = PAD.t + i * rh + rh / 2;
        const bw = (r.value / peak) * iw;
        return (
          <g key={i}>
            <text x={PAD.l - 8} y={yc + 4} textAnchor="end" fill="#9fb3c8" fontSize="11">{r.label}</text>
            <rect x={PAD.l} y={yc - barH / 2} width={Math.max(bw, r.value > 0 ? 2 : 0)} height={barH} rx={3} fill={r.color} opacity={0.9} />
            <text x={PAD.l + Math.max(bw, 0) + 6} y={yc + 4} fill="#e6edf3" fontSize="11" fontFamily="var(--zhfr-font-mono)">
              {r.value}{r.suffix ?? ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** 生命周期时间轴：把事件按时间映射到一维横轴上 */
export function MilestoneLine({
  events,
  height = 88,
}: {
  events: { date: string; color: string; label: string }[]; // date: "YYYY-MM"
  height?: number;
}) {
  const W = 560;
  const H = height;
  const PAD = { l: 20, r: 48, t: 34, b: 26 };
  const iw = W - PAD.l - PAD.r;
  const iy = PAD.t;
  const t0 = Math.min(...events.map((e) => new Date(e.date + '-01').getTime()));
  const t1 = Math.max(...events.map((e) => new Date(e.date + '-01').getTime()));
  const span = Math.max(t1 - t0, 1);
  const x = (d: string) => PAD.l + ((new Date(d + '-01').getTime() - t0) / span) * iw;
  const yearLabels = [...new Set(events.map((e) => e.date.slice(0, 4)))];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ts-trend-svg">
      <line x1={PAD.l} y1={iy} x2={PAD.l + iw} y2={iy} stroke="var(--zhfr-border)" strokeWidth="2" />
      {yearLabels.map((y) => {
        const mid = new Date(`${y}-07-01`).getTime();
        const px = PAD.l + ((mid - t0) / span) * iw;
        return (
          <g key={y}>
            <line x1={px} y1={iy - 5} x2={px} y2={iy + 5} stroke="var(--zhfr-border)" strokeWidth="1" />
            <text x={px} y={iy + 18} textAnchor="middle" fill="#7d8ba1" fontSize="10" fontFamily="var(--zhfr-font-mono)">{y}</text>
          </g>
        );
      })}
      {events.map((e, i) => {
        const px = x(e.date);
        const up = i % 2 === 0; // 上下交错避免标签重叠
        const dy = up ? -18 : 20;
        return (
          <g key={i}>
            <line x1={px} y1={iy} x2={px} y2={iy + (up ? -8 : 8)} stroke={e.color} strokeWidth="1" opacity={0.6} />
            <circle cx={px} cy={iy} r={3.4} fill={e.color} stroke="var(--zhfr-background)" strokeWidth="1.5" />
            <text x={px} y={iy + dy} textAnchor="middle" fill="#9fb3c8" fontSize="9">{e.label}</text>
          </g>
        );
      })}
    </svg>
  );
}