import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  Users,
  AlertTriangle,
  Activity,
  Filter,
  ChevronDown,
  MapPin,
  Search,
  BarChart3,
  X,
  Navigation,
  Eye,
  Phone,
  FileText,
  Calendar,
  Wrench,
  CheckCircle2,
  AlertCircle,
  Link2,
  Layers,
  RefreshCw,
  Radio,
} from 'lucide-react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import VideoMonitor, { DEFAULT_CHANNELS } from '@/components/ui/VideoMonitor';
import ClusterMarkers from '@/components/ui/ClusterMarkers';
import {
  TOP_KPIS,
  DISTRICT_RANKS,
  LEGEND_ITEMS,
  SUP_MAP_POINTS,
  SUP_MAP_CENTER,
  SUP_MAP_ZOOM,
  type SupMapPoint,
} from '@/data/mock/supervision';
import { useToastStore } from '@/store/toastStore';

const KPI_ICONS = {
  'building-2': Building2,
  users: Users,
  'alert-triangle': AlertTriangle,
  activity: Activity,
};

const STATUS_COLOR: Record<SupMapPoint['status'], string> = {
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#00d4ff',
};

const STATUS_TEXT: Record<SupMapPoint['status'], string> = {
  success: '正常',
  warning: '预警',
  error: '异常',
  info: '重点',
};

