import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radio, AlertCircle, ShieldCheck, Users, Server, Crosshair } from 'lucide-react';
import KpiCard from '@/components/ui/KpiCard';
import Panel from '@/components/ui/Panel';
import { ProgressBar, Ring } from '@/components/ui/Progress';
import DonutChart from '@/components/ui/charts/DonutChart';
import BarChart from '@/components/ui/charts/BarChart';
import LineChart from '@/components/ui/charts/LineChart';
import { STATUS_TEXT } from '@/components/ui/MapView';
import Map3DView from '@/components/ui/Map3DView';
import VideoMonitor from '@/components/ui/VideoMonitor';
import { useToastStore } from '@/store/toastStore';
import {
  KPIS,
  ENGINEERING_TYPES,
  PROTECTION_LEVELS,
  DISTRICT_COUNTS,
  INITIAL_ALERTS,
  ALERT_POOL,
  RANK_TOP5,
  TREND30,
  WORK_ORDER,
  SYSTEM_STATUS,
  DRILL_COVERAGE,
  TICKER_ITEMS,
  MAP_POINTS,
  type AlertItem,
} from '@/data/mock/dashboard';

const TICKER_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  radio: Radio,
  'alert-circle': AlertCircle,
  'shield-check': ShieldCheck,
  users: Users,
  server: Server,
};

