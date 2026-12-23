// 监测情况面板
import { useMemo, useState } from 'react';
import { Activity, Radio, Wifi, WifiOff } from 'lucide-react';
import {
  SENSOR_GROUPS,
  MONITOR_METRICS,
  MONITOR_POINTS,
  type MonitorMetric,
  type MonitorPoint,
} from '@/data/mock/twin-sub';

const POINT_STYLE: Record<MonitorPoint['status'], { text: string; color: string }> = {
  success: { text: '正常', color: '#10b981' },
  warning: { text: '注意', color: '#f59e0b' },
  error: { text: '异常', color: '#ef4444' },
  info: { text: '提示', color: '#00d4ff' },
};

/** 轻量 SVG 趋势折线 */
function TrendChart({ metric }: { metric: MonitorMetric }) {
  const W = 600;
  const H = 150;
  const PAD = { l: 36, r: 12, t: 14, b: 24 };
  const data = metric.data;
  const vals = data.map((d) => d.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (i / (data.length - 1)) * iw;
  const y = (v: number) => PAD.t + ih - ((v - min) / span) * ih;
  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(d.v).toFixed(1)}`).join(' ');

  const gridY = [0, 0.5, 1].map((r) => PAD.t + ih * r);
  const xTicks = [0, 6, 12, 18, 23].map((i) => data[i]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ts-trend-svg">
      {gridY.map((gy, i) => (
        <line key={i} x1={PAD.l} y1={gy} x2={W - PAD.r} y2={gy} stroke="var(--zhfr-border)" strokeWidth="1" strokeDasharray="4 3" />
      ))}
      {xTicks.map((t, i) => (
        <text key={i} x={x(data.indexOf(t))} y={H - 8} textAnchor="middle" fill="#7d8ba1" fontSize="10" fontFamily="var(--zhfr-font-mono)">{t.t}</text>
      ))}
      <text x={PAD.l - 6} y={PAD.t + 4} textAnchor="end" fill="#7d8ba1" fontSize="10">{max.toFixed(0)}</text>
      <text x={PAD.l - 6} y={PAD.t + ih / 2 + 3} textAnchor="end" fill="#7d8ba1" fontSize="10">{((min + max) / 2).toFixed(0)}</text>
      <text x={PAD.l - 6} y={H - 8} textAnchor="end" fill="#7d8ba1" fontSize="10">{min.toFixed(0)}</text>
      <path d={path} fill="none" stroke={metric.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.v)} r={i % 4 === 0 ? 2.4 : 1.6} fill={metric.color} />
      ))}
      <circle cx={x(data.length - 1)} cy={y(data[data.length - 1].v)} r={3.4} fill={metric.color} stroke="var(--zhfr-background)" strokeWidth="2" />
    </svg>
  );
}

export default function TwinMonitoring() {
  const [metricId, setMetricId] = useState('temp');
  const metric = useMemo(() => MONITOR_METRICS.find((m) => m.id === metricId) ?? MONITOR_METRICS[0], [metricId]);

  const onlineTotal = MONITOR_POINTS.filter((p) => p.status === 'success' || p.status === 'info').length;

  return (
    <div className="ts-panel">
      {/* 传感器概况 */}
      <div className="ts-grid-4">
        {SENSOR_GROUPS.map((g) => (
          <div className="ts-card" key={g.label}>
            <div className="ts-card-head">
              <span>{g.label}</span>
              {g.label === '传感器总数'
                ? <Activity className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                : <Radio className="w-4 h-4" style={{ color: g.color }} />}
            </div>
            <div className="ts-card-num" style={{ color: g.color }}>{g.total}</div>
            <div className="ts-card-foot">
              <span style={{ color: 'var(--zhfr-state-success)' }}>在线 {g.online}</span>
              <span style={{ color: 'var(--zhfr-state-warning)' }}>告警 {g.alarms}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 趋势图 */}
      <div className="ts-card ts-trend-card">
        <div className="ts-card-head">
          <span>24 小时监测趋势</span>
          <div className="ts-seg">
            {MONITOR_METRICS.map((m) => (
              <button
                key={m.id}
                className={`ts-seg-btn${metricId === m.id ? ' active' : ''}`}
                onClick={() => setMetricId(m.id)}
              >
                <span className="ts-seg-dot" style={{ background: m.color }} />
                {m.name}
              </button>
            ))}
          </div>
        </div>
        <div className="ts-trend-meta">
          <span>当前：<b style={{ color: metric.color }}>{metric.cur}</b></span>
          <span>单位：{metric.unit}</span>
          <span>正常范围：{metric.range}</span>
        </div>
        <TrendChart metric={metric} />
      </div>

      {/* 监测点列表 */}
      <div className="ts-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="ts-card-head">
          <span>监测点明细</span>
          <span className="ts-card-sub">
            <Wifi className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-state-success)' }} />
            在线 {onlineTotal}/{MONITOR_POINTS.length}
            <WifiOff className="w-3.5 h-3.5 ml-2" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            {MONITOR_POINTS.length - onlineTotal}
          </span>
        </div>
        <div className="ts-points">
          <table className="ts-table">
            <thead>
              <tr>
                <th>点位</th><th>类型</th><th>所属区域</th><th>实时值</th><th>状态</th>
              </tr>
            </thead>
            <tbody>
              {MONITOR_POINTS.map((p) => {
                const st = POINT_STYLE[p.status];
                return (
                  <tr key={p.id}>
                    <td>
                      <span className="ts-mono">{p.id}</span>
                      <span className="ts-cell-sub">{p.name}</span>
                    </td>
                    <td>{p.type}</td>
                    <td>{p.zone}</td>
                    <td className="ts-mono" style={{ color: st.color }}>{p.value}{p.unit}</td>
                    <td>
                      <span className="ts-status-pill" style={{ color: st.color, background: `${st.color}1a`, borderColor: `${st.color}44` }}>
                        {st.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}