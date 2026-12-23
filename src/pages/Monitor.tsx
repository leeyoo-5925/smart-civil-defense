import { useEffect, useState } from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  Users,
  CloudFog,
  Sun,
  Activity,
  Bell,
  Fan,
  Droplet,
  Zap,
  Lightbulb,
  Flame,
  DoorOpen,
  BatteryCharging,
  Waves,
  X,
  Send,
  ShieldCheck,
  AlertTriangle,
  Cpu,
  MapPin,
  Clock,
  Settings2,
  RefreshCw,
  Radio,
  CircleDot,
  Gauge,
  Database,
  Grid3X3,
  FileDown,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  MONITOR_KPIS,
  MONITOR_PROFILE,
  MONITOR_MODES,
  type MonitorMode,
  PROTOCOLS,
  TREND_TEMP,
  TREND_HUMID,
  TREND_RANGES,
  type TrendRange,
  TREND_RANGE_LABEL,
  ALERT_FEED,
  DEVICES,
  MONITOR_ZONES,
  DEVICE_THRESHOLDS,
  type DeviceItem,
  type AlertItem,
} from '@/data/mock/monitor';
import { useToastStore } from '@/store/toastStore';

const KPI_ICONS = {
  thermometer: Thermometer,
  droplets: Droplets,
  wind: Wind,
  users: Users,
  'cloud-fog': CloudFog,
  sun: Sun,
};

const DEVICE_ICONS = {
  fan: Fan,
  droplet: Droplet,
  zap: Zap,
  lightbulb: Lightbulb,
  flame: Flame,
  'door-open': DoorOpen,
  'battery-charging': BatteryCharging,
  waves: Waves,
};

/** 徽章颜色 */
const LEVEL_BADGE: Record<AlertItem['level'], string> = {
  error: 'monitor-badge error',
  warning: 'monitor-badge warning',
  info: 'monitor-badge info',
};

/** 设备状态 → 色值 */
const DEV_STATUS_COLOR: Record<DeviceItem['status'], { fg: string; bg: string; dot: string }> = {
  success: { fg: 'var(--zhfr-state-success)', bg: 'rgba(16,185,129,0.12)', dot: 'var(--zhfr-state-success)' },
  warning: { fg: 'var(--zhfr-state-warning)', bg: 'rgba(245,158,11,0.12)', dot: 'var(--zhfr-state-warning)' },
  error: { fg: 'var(--zhfr-state-error)', bg: 'rgba(239,68,68,0.12)', dot: 'var(--zhfr-state-error)' },
  info: { fg: 'var(--zhfr-primary)', bg: 'rgba(0,212,255,0.12)', dot: 'var(--zhfr-primary)' },
};

const DEV_STATUS_TEXT: Record<DeviceItem['status'], string> = {
  success: '在线',
  warning: '告警',
  error: '离线',
  info: '提示',
};

/** 生成确定性设备近 30 帧趋势（按 id 加盐，离线设备平直） */
function buildDeviceTrend(id: string, offline = false): number[] {
  const salt = id.charCodeAt(id.length - 1);
  if (offline) return Array.from({ length: 30 }, () => 0);
  return Array.from({ length: 30 }, (_, i) => {
    const base = 50;
    const wave = Math.sin((i + salt) * 0.5) * 18 + Math.sin((i + salt) * 0.16) * 9;
    const drift = i > 24 ? (i - 24) * (salt % 5) : 0;
    return Math.min(100, Math.max(8, base + wave + drift));
  });
}