/** 点击标记时飞行定位 */
function FlyTo({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  if (center[0] !== 0) {
    map.flyTo(center, zoom ?? Math.max(map.getZoom(), 12), { duration: 1 });
  }
  return null;
}

export default function SupervisionMap() {
  const navigate = useNavigate();
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['掩蔽工程', '防空专业队']);
  const [selectedKey, setSelectedKey] = useState<string | null>('jinjiang');
  const [showDistrictModal, setShowDistrictModal] = useState<string | null>(null);
  const push = useToastStore((s) => s.push);

  // 图层叠加模式（P-05 图层开关）
  const [layerMode, setLayerMode] = useState<'all' | 'warning' | 'error' | 'info'>('all');

  // 顶部数据刷新时间（模拟 5s 轮询角标）
  const [refreshClock, setRefreshClock] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setRefreshClock(new Date()), 5000);
    return () => clearInterval(t);
  }, []);

  // 图层模式联动点位过滤
  const filteredPoints = useMemo<typeof SUP_MAP_POINTS>(
    () => (layerMode === 'all' ? SUP_MAP_POINTS : SUP_MAP_POINTS.filter((p) => p.status === layerMode)),
    [layerMode]
  );

  const toggleFilter = (list: string[], setList: (v: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const selected = SUP_MAP_POINTS.find((p) => p.key === selectedKey) ?? null;

  /** 点击 KPI 卡片跳转 */
  const handleKpiClick = useCallback(
    (label: string) => {
      let route = '/twin';
      if (label === '预警总数') route = '/workorder';
      else if (label === '演练覆盖率') route = '/simulation';
      push(`查看：${label}`, 'info');
      navigate(route);
    },
    [navigate, push]
  );

  /** 工程详情弹窗：跳转至孪生页 */
  const handleViewFullDetail = useCallback(() => {
    if (selected) {
      push(`进入工程详情：${selected.name}`, 'success');
      navigate('/twin');
    }
  }, [selected, navigate, push]);

  /** 定位导航：模拟导航弹窗 */
  const handleNavigate = useCallback(() => {
    if (selected) {
      push(`已启动导航至 ${selected.name} 防空地下室`, 'info');
    }
  }, [selected, push]);

  /** 实时监测：点位下钻 → P-06（/monitor） */
  const handleRealtime = useCallback(() => {
    if (selected) {
      push(`进入实时监测：${selected.name}`, 'info');
      navigate('/monitor');
    }
  }, [selected, navigate, push]);

  /** 预警记录：点位下钻 → P-08（/workorder） */
  const handleAlerts = useCallback(() => {
    if (selected) {
      push(`查看预警记录：${selected.name}`, 'info');
      navigate('/workorder');
    }
  }, [selected, navigate, push]);

  /** 点击排名区：切换地图+打开区域详情 */
  const handleDistrictRankClick = useCallback(
    (districtName: string) => {
      const point = SUP_MAP_POINTS.find((p) => p.name === districtName);
      if (point) {
        setSelectedKey(point.key);
        setShowDistrictModal(districtName);
      }
    },
    []
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-background zhfr-map-root">
      {/* Leaflet 高德深色地图 */}
      <MapContainer
        center={SUP_MAP_CENTER}
        zoom={SUP_MAP_ZOOM}
        className="z-0"
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom
      >
        <TileLayer
          url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}"
          subdomains="1234"
        />
        {(() => {
          const renderTip = (p: SupMapPoint) => (
            <div className="zhfr-proj-tip">
              <div className="zhfr-proj-tip-header" style={{ borderColor: STATUS_COLOR[p.status] }}>
                <span className="zhfr-proj-tip-dot" style={{ background: STATUS_COLOR[p.status] }} />
                <span className="zhfr-proj-tip-title">{p.name}</span>
                <span className="zhfr-proj-tip-status" style={{ color: STATUS_COLOR[p.status] }}>
                  {STATUS_TEXT[p.status]}
                </span>
              </div>
              <div className="zhfr-proj-tip-body">
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">区域</span>
                  <span>{p.district}</span>
                </div>
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">类型</span>
                  <span>{p.projectType}</span>
                </div>
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">等级</span>
                  <span>{p.level}</span>
                </div>
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">容量</span>
                  <span className="zhfr-proj-tip-highlight">{p.capacity}</span>
                </div>
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">负责人</span>
                  <span>{p.manager} · {p.phone}</span>
                </div>
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">设备</span>
                  <span style={{ color: STATUS_COLOR[p.status] }}>{p.onlineDevices}/{p.totalDevices} 台在线</span>
                </div>
                <div className="zhfr-proj-tip-row">
                  <span className="zhfr-proj-tip-label">巡检</span>
                  <span>{p.lastCheck}</span>
                </div>
                <div className="zhfr-proj-tip-desc" style={{ color: STATUS_COLOR[p.status] }}>
                  {p.statusText} {p.issues > 0 ? `· ${p.issues}项待整改` : ''}
                </div>
              </div>
            </div>
          );
          return (
            <ClusterMarkers
              points={filteredPoints}
              selectedKey={selectedKey}
              onSelect={(key) => {
                setSelectedKey(key);
                const p = SUP_MAP_POINTS.find((x) => x.key === key);
                if (p) push(`已定位：${p.name} · ${p.projectType}`, 'info');
              }}
              statusColor={(s) => STATUS_COLOR[s as SupMapPoint['status']]}
              renderTip={renderTip}
            />
          );
        })()}
        {selected && <FlyTo center={[selected.lat, selected.lng]} />}
      </MapContainer>

      {/* 暗化遮罩 */}
      <div className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(10,22,40,0.6) 100%)',
        }}
      />

      {/* System Header Overlay */}
      <header className="absolute top-0 left-0 right-0 z-[50] h-16 flex items-center justify-between px-6 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(10,22,40,0.95) 0%, rgba(10,22,40,0.75) 60%, rgba(10,22,40,0) 100%)' }}
      >
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="w-10 h-10 rounded-lg border border-primary flex items-center justify-center" style={{ background: 'rgba(0,212,255,0.1)' }}>
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-foreground">智慧人防指挥系统</h1>
            <p className="text-xs text-muted-foreground">Smart Civil Air Defense Command</p>
          </div>
        </div>
        <div className="flex items-center gap-6 pointer-events-auto">
          <div className="text-right">
            <p className="text-sm font-semibold text-foreground">综合监管一张图</p>
            <p className="text-xs text-muted-foreground">GIS Supervision</p>
          </div>
          <div className="flex items-center gap-3 border-l border-border pl-6">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">指挥员</p>
              <p className="text-xs text-muted-foreground">2026-08-20 14:32</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">👤</span>
            </div>
          </div>
        </div>
      </header>

      {/* 数据刷新时间角标（P-05 顶部刷新时间） */}
      <div
        className="absolute top-[60px] right-4 z-[40] flex items-center gap-2 pointer-events-none px-3 py-1.5 rounded-full border border-border bg-card/80 backdrop-blur-sm text-[11px] text-muted-foreground"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        <RefreshCw className="w-3 h-3" />
        刷新时间 {refreshClock.toLocaleTimeString('zh-CN', { hour12: false })}
      </div>

      {/* Top KPI Cards */}
      <section className="absolute top-[72px] left-1/2 -translate-x-1/2 z-[40] flex gap-4 px-4 pointer-events-none">
        {TOP_KPIS.map((kpi) => {
          const Icon = KPI_ICONS[kpi.icon as keyof typeof KPI_ICONS] || Building2;
          return (
            <article
              key={kpi.label}
              onClick={() => handleKpiClick(kpi.label)}
              className={`min-w-[160px] rounded-xl border p-3 px-5 backdrop-blur-sm pointer-events-auto cursor-pointer hover:scale-[1.02] transition-all ${
                kpi.accent
                  ? 'border-primary bg-card/90 shadow-[0_0_12px_rgba(0,212,255,0.15)] hover:shadow-[0_0_20px_rgba(0,212,255,0.3)]'
                  : 'border-border bg-card/90 hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="w-4 h-4" />
                <span className="text-xs">{kpi.label}</span>
              </div>
              <p
                className={`mt-1 text-2xl font-bold font-mono ${
                  kpi.danger ? 'text-state-error' : 'text-primary'
                }`}
              >
                {kpi.value}
              </p>
            </article>
          );
        })}
      </section>

      {/* Left Filter Panel */}
      <aside className="absolute top-[72px] left-4 bottom-4 z-[40] w-60 flex flex-col gap-3 overflow-y-auto no-scrollbar">
        <div className="panel border-l-4 border-l-primary">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            筛选工具栏
          </h2>
          <div className="space-y-4">
            {/* Region */}
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">区域选择</label>
              <button className="w-full flex items-center justify-between rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground hover:border-primary">
                <span>全市</span>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Type */}
            <div>
              <label className="mb-2 block text-xs text-muted-foreground">工程类型</label>
              <div className="space-y-2">
                {['掩蔽工程', '防空专业队'].map((type) => (
                  <label key={type} className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => toggleFilter(selectedTypes, setSelectedTypes, type)}
                      className="w-4 h-4 rounded border-border bg-input text-primary"
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            {/* Level */}
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">防护等级</label>
              <div className="flex items-center gap-1 rounded-md border border-border bg-input px-3 py-2">
                <span className="text-sm text-state-warning">★★★★★</span>
                <span className="text-muted-foreground">☆</span>
              </div>
            </div>

            {/* 图层叠加模式（P-05 图层开关，即时过滤点位） */}
            <div>
              <label className="mb-2 block text-xs text-muted-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-primary" />
                图层叠加
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { key: 'all', label: '全部工程', color: 'var(--zhfr-foreground)' },
                    { key: 'warning', label: '仅预警', color: '#f59e0b' },
                    { key: 'error', label: '仅异常·离线', color: '#ef4444' },
                    { key: 'info', label: '重点监管', color: '#00d4ff' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setLayerMode(m.key)}
                    className={`flex items-center gap-2 text-sm rounded-md border px-2.5 py-1.5 transition-all ${
                      layerMode === m.key
                        ? 'border-primary/40 text-foreground font-medium'
                        : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                    }`}
                    style={
                      layerMode === m.key
                        ? { boxShadow: '0 0 0 1px rgba(0,212,255,0.25)' }
                        : undefined
                    }
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                    <span className="flex-1 text-left">{m.label}</span>
                    {layerMode === m.key && <Radio className="w-3 h-3 text-primary" />}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[10.5px] text-muted-foreground">
                {layerMode === 'all'
                  ? `当前显示全部 ${filteredPoints.length} 处工程`
                  : `已过滤：当前 ${filteredPoints.length} 处`}
              </p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="搜索工程名称"
                className="w-full rounded-md border border-border bg-input py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Right Supervision Panel */}
      <aside className="absolute top-[72px] right-4 bottom-4 z-[40] w-72 flex flex-col gap-3 overflow-y-auto no-scrollbar">
        {/* District Ranking */}
        <div className="panel border-r-4 border-r-primary">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            各区（市）县统计排名
          </h2>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground pb-2 border-b border-border">
              <span className="w-12">区域</span>
              <span className="flex-1 text-center">工程数量</span>
              <span className="w-12 text-center">整改率</span>
            </div>
            {DISTRICT_RANKS.map((d) => (
              <div
                key={d.name}
                onClick={() => handleDistrictRankClick(d.name)}
                className={`flex items-center gap-2 text-sm cursor-pointer rounded-md px-2 py-1 -mx-2 transition-all hover:bg-muted/60 ${
                  showDistrictModal === d.name ? 'bg-primary/10 ring-1 ring-primary/30' : ''
                }`}
              >
                <span className="w-12 text-foreground font-medium">{d.name}</span>
                <div className="flex-1">
                  <div className="h-1.5 rounded-full bg-muted">
                    <div
                      className={`h-1.5 rounded-full ${d.rate >= 80 ? 'bg-primary' : 'bg-state-warning'}`}
                      style={{ width: `${Math.min(d.rate, 100)}%`, backgroundColor: d.rate >= 80 ? '#00d4ff' : '#f59e0b' }}
                    />
                  </div>
                </div>
                <span
                  className={`w-12 text-right font-mono ${d.rate >= 80 ? 'text-primary' : 'text-state-warning'}`}
                >
                  {d.rate}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="panel">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            图例
          </h2>
          <div className="space-y-2.5">
            {LEGEND_ITEMS.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color, boxShadow: `0 0 6px ${item.color}` }}
                />
                <span className="text-sm text-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 视频监控 */}
        <VideoMonitor
          title="辖区监控"
          cols={2}
          channels={DEFAULT_CHANNELS.map((c) => ({ ...c }))}
        />
      </aside>

      {/* Detail Popup - 工程详情 */}
      {selected && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[45] w-80 rounded-xl border border-primary bg-card/95 p-4 shadow-[0_0_20px_rgba(0,212,255,0.2)] backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              {selected.name}
            </h3>
            <button
              onClick={() => setSelectedKey(null)}
              className="w-5 h-5 rounded hover:bg-muted flex items-center justify-center text-muted-foreground"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-muted-foreground">所属区域</div>
              <div className="text-foreground font-medium">{selected.district}</div>
            </div>
            <div>
              <div className="text-muted-foreground">工程类型</div>
              <div className="text-foreground font-medium">{selected.projectType}</div>
            </div>
            <div>
              <div className="text-muted-foreground">防护等级</div>
              <div className="text-foreground font-medium">{selected.level}</div>
            </div>
            <div>
              <div className="text-muted-foreground">容纳人数</div>
              <div className="text-primary font-mono font-bold">{selected.capacity}</div>
            </div>
            <div>
              <div className="text-muted-foreground">设备状态</div>
              <div
                className="font-medium"
                style={{ color: STATUS_COLOR[selected.status] }}
              >
                ● {STATUS_TEXT[selected.status]} · {selected.onlineDevices}/{selected.totalDevices}台在线
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">待整改</div>
              <div className={`font-bold ${selected.issues > 0 ? 'text-state-warning' : 'text-state-success'}`}>
                {selected.issues} 项
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-border space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <Users className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">负责人</span>
              <span className="ml-auto text-foreground font-medium">{selected.manager}</span>
              <span className="text-muted-foreground font-mono">{selected.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">最近巡检</span>
              <span className="ml-auto text-foreground">{selected.lastCheck}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Wrench className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">运行描述</span>
              <span className="ml-auto" style={{ color: STATUS_COLOR[selected.status] }}>
                {selected.statusText}
              </span>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={handleViewFullDetail}
              className="flex-1 px-3 py-2 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:brightness-110 flex items-center justify-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              工程详情
            </button>
            <button
              onClick={handleRealtime}
              className="flex-1 px-3 py-2 rounded-md border border-border text-xs text-foreground hover:bg-muted hover:border-primary/50 flex items-center justify-center gap-1"
            >
              <Activity className="w-3.5 h-3.5 text-primary" />
              实时监测
            </button>
            <button
              onClick={handleAlerts}
              className="flex-1 px-3 py-2 rounded-md border border-border text-xs text-foreground hover:bg-muted hover:border-primary/50 flex items-center justify-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-state-warning" />
              预警记录
            </button>
            <button
              onClick={handleNavigate}
              className="flex-1 px-3 py-2 rounded-md border border-border text-xs text-foreground hover:bg-muted hover:border-primary/50 flex items-center justify-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5" />
              导航
            </button>
          </div>
        </div>
      )}

      {/* 区域详情弹窗 */}
      {showDistrictModal && (() => {
        const district = DISTRICT_RANKS.find((d) => d.name === showDistrictModal)!;
        const point = SUP_MAP_POINTS.find((p) => p.name === showDistrictModal)!;
        return (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowDistrictModal(null)}
          >
            <div
              className="rounded-xl border shadow-2xl flex flex-col"
              style={{
                width: 520,
                maxWidth: '90vw',
                borderColor: 'var(--zhfr-border)',
                background: 'var(--zhfr-card)',
                animation: 'page-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  {district.name} · 区域工程概览
                </h2>
                <button
                  onClick={() => setShowDistrictModal(null)}
                  className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-5">
                {/* 区域指标卡片 */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-xs text-muted-foreground mb-1">工程数量</div>
                    <div className="text-xl font-bold font-mono text-primary">{district.count}</div>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-xs text-muted-foreground mb-1">整改率</div>
                    <div className={`text-xl font-bold font-mono ${district.rate >= 80 ? 'text-primary' : 'text-state-warning'}`}>
                      {district.rate}%
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-xs text-muted-foreground mb-1">状态</div>
                    <div
                      className="text-lg font-bold"
                      style={{ color: STATUS_COLOR[point.status] }}
                    >
                      ● {STATUS_TEXT[point.status]}
                    </div>
                  </div>
                </div>
                {/* 关键信息 */}
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted">
                    <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">工程类型</span>
                    <span className="ml-auto text-foreground font-medium">{point.detail}</span>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted">
                    <Users className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">容纳人数</span>
                    <span className="ml-auto text-foreground font-mono font-bold">{point.count * 4} 人</span>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted">
                    <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">联系人</span>
                    <span className="ml-auto text-foreground font-medium">王主任 / 138-****-88{district.rate}</span>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted">
                    <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">最近巡检</span>
                    <span className="ml-auto text-foreground font-medium">2026-08-12</span>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted">
                    <Wrench className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">待整改问题</span>
                    <span className="ml-auto font-medium">
                      <span
                        className="px-2 py-0.5 rounded text-xs"
                        style={{
                          background:
                            district.rate >= 80
                              ? 'rgba(16,185,129,0.15)'
                              : 'rgba(245,158,11,0.15)',
                          color:
                            district.rate >= 80 ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-warning)',
                        }}
                      >
                        {district.rate >= 80 ? Math.floor(district.count * 0.02) : Math.floor(district.count * 0.1)} 项
                      </span>
                    </span>
                  </div>
                </div>
                {/* 健康/预警摘要 */}
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground font-medium">近期预警</div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 text-xs p-2 rounded-md border border-border">
                      <CheckCircle2 className="w-4 h-4 text-state-success flex-shrink-0" />
                      <span className="text-foreground">设备离线告警已闭环</span>
                      <span className="ml-auto text-muted-foreground">3天前</span>
                    </div>
                    {district.rate < 80 && (
                      <div className="flex items-center gap-2.5 text-xs p-2 rounded-md border border-border">
                        <AlertCircle className="w-4 h-4 text-state-warning flex-shrink-0" />
                        <span className="text-foreground">滤毒通风效率低于阈值</span>
                        <span className="ml-auto text-muted-foreground">今日</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-5 py-4 border-t border-border">
                <button
                  onClick={() => {
                    setShowDistrictModal(null);
                    navigate('/twin');
                    push(`进入 ${district.name} 工程孪生化详情`, 'success');
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 flex items-center justify-center gap-1.5"
                >
                  <Link2 className="w-4 h-4" />
                  查看工程孪生详情
                </button>
                <button
                  onClick={() => {
                    setShowDistrictModal(null);
                    navigate('/inspection');
                    push(`跳转到巡检工单：${district.name}`, 'info');
                  }}
                  className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all flex items-center gap-1.5"
                >
                  <Wrench className="w-4 h-4" />
                  相关工单
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