function fmtTime(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const LEVEL_STYLE: Record<AlertItem['level'], { bg: string; color: string; border: string }> = {
  high: { bg: 'rgba(239,68,68,0.15)', color: 'var(--zhfr-state-error)', border: 'rgba(239,68,68,0.3)' },
  warning: { bg: 'rgba(239,68,68,0.12)', color: 'var(--zhfr-state-error)', border: 'rgba(239,68,68,0.25)' },
  normal: { bg: 'rgba(245,158,11,0.15)', color: 'var(--zhfr-state-warning)', border: 'rgba(245,158,11,0.3)' },
  info: { bg: 'rgba(130,154,177,0.15)', color: 'var(--zhfr-muted-foreground)', border: 'rgba(130,154,177,0.3)' },
};

function StatusBadge({ ok }: { ok: boolean }) {
  const color = ok ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-warning)';
  const bg = ok ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)';
  const border = ok ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)';
  return (
    <span className="px-2 py-0.5 rounded text-xs" style={{ background: bg, color, border: `1px solid ${border}` }}>
      {ok ? '正常' : '繁忙'}
    </span>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const push = useToastStore((s) => s.push);

  // 实时预警模拟
  useEffect(() => {
    let idx = 0;
    const timer = window.setInterval(() => {
      const src = ALERT_POOL[idx % ALERT_POOL.length];
      idx += 1;
      // 从区县名映射到该区县下的一个工程key
      const candidates = MAP_POINTS.filter((p) => src.district.includes(p.district) || p.district.includes(src.district));
      const mapKey = candidates.length > 0
        ? candidates[idx % candidates.length].key
        : MAP_POINTS[idx % MAP_POINTS.length].key;
      setAlerts((prev) => [{ ...src, id: Date.now() + idx, time: fmtTime(new Date()), mapKey }, ...prev].slice(0, 8));
      push(`新预警：${src.district} ${src.type}`, 'warn');
    }, 6000);
    return () => window.clearInterval(timer);
  }, [push]);

  const handleSelectMap = (key: string | null) => {
    setSelectedKey(key);
    if (key) {
      const p = MAP_POINTS.find((x) => x.key === key);
      if (p) push(`已定位：${p.name} · ${p.district} · ${p.statusText}`, 'info');
      navigate('/twin');
    }
  };

  const handleSelectAlert = (a: AlertItem) => {
    setSelectedKey(a.mapKey);
    push(`查看预警：${a.district} ${a.type}`, 'info');
    navigate('/workorder');
  };

  return (
    <>
      {/* 主体区：地图做整屏背景 */}
      <main className="dashboard-main">
        {/* 三维白模底图 + 暗化遮罩（遮罩位于容器内，使控件/点位浮于遮罩之上） */}
        <div className="map-bg">
          <Map3DView selectedKey={selectedKey} onSelect={handleSelectMap} />
          <div className="map-vignette" />
        </div>

        {/* KPI 居中悬浮 */}
        <div className="kpi-floating">
          {KPIS.map((k) => {
            const route =
              k.label === '设备在线率'
                ? '/twin'
                : '/workorder';
            return (
              <KpiCard
                key={k.label}
                kpi={k}
                onClick={() => {
                  push(`查看：${k.label}`, 'info');
                  navigate(route);
                }}
              />
            );
          })}
        </div>

        {/* 左侧栏 */}
        <aside className="dashboard-col left">
          <Panel title="工程类型分布 ▸" onClick={() => navigate('/supervision')}>
            <DonutChart data={ENGINEERING_TYPES} />
          </Panel>

          <Panel title="防护等级统计 ▸" onClick={() => navigate('/supervision')}>
            <DonutChart data={PROTECTION_LEVELS} />
          </Panel>

          <Panel title="各区工程数量 ▸" onClick={() => navigate('/supervision')}>
            <BarChart data={DISTRICT_COUNTS} />
          </Panel>

          <Panel title="演练覆盖率 ▸" bodyClassName="flex flex-col justify-center" onClick={() => navigate('/simulation')}>
            <div className="text-3xl font-bold mb-2" style={{ color: 'var(--zhfr-primary)' }}>
              {DRILL_COVERAGE}%
            </div>
            <ProgressBar value={DRILL_COVERAGE} />
            <div className="flex justify-between text-xs mt-2" style={{ color: 'var(--zhfr-muted-foreground)' }}>
              <span>近70日</span>
              <span>目标: 100%</span>
            </div>
          </Panel>

          <Panel title="健康排名TOP5 ▸" onClick={() => navigate('/supervision')}>
            {RANK_TOP5.map((r, i) => (
              <div className="rank-item" key={r.name}>
                <span>{i + 1}. {r.name}</span>
                <span className="font-bold" style={{ color: 'var(--zhfr-primary)' }}>{r.score}分</span>
              </div>
            ))}
          </Panel>
        </aside>

        {/* 右侧栏 */}
        <aside className="dashboard-col right">
          {/* 预警统计 */}
          <Panel title="预警统计 ▸" onClick={() => navigate('/workorder')}>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: '今日新增', value: 12, color: 'var(--zhfr-state-error)', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)' },
                { label: '待处置', value: 4, color: 'var(--zhfr-state-warning)', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' },
                { label: '已闭环', value: 8, color: 'var(--zhfr-state-success)', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.25)' },
              ].map((b) => (
                <div key={b.label} className="rounded-md p-3" style={{ background: b.bg, border: `1px solid ${b.border}` }}>
                  <div className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>{b.label}</div>
                  <div className="text-2xl font-bold" style={{ color: b.color }}>{b.value}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs mt-2" style={{ color: 'var(--zhfr-muted-foreground)' }}>
              <span>其他撤消: 2</span>
              <span>在办: 6</span>
              <span>已办结: 8</span>
            </div>
          </Panel>

          {/* 实时预警列表 */}
          <Panel title="实时预警列表 ▸" bodyClassName="overflow-y-auto no-scrollbar" onClick={() => navigate('/monitor')}>
            {alerts.map((a) => (
              <div
                key={a.id}
                className={`warning-item${selectedKey === a.mapKey ? ' active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectAlert(a);
                }}
              >
                <div>
                  {a.levelText && (
                    <span
                      className="px-2 py-0.5 rounded text-xs"
                      style={{
                        background: LEVEL_STYLE[a.level].bg,
                        color: LEVEL_STYLE[a.level].color,
                        border: `1px solid ${LEVEL_STYLE[a.level].border}`,
                      }}
                    >
                      {a.levelText}
                    </span>
                  )}
                  <span className="ml-2 text-sm">{a.time}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm">{a.district}</div>
                  <div className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>{a.type}</div>
                </div>
              </div>
            ))}
          </Panel>

          {/* 工单处置率 */}
          <Panel title="工单处置率 ▸" onClick={() => navigate('/inspection')}>
            {WORK_ORDER.map((w) => (
              <div key={w.label} className="mb-3 last:mb-0">
                <div className="flex justify-between text-sm mb-1">
                  <span>{w.label}</span>
                  <span className="font-bold" style={{ color: 'var(--zhfr-primary)' }}>{w.value}%</span>
                </div>
                <ProgressBar value={w.value} />
              </div>
            ))}
          </Panel>

          {/* 设备在线率 */}
          <Panel title="设备在线率 ▸" bodyClassName="h-[140px]" onClick={() => navigate('/twin')}>
            <Ring value={94} label="设备在线率" />
          </Panel>

          {/* 30日预警趋势 */}
          <Panel title="30日预警趋势 ▸" onClick={() => navigate('/monitor')}>
            <LineChart labels={TREND30.labels} data={TREND30.data} />
          </Panel>

          {/* 系统运行状态 */}
          <Panel title="系统运行状态 ▸" bodyClassName="flex flex-col justify-center gap-3" onClick={() => navigate('/twin')}>
            {SYSTEM_STATUS.map((s) => (
              <div className="flex items-center justify-between" key={s.name}>
                <span className="text-sm">{s.name}</span>
                <StatusBadge ok={s.ok} />
              </div>
            ))}
          </Panel>

          {/* 视频监控 */}
          <VideoMonitor title="重点监控画面" cols={2} />
        </aside>

        {/* 地图图例（浮动于左下） */}
        <div className="map-legend" style={{ left: 348 }}>
          {(['success', 'warning', 'error', 'info'] as const).map((s) => (
            <span key={s}>
              <i style={{ background: s === 'success' ? '#10b981' : s === 'warning' ? '#f59e0b' : s === 'error' ? '#ef4444' : '#00d4ff' }} />
              {STATUS_TEXT[s]}
            </span>
          ))}
          <span style={{ color: 'var(--zhfr-primary)' }}>
            <Crosshair className="w-3 h-3" /> 点击点位定位
          </span>
        </div>
      </main>

      {/* 滚动数据带 */}
      <section className="ticker-band" aria-label="滚动数据带">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, i) => {
            const Icon = TICKER_ICONS[t.icon] ?? Radio;
            return (
              <span key={i}>
                <Icon className="w-4 h-4 inline-block align-text-bottom" style={{ color: t.color }} /> {t.text}
              </span>
            );
          })}
        </div>
      </section>
    </>
  );
}