/** 生成温湿度 SVG 折线 */
function buildTrendPath(values: number[], yMin: number, yMax: number, xStart: number, xEnd: number): string {
  const count = values.length;
  const stepX = (xEnd - xStart) / (count - 1);
  return values
    .map((v, i) => {
      const x = xStart + i * stepX;
      const yNorm = (v - yMin) / (yMax - yMin);
      // 上下留白各 10%
      const y = 20 + (1 - yNorm) * 220;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function buildAreaPath(values: number[], yMin: number, yMax: number, xStart: number, xEnd: number): string {
  const line = buildTrendPath(values, yMin, yMax, xStart, xEnd);
  const count = values.length;
  const stepX = (xEnd - xStart) / (count - 1);
  const lastX = xStart + (count - 1) * stepX;
  return `${line} L ${lastX.toFixed(1)} 240 L ${xStart} 240 Z`;
}

export default function Monitor() {
  const [alerts, setAlerts] = useState<AlertItem[]>(ALERT_FEED);
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<DeviceItem | null>(null);
  // 分区筛选（null=全部）
  const [zoneFilter, setZoneFilter] = useState<string | null>(null);
  // 平战双模监测（FR-A-04）
  const [mode, setMode] = useState<MonitorMode>('平时运维');
  // 趋势时间范围（1h/24h/7d）
  const [range, setRange] = useState<TrendRange>('24h');
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();

  // 模拟实时新预警
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      const p = (n: number) => String(n).padStart(2, '0');
      const time = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
      const pool = [
        { level: 'warning' as const, levelText: '预警', text: '隧道口节点07 湿度持续偏高' },
        { level: 'error' as const, levelText: '告警', text: '地下储藏库A区 CO₂ 浓度超限' },
        { level: 'info' as const, levelText: '提示', text: '柴油发电机 定期巡检提醒' },
        { level: 'warning' as const, levelText: '预警', text: '照明回路 电流波动' },
      ];
      const src = pool[Math.floor(Math.random() * pool.length)];
      setAlerts((prev) => [{ id: Date.now(), time, ...src }, ...prev].slice(0, 8));
      push(`新${src.levelText}：${src.text}`, src.level === 'error' ? 'error' : src.level === 'warning' ? 'warn' : 'info');
    }, 7000);
    return () => window.clearInterval(timer);
  }, [push]);

  // 温度：10-32；湿度：30-80
  const tempPath = buildTrendPath(TREND_TEMP, 10, 32, 48, 620);
  const tempArea = buildAreaPath(TREND_TEMP, 10, 32, 48, 620);
  const humidPath = buildTrendPath(TREND_HUMID, 30, 80, 48, 620);

  // 生成数据点坐标
  const tempPoints = TREND_TEMP.map((v, i) => {
    const yNorm = (v - 10) / (32 - 10);
    const x = 48 + (i * (620 - 48)) / (TREND_TEMP.length - 1);
    const y = 20 + (1 - yNorm) * 220;
    return { x, y };
  });

  const pendingCount = alerts.filter((a) => a.level === 'error').length + alerts.filter((a) => a.level === 'warning').length;

  return (
    <div className="monitor-shell">
      {/* ① 监测头栏：工程名 + 平战双模切换（P-06 / FR-A-04） */}
      <section
        style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 12, padding: '4px 2px 10px', borderBottom: '1px solid var(--zhfr-border)', flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--zhfr-primary)',
            }}
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--zhfr-foreground)', fontWeight: 600, fontSize: 14 }}>{MONITOR_PROFILE.name}</span>
              <span
                className="px-2 py-0.5 rounded text-[11px] inline-flex items-center gap-1.5"
                style={{
                  background: mode === '战时防护' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                  color: mode === '战时防护' ? '#f87171' : 'var(--zhfr-state-success)',
                  border: `1px solid ${mode === '战时防护' ? 'rgba(239,68,68,0.35)' : 'rgba(16,185,129,0.35)'}`,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: mode === '战时防护' ? '#f87171' : 'var(--zhfr-state-success)', boxShadow: `0 0 6px ${mode === '战时防护' ? 'rgba(239,68,68,0.6)' : 'rgba(16,185,129,0.6)'}` }}
                />
                {mode}
              </span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--zhfr-muted-foreground)', marginTop: 2 }}>
              {MONITOR_PROFILE.code} · {MONITOR_PROFILE.address}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--zhfr-muted-foreground)' }}>监测模式</span>
          <div style={{ display: 'flex', background: 'var(--zhfr-card)', border: '1px solid var(--zhfr-border)', borderRadius: 8, padding: 3 }}>
            {MONITOR_MODES.map((m) => {
              const active = m === mode;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    if (active) return;
                    setMode(m);
                    push(`监测基线已切换为「${m}」，阈值与颜色口径已同步调整`, 'info');
                  }}
                  style={{
                    padding: '4px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap',
                    fontWeight: active ? 600 : 400,
                    color: active ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)',
                    background: active ? 'rgba(0,212,255,0.1)' : 'transparent',
                    border: active ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
                  }}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 战时态横幅 */}
      {mode === '战时防护' && (
        <div
          style={{
            flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderRadius: 8,
            background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.35)', color: 'var(--zhfr-primary)', fontSize: 12,
          }}
        >
          <Activity className="w-4 h-4" />
          当前处于「战时防护」监测态：监测基线已切换为防护效能，指标阈值与状态口径联动调整中。
        </div>
      )}

      {/* 顶部 KPI 行 */}
      <section className="monitor-kpi-row">
        {MONITOR_KPIS.map((k) => {
          const Icon = KPI_ICONS[k.icon];
          return (
            <article key={k.key} className={`monitor-kpi${k.status === 'warning' ? ' warning' : ''}`}>
              <div className="monitor-kpi-head">
                <span className="left">
                  <Icon className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                  <span>{k.label}</span>
                </span>
                <span className={`monitor-badge ${k.status}`}>{k.statusText}</span>
              </div>
              <div className="monitor-kpi-value">
                <span className="num">{k.value}</span>
                <span className="unit">{k.unit}</span>
              </div>
            </article>
          );
        })}
      </section>

      {/* ② 接入通道状态条（P-06：3 协议通道 + 数据速率，FR-A-01） */}
      <section style={{ flexShrink: 0, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {PROTOCOLS.map((p) => (
          <div
            key={p.key}
            style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
              background: 'var(--zhfr-card)', border: '1px solid var(--zhfr-border)', borderRadius: 'var(--zhfr-radius-medium)',
            }}
          >
            <span
              style={{
                width: 9, height: 9, borderRadius: '50%', flexShrink: 0,
                background: p.online ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)',
                boxShadow: `0 0 0 4px ${p.online ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'}`,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--zhfr-foreground)' }}>
                {p.name}
                <span style={{ marginLeft: 6, fontWeight: 400, color: 'var(--zhfr-primary)', fontFamily: 'var(--zhfr-font-mono)', fontSize: 11 }}>{p.rate}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--zhfr-muted-foreground)', marginTop: 2 }}>
                {p.points} · {p.online ? '通道正常' : '通道中断 · 待重连'}
              </div>
            </div>
            <Cpu className="w-4 h-4" style={{ color: p.online ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)' }} />
          </div>
        ))}
      </section>

      {/* 中部：趋势图 + 报警列表 */}
      <section className="monitor-row">
        <article className="monitor-panel">
          <div className="monitor-panel-head">
            <h2 className="monitor-panel-title">
              <span className="bar" />
              <Activity className="w-4 h-4" />
              环境参数趋势
            </h2>
            <div className="monitor-legend">
              <span className="item">
                <span className="line" style={{ background: 'var(--zhfr-muted-foreground)' }} /> 温度
              </span>
              <span className="item">
                <span className="line" style={{ background: 'var(--zhfr-primary)' }} /> 湿度
              </span>
            </div>
          </div>
          {/* 趋势时间范围切换（P-06：1h/24h/7d，FR-A-03） */}
          <div style={{ display: 'flex', gap: 0, flexShrink: 0, marginTop: 2 }}>
            {TREND_RANGES.map((r) => {
              const active = r === range;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    if (active) return;
                    setRange(r);
                    push(`趋势视图已切换至 ${r}`, 'info');
                  }}
                  style={{
                    padding: '3px 12px', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'var(--zhfr-font-mono)',
                    color: active ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)',
                    background: active ? 'rgba(0,212,255,0.1)' : 'transparent',
                    border: active ? '1px solid rgba(0,212,255,0.3)' : '1px solid var(--zhfr-border)',
                    borderLeft: 'none',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {r}
                </button>
              );
            })}
          </div>
          <div className="chart-stage">
            <svg viewBox="0 0 640 260" preserveAspectRatio="none" aria-label="温湿度趋势">
              <g className="chart-grid">
                <line x1="48" y1="20" x2="620" y2="20" />
                <line x1="48" y1="70" x2="620" y2="70" />
                <line x1="48" y1="120" x2="620" y2="120" />
                <line x1="48" y1="170" x2="620" y2="170" />
                <line x1="48" y1="220" x2="620" y2="220" />
              </g>
              {/* 温度虚线 + 填充区域 */}
              <path d={tempArea} fill="var(--zhfr-primary)" fillOpacity="0.08" />
              <path d={tempPath} fill="none" stroke="var(--zhfr-muted-foreground)" strokeWidth="2" strokeDasharray="4 3" />
              {/* 湿度实线 */}
              <path d={humidPath} fill="none" stroke="var(--zhfr-primary)" strokeWidth="2" />
              {/* 湿度数据点 */}
              {tempPoints.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="3" fill="var(--zhfr-primary)" />
              ))}
              {/* 坐标轴 */}
              <line x1="48" y1="20" x2="48" y2="220" stroke="var(--zhfr-border)" />
              <line x1="48" y1="220" x2="620" y2="220" stroke="var(--zhfr-border)" />
              {/* Y 轴刻度（温度） */}
              {[30, 25, 20, 15, 10].map((v, i) => (
                <text key={i} x="40" y={25 + i * 50} textAnchor="end" fill="var(--zhfr-muted-foreground)" fontSize="10">
                  {v}
                </text>
              ))}
              {/* X 轴刻度 */}
              {TREND_RANGE_LABEL[range].map((label, i) => {
                const labels = TREND_RANGE_LABEL[range];
                const x = 48 + (i * (620 - 48)) / (labels.length - 1);
                const suffix = range === '24h' ? ':00' : '';
                return (
                  <text key={`${range}-${i}`} x={x} y="240" textAnchor="middle" fill="var(--zhfr-muted-foreground)" fontSize="10">
                    {label}{suffix}
                  </text>
                );
              })}
            </svg>
          </div>
        </article>

        <article className="monitor-panel">
          <div className="monitor-panel-head">
            <h2 className="monitor-panel-title">
              <span className="bar" />
              <Bell className="w-4 h-4" />
              实时报警
            </h2>
            <span className="monitor-badge error">{pendingCount} 条待处理</span>
          </div>
          <div className="alert-list">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="item"
                onClick={() => setSelectedAlert(a)}
              >
                <div className="top">
                  <span>{a.time}</span>
                  <span className={LEVEL_BADGE[a.level]}>{a.levelText}</span>
                </div>
                <p className="text">{a.text}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* ⑥ 系统分区状态条（点位在线 / 告警概览，可点击联动筛选） */}
      <section
        style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
          padding: '10px 12px', background: 'var(--zhfr-card)', border: '1px solid var(--zhfr-border)',
          borderRadius: 'var(--zhfr-radius-medium)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 4 }}>
          <Grid3X3 className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--zhfr-foreground)' }}>系统分区</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setZoneFilter(null);
            push('已显示全部分区设备', 'info');
          }}
          style={{
            padding: '4px 12px', borderRadius: 999, fontSize: 12, cursor: 'pointer',
            border: zoneFilter === null ? '1px solid rgba(0,212,255,0.4)' : '1px solid var(--zhfr-border)',
            background: zoneFilter === null ? 'rgba(0,212,255,0.12)' : 'transparent',
            color: zoneFilter === null ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)',
            fontWeight: zoneFilter === null ? 600 : 400, whiteSpace: 'nowrap',
          }}
        >
          全部
        </button>
        {MONITOR_ZONES.map((z) => {
          const active = zoneFilter === z.name;
          const rate = Math.round((z.online / z.points) * 100);
          return (
            <button
              key={z.key}
              type="button"
              onClick={() => {
                setZoneFilter(active ? null : z.name);
                push(active ? '已显示全部分区设备' : `已筛选分区「${z.name}」，共 ${z.points} 个点位`, 'info');
              }}
              title={`${z.name} · 在线 ${z.online}/${z.points}`}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '5px 11px', borderRadius: 999,
                cursor: 'pointer', whiteSpace: 'nowrap',
                border: active ? '1px solid rgba(0,212,255,0.4)' : '1px solid var(--zhfr-border)',
                background: active ? 'rgba(0,212,255,0.1)' : 'var(--zhfr-input)',
              }}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: z.alerts > 0 ? 'var(--zhfr-state-warning)' : 'var(--zhfr-state-success)', boxShadow: z.alerts > 0 ? '0 0 6px rgba(245,158,11,0.6)' : '0 0 6px rgba(16,185,129,0.5)' }} />
              <span style={{ fontSize: 12, fontWeight: active ? 600 : 500, color: active ? 'var(--zhfr-primary)' : 'var(--zhfr-foreground)' }}>{z.name}</span>
              <span style={{ fontSize: 11, color: 'var(--zhfr-muted-foreground)', fontFamily: 'var(--zhfr-font-mono)' }}>
                {z.online}/{z.points}
              </span>
              <span style={{ fontSize: 11, color: z.alerts > 0 ? 'var(--zhfr-state-warning)' : 'var(--zhfr-state-success)', fontFamily: 'var(--zhfr-font-mono)' }}>
                {rate}%
              </span>
            </button>
          );
        })}
      </section>

      {/* ⑦ 底部：设备状态网格（点击弹出设备详情） */}
      <section className="monitor-devices">
        {DEVICES.filter((d) => !zoneFilter || d.zone === zoneFilter).map((d) => {
          const Icon = DEVICE_ICONS[d.icon];
          const c = DEV_STATUS_COLOR[d.status];
          return (
            <article
              key={d.id}
              className="device-card"
              style={{ ['--border-color' as string]: d.borderColor, cursor: 'pointer' }}
              onClick={() => setSelectedDevice(d)}
              title="点击查看设备详情"
            >
              <div className="head">
                <div className="title">
                  <Icon className="icon" />
                  <span>{d.name}</span>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[10.5px] font-medium" style={{ color: c.fg, background: c.bg }}>
                  {DEV_STATUS_TEXT[d.status]}
                </span>
              </div>
              <div className="sub">{d.subtitle}</div>
              <div className="sub" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                <span style={{ color: 'var(--zhfr-muted-foreground)' }}>{d.zone}</span>
                <span style={{ color: 'var(--zhfr-primary)', fontFamily: 'var(--zhfr-font-mono)' }}>{d.value} {d.unit}</span>
              </div>
            </article>
          );
        })}
        {zoneFilter && (
          <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--zhfr-muted-foreground)', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 2px' }}>
            <CircleDot className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-primary)' }} />
            正在查看「{zoneFilter}」分区的设备（{DEVICES.filter((d) => d.zone === zoneFilter).length} 台）
          </div>
        )}
      </section>

      {/* 告警详情弹窗 */}
      {selectedAlert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSelectedAlert(null)}
        >
          <div
            className="rounded-xl border shadow-2xl"
            style={{
              width: 560,
              maxWidth: '90vw',
              borderColor: 'var(--zhfr-border)',
              background: 'var(--zhfr-card)',
              animation: 'page-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border" style={{ borderColor: 'var(--zhfr-border)' }}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" style={{ color: selectedAlert.level === 'error' ? 'var(--zhfr-state-error)' : selectedAlert.level === 'warning' ? 'var(--zhfr-state-warning)' : 'var(--zhfr-primary)' }} />
                <span className="text-base font-semibold">告警详情</span>
                <span className={LEVEL_BADGE[selectedAlert.level]}>{selectedAlert.levelText}</span>
              </div>
              <button onClick={() => setSelectedAlert(null)} style={{ color: 'var(--zhfr-muted-foreground)' }} className="hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 内容 */}
            <div className="p-5 flex flex-col gap-4">
              {/* 告警信息 */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                  <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>触发时间</span>
                  <span className="text-sm font-mono">{selectedAlert.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                  <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>位置</span>
                  <span className="text-sm">{selectedAlert.text}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                  <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>关联设备</span>
                  <span className="text-sm font-mono">DEV-{String(selectedAlert.id).padStart(4, '0')}</span>
                </div>
              </div>

              {/* 参数曲线 */}
              <div className="rounded-lg border p-3" style={{ borderColor: 'var(--zhfr-border)', background: 'var(--zhfr-input)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--zhfr-muted-foreground)' }}>参数趋势</span>
                  <span className="text-xs font-mono" style={{ color: 'var(--zhfr-primary)' }}>
                    当前值: {(50 + Math.random() * 30).toFixed(1)}ppm / 阈值: 50ppm
                  </span>
                </div>
                <svg viewBox="0 0 480 100" preserveAspectRatio="none" style={{ width: '100%', height: 80 }}>
                  {/* 阈值线 */}
                  <line x1="0" y1="35" x2="480" y2="35" stroke="var(--zhfr-state-error)" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
                  {/* 曲线 */}
                  <polyline
                    fill="none"
                    stroke={selectedAlert.level === 'error' ? 'var(--zhfr-state-error)' : 'var(--zhfr-primary)'}
                    strokeWidth="2"
                    points={Array.from({ length: 24 }, (_, i) => {
                      const v = 20 + Math.sin(i * 0.5) * 15 + (i > 18 ? (i - 18) * 8 : 0);
                      return `${i * 20},${Math.min(95, 90 - v * 0.8)}`;
                    }).join(' ')}
                  />
                  {/* 触发点 */}
                  <circle cx="440" cy="45" r="4" fill="var(--zhfr-card)" stroke="var(--zhfr-state-error)" strokeWidth="2" />
                </svg>
              </div>

              {/* AI 分析 */}
              <div className="rounded-lg border p-3" style={{ borderColor: 'var(--zhfr-primary)', background: 'rgba(0,212,255,0.05)' }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-primary)' }} />
                  <span className="text-xs font-semibold" style={{ color: 'var(--zhfr-primary)' }}>AI 风险分析</span>
                </div>
                <p className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>
                  {selectedAlert.level === 'error'
                    ? '参数持续超限，判定为真实告警，置信度 92%。建议立即派发处置工单。'
                    : selectedAlert.level === 'warning'
                    ? '参数接近阈值，存在风险趋势，置信度 78%。建议关注并安排巡检。'
                    : '常规提示信息，无需紧急处置。置信度 65%。'}
                </p>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--zhfr-border)' }}>
              <button
                className="wo-action"
                style={{ width: 'auto', height: 36, padding: '0 16px' }}
                onClick={() => {
                  push('已标记为误报', 'info');
                  setSelectedAlert(null);
                }}
              >
                <ShieldCheck className="w-4 h-4" /> 标记误报
              </button>
              <button
                className="wo-action"
                style={{ width: 'auto', height: 36, padding: '0 16px' }}
                onClick={() => {
                  push('已升级告警', 'warn');
                  setSelectedAlert(null);
                }}
              >
                <AlertTriangle className="w-4 h-4" /> 升级告警
              </button>
              <button
                className="wo-action primary"
                style={{ width: 'auto', height: 36, padding: '0 16px' }}
                onClick={() => {
                  setSelectedAlert(null);
                  navigate('/workorder');
                }}
              >
                <Send className="w-4 h-4" /> 派发工单
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 设备详情抽屉 */}
      {selectedDevice && (() => {
        const Icon = DEVICE_ICONS[selectedDevice.icon];
        const c = DEV_STATUS_COLOR[selectedDevice.status];
        const th = DEVICE_THRESHOLDS[selectedDevice.id];
        const offline = selectedDevice.status === 'error';
        const trend = buildDeviceTrend(selectedDevice.id, offline);
        // 趋势归一化到绘图区（离线展示空态轨道）
        const poly = offline
          ? ''
          : trend.map((v, i) => {
              const x = (i / (trend.length - 1)) * 380 + 20;
              const y = 16 + (1 - (v - 8) / (96 - 8)) * 120;
              return `${i === 0 ? '' : ' '}${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');
        return (
          <>
            <div
              className="fixed inset-0 z-50"
              style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}
              onClick={() => setSelectedDevice(null)}
            />
            <aside
              className="fixed right-0 top-0 bottom-0 z-50 flex flex-col"
              style={{
                width: 460, maxWidth: '92vw',
                background: 'var(--zhfr-card)', borderLeft: '1px solid var(--zhfr-border)',
                boxShadow: '-24px 0 60px rgba(0,0,0,0.5)',
                animation: 'page-enter 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* 头部 */}
              <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--zhfr-border)' }}>
                <div className="flex items-center justify-center rounded-lg" style={{ width: 40, height: 40, background: c.bg, color: c.fg }}>
                  <Icon className="w-5 h-5" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--zhfr-foreground)' }}>{selectedDevice.name}</span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ color: c.fg, background: c.bg }}>{DEV_STATUS_TEXT[selectedDevice.status]}</span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--zhfr-muted-foreground)', marginTop: 2 }}>
                    ID：{selectedDevice.id.toUpperCase()} · {selectedDevice.protocol} 通道
                  </div>
                </div>
                <button onClick={() => setSelectedDevice(null)} style={{ color: 'var(--zhfr-muted-foreground)' }} className="hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* 实时读数 */}
                <div
                  style={{
                    display: 'flex', alignItems: 'flex-end', gap: 10, padding: '16px 18px', borderTop: `1px solid ${c.fg}40`,
                    background: `linear-gradient(135deg, ${c.bg}, rgba(10,20,32,0.4))`, borderRadius: 12,
                  }}
                >
                  <span style={{ fontSize: 40, fontWeight: 700, fontFamily: 'var(--zhfr-font-mono)', color: 'var(--zhfr-foreground)', lineHeight: 1 }}>
                    {offline ? '—' : selectedDevice.value}
                  </span>
                  <span style={{ fontSize: 15, color: c.fg, fontFamily: 'var(--zhfr-font-mono)', marginBottom: 4 }}>{selectedDevice.unit}</span>
                  <div style={{ flex: 1 }} />
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: 'var(--zhfr-muted-foreground)' }}>更新时间</div>
                    <div style={{ fontSize: 13, color: 'var(--zhfr-foreground)', fontFamily: 'var(--zhfr-font-mono)' }}>{offline ? '—' : selectedDevice.updated}</div>
                  </div>
                </div>

                {/* 基础信息 */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { label: '所属分区', value: selectedDevice.zone, Icon: Grid3X3 },
                    { label: '协议通道', value: selectedDevice.protocol, Icon: Database },
                    { label: '运行情况', value: selectedDevice.subtitle, Icon: Activity },
                    { label: '设备编号', value: selectedDevice.id.toUpperCase(), Icon: Radio },
                  ].map((f) => (
                    <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '10px 12px', background: 'var(--zhfr-input)', border: '1px solid var(--zhfr-border)', borderRadius: 10 }}>
                      <f.Icon className="w-4 h-4" style={{ color: 'var(--zhfr-primary)', flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 10.5, color: 'var(--zhfr-muted-foreground)' }}>{f.label}</div>
                        <div style={{ fontSize: 12.5, color: 'var(--zhfr-foreground)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 平战双模阈值对照（FR-A-04） */}
                <div style={{ border: '1px solid var(--zhfr-border)', borderRadius: 10, overflow: 'hidden' }}>
                  <div className="flex items-center gap-2 px-3 py-2" style={{ background: 'var(--zhfr-input)' }}>
                    <Gauge className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--zhfr-foreground)' }}>监测阈值（{th.key} · {th.unit}）</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    {([
                      { mode: '平时运维', range: th.peace, active: mode === '平时运维' },
                      { mode: '战时防护', range: th.war, active: mode === '战时防护' },
                    ]).map((r) => (
                      <div key={r.mode} style={{ padding: '10px 12px', borderRight: '1px solid var(--zhfr-border)', borderTop: '1px solid var(--zhfr-border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: r.active ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)', boxShadow: r.active ? '0 0 6px rgba(0,212,255,0.6)' : 'none' }} />
                          <span style={{ fontSize: 12, color: r.active ? 'var(--zhfr-primary)' : 'var(--zhfr-muted-foreground)', fontWeight: r.active ? 600 : 400 }}>{r.mode}</span>
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--zhfr-foreground)', fontFamily: 'var(--zhfr-font-mono)', marginTop: 5 }}>{r.range}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 近 30 帧趋势 */}
                <div style={{ border: '1px solid var(--zhfr-border)', borderRadius: 10, overflow: 'hidden' }}>
                  <div className="flex items-center justify-between px-3 py-2" style={{ background: 'var(--zhfr-input)' }}>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--zhfr-foreground)' }}>实时采样趋势</span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--zhfr-muted-foreground)', fontFamily: 'var(--zhfr-font-mono)' }}>近 30 帧</span>
                  </div>
                  <div style={{ padding: '10px 8px' }}>
                    {offline ? (
                      <div style={{ height: 132, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--zhfr-muted-foreground)', fontSize: 12, border: '1px dashed var(--zhfr-border)', borderRadius: 8 }}>
                        <AlertTriangle className="w-4 h-4" style={{ color: 'var(--zhfr-state-error)' }} />
                        设备离线，暂无采样数据
                      </div>
                    ) : (
                      <svg viewBox="0 0 420 144" preserveAspectRatio="none" style={{ width: '100%', height: 132 }}>
                        <g stroke="var(--zhfr-border)" strokeWidth="1">
                          {[0, 30, 60, 90, 120].map((y) => <line key={y} x1="10" y1={y} x2="410" y2={y} />)}
                        </g>
                        <polyline
                          fill="none"
                          stroke={c.fg}
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                          opacity={0.35}
                          points={`10,136 ${poly?.split(' ').slice(1).join(' ')}`.trim()}
                        />
                        <polyline
                          fill="none"
                          stroke={c.fg}
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                          points={poly || ''}
                        />
                        <circle cx={400} cy={parseFloat((poly || '400,16').split(' ').pop()?.split(',')[1] || '16')} r="3.5" fill={c.fg} />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              {/* 操作区 */}
              <div className="flex items-center gap-2 px-4 py-3 border-t" style={{ borderColor: 'var(--zhfr-border)', background: 'var(--zhfr-input)' }}>
                <button className="wo-action" style={{ width: 'auto', height: 36, padding: '0 14px' }} onClick={() => { push(`「${selectedDevice.name}」远程自检指令已下发`, 'info'); }}>
                  <RefreshCw className="w-4 h-4" /> 远程自检
                </button>
                <button className="wo-action" style={{ width: 'auto', height: 36, padding: '0 14px' }} onClick={() => push(`已导出「${selectedDevice.name}」采样数据`, 'info')}>
                  <FileDown className="w-4 h-4" /> 导出
                </button>
                <div style={{ flex: 1 }} />
                <button className="wo-action primary" style={{ width: 'auto', height: 36, padding: '0 14px' }} onClick={() => navigate('/workorder')}>
                  <Send className="w-4 h-4" /> 派发工单
                </button>
                <button className="wo-action primary" style={{ width: 'auto', height: 36, padding: '0 14px' }} onClick={() => { push('阈值已保存', 'success'); setSelectedDevice(null); }}>
                  <Settings2 className="w-4 h-4" /> 保存阈值
                </button>
              </div>
            </aside>
          </>
        );
      })()}
    </div>
  );
}
