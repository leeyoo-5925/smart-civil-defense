import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  ChevronRight,
  Folder,
  Box,
  Wind,
  Droplets,
  Zap,
  Flame,
  Shield,
  Search,
  Layers,
  ClipboardList,
  Activity,
  Maximize2,
  Settings,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Move,
  X,
  Clock,
  Send,
} from 'lucide-react';
import {
  TWIN_TREE,
  DEVICES,
  BASIC_INFO,
  MONITOR_SUMMARY,
  TWIN_TABS,
  type TwinNode,
  type TwinDevice,
} from '@/data/mock/twin';
import { useToastStore } from '@/store/toastStore';
import ModelViewer from '@/components/ui/ModelViewer';
import TwinArchives from '@/components/twin/TwinArchives';
import TwinMonitoring from '@/components/twin/TwinMonitoring';
import TwinAlerts from '@/components/twin/TwinAlerts';
import TwinPlan from '@/components/twin/TwinPlan';
import TwinRectification from '@/components/twin/TwinRectification';
import TwinTimeline from '@/components/twin/TwinTimeline';
import TwinLifecycleHeader from '@/components/twin/TwinLifecycleHeader';

const NODE_ICONS = {
  shield: Shield,
  folder: Folder,
  box: Box,
  wind: Wind,
  droplets: Droplets,
  zap: Zap,
  flame: Flame,
};

const DEVICE_ICONS = {
  vent: Wind,
  drain: Droplets,
  power: Zap,
  fire: Flame,
  unit1: Box,
  unit2: Box,
};

/** 场景设备标记点（绑定在 3D 模型包围盒内的归一化坐标 anchor[x,y,z]，跟随模型旋转/缩放）
 *  x: 左右（0 模型最左 / 1 模型最右），y: 上下（0 底 / 1 顶），z: 前后（0 最远 / 1 最近）
 *  6 个点位分散在建筑包围盒的八个角 + 顶面中心，保证默认视角下不被遮挡且颜色明显
 */
const MODEL_POINTS: {
  sys: string;
  anchor: [number, number, number];
  color: string;
  label: string;
  size?: number;
}[] = [
  // 通风管道：前左底角 → 青蓝
  { sys: 'vent',  anchor: [0.08, 0.05, 0.95], color: '#00d4ff', label: '通风管道' },
  // 给排水泵：前右底角 → 橙
  { sys: 'drain', anchor: [0.92, 0.05, 0.95], color: '#f59e0b', label: '给排水泵' },
  // 配电柜：后左底角 → 红（相机后方，旋转可见）
  { sys: 'power', anchor: [0.08, 0.05, 0.05], color: '#ef4444', label: '配电柜' },
  // 喷淋泵：后右底角 → 绿
  { sys: 'fire',  anchor: [0.92, 0.05, 0.05], color: '#10b981', label: '喷淋泵' },
  // 状态点1：左中高位 → 青蓝（主建筑左侧窗户层附近）
  { sys: 'status1', anchor: [0.12, 0.55, 0.75], color: '#00d4ff', label: '状态点1' },
  // 状态点2：右中高位 → 橙
  { sys: 'status2', anchor: [0.88, 0.55, 0.75], color: '#f59e0b', label: '状态点2' },
];

/** 3D 点 → 覆盖显示名（用于点击提示） */
const POINT_LABEL: Record<string, string> = Object.fromEntries(
  MODEL_POINTS.map((p) => [p.sys, p.label])
);

const STATUS_COLOR: Record<TwinDevice['status'], string> = {
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#00d4ff',
};
const STATUS_TEXT: Record<TwinDevice['status'], string> = {
  success: '正常',
  warning: '注意',
  error: '异常',
  info: '提示',
};

function flattenTree(nodes: TwinNode[]): TwinNode[] {
  return nodes.flatMap((n) => [n, ...(n.children ? flattenTree(n.children) : [])]);
}

export default function DigitalTwin() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({ root: true, sector: true });
  const [selectedSys, setSelectedSys] = useState<string>('vent');
  const [tab, setTab] = useState('基础信息');
  const [modelLoaded, setModelLoaded] = useState(false);
  const [showDetailPanel, setShowDetailPanel] = useState(false);
  const push = useToastStore((s) => s.push);
  const viewportRef = useRef<HTMLDivElement>(null);

  const handlePointClick = useCallback(
    (sys: string) => {
      if (POINT_LABEL[sys]) {
        setSelectedSys(sys);
        setShowDetailPanel(true);
      }
    },
    []
  );

  const handleModelReady = useCallback(() => {
    setModelLoaded(true);
    push('3D 模型加载完成', 'success');
  }, [push]);

  const resetView = useCallback(() => {
    // 3D 视角重置通过按钮触发自定义事件
    window.dispatchEvent(new CustomEvent('twin-reset-view'));
    push('已重置视角', 'info');
  }, [push]);

  const devices = DEVICES[selectedSys] ?? [];
  const selectedDevice = devices[0];

  /** 同步选中状态到 ModelViewer DOM 标记的 active 类（因为标记在 Canvas 上方） */
  useEffect(() => {
    if (!viewportRef.current) return;
    const markers = viewportRef.current.querySelectorAll<HTMLDivElement>('.twin3d-marker');
    markers.forEach((el) => {
      if (el.dataset.sys === selectedSys) {
        el.classList.add('twin3d-marker-active');
      } else {
        el.classList.remove('twin3d-marker-active');
      }
    });
  }, [selectedSys, modelLoaded]);
  const allNodes = useMemo(() => flattenTree(TWIN_TREE), []);
  const filtered = query.trim()
    ? allNodes.filter((n) => n.label.includes(query.trim()) || n.id.includes(query.trim()))
    : allNodes;

  const toggle = (id: string) => setOpen((s) => ({ ...s, [id]: !s[id] }));

  const selectNode = (n: TwinNode) => {
    const isLeaf = !n.children || n.children.length === 0;
    if (isLeaf) {
      setSelectedSys(n.id);
      setTab('基础信息');
      setShowDetailPanel(true);
    } else {
      toggle(n.id);
    }
  };

  const renderNode = (n: TwinNode, depth: number): React.ReactNode => {
    const hasChildren = !!n.children && n.children.length > 0;
    const isOpen = !!open[n.id];
    const Icon = NODE_ICONS[n.icon];
    const isSelected = !hasChildren && n.id === selectedSys;
    return (
      <div key={n.id}>
        <div
          className={`twin-node${isOpen ? ' open' : ''}${isSelected ? ' selected' : ''}`}
          style={{ paddingLeft: 8 + depth * 14 }}
          onClick={() => selectNode(n)}
        >
          {hasChildren && <ChevronRight className="w-3.5 h-3.5 chevron" />}
          {!hasChildren && <span className="w-3.5 h-3.5" />}
          <Icon className="w-4 h-4 text-primary" />
          <span>{n.label}</span>
        </div>
        {hasChildren && isOpen && (
          <div className="twin-node-children">
            {n.children!.map((c) => renderNode(c, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* 工程级生命周期状态机头栏（规格 P-04 头部） */}
      <TwinLifecycleHeader />
      <div className="twin-workspace" style={{ flex: 1, minHeight: 0 }}>
      {/* 左：工程层级树 */}
      <aside className="twin-left">
        <div className="twin-pane-title">
          <span className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" /> 工程层级树
          </span>
        </div>
        <div className="twin-search">
          <Search className="w-3.5 h-3.5 text-muted-foreground" style={{ color: 'var(--zhfr-muted-foreground)' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索构件 / 设备"
          />
        </div>
        <nav className="twin-tree" aria-label="工程层级">
          {filtered.length === 0 ? (
            <div className="text-xs text-center py-4" style={{ color: 'var(--zhfr-muted-foreground)' }}>
              无匹配结果
            </div>
          ) : query.trim() ? (
            filtered.map((n) => renderNode(n, 0))
          ) : (
            TWIN_TREE.map((n) => renderNode(n, 0))
          )}
        </nav>
      </aside>

      {/* 中：3D 孪生体视口 */}
      <section className="twin-center">
        <div className="twin-tabs">
          {TWIN_TABS.map((t) => (
            <button key={t} className={`twin-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1">
            <span
              className="text-xs font-mono px-1.5 py-0.5 rounded"
              style={{ color: 'var(--zhfr-primary)', background: 'var(--zhfr-muted)', border: '1px solid var(--zhfr-border)', minWidth: 44, textAlign: 'center' }}
            >
              3D
            </span>
            <button
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
              aria-label="重置视角"
              onClick={resetView}
              title="重置视角"
            >
              <Maximize2 className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            </button>
            <button
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
              aria-label="视图设置"
              onClick={() => push('视图设置', 'info')}
              title="视图设置"
            >
              <Settings className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            </button>
          </div>
        </div>

        <div className="twin-tab-body">
          {tab === '基础信息' ? (
            <>
              <div
                ref={viewportRef}
                className="twin-viewport"
                style={{ position: 'relative', overflow: 'hidden' }}
              >
          {/* 3D 模型画布（含绑定在模型上的标记点） */}
          <div className="absolute inset-0" style={{ zIndex: 0 }}>
            <ModelViewer
              modelUrl={`${import.meta.env.BASE_URL}assets/building.glb`}
              points={MODEL_POINTS}
              onPointClick={handlePointClick}
              onReady={handleModelReady}
            />
          </div>

          {/* 左上角标 */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-none">
            <span
              className="px-2 py-0.5 rounded text-xs font-medium"
              style={{ background: 'rgba(0,212,255,0.15)', color: 'var(--zhfr-primary)', border: '1px solid rgba(0,212,255,0.3)' }}
            >
              BIM 模型视图
            </span>
            <span className="px-2 py-0.5 rounded text-xs" style={{ border: '1px solid var(--zhfr-border)', color: 'var(--zhfr-muted-foreground)' }}>
              LOD 400
            </span>
            {!modelLoaded && (
              <span className="px-2 py-0.5 rounded text-xs animate-pulse" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                模型加载中...
              </span>
            )}
          </div>

          {/* 右下角操作提示 */}
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2 text-xs pointer-events-none" style={{ color: 'var(--zhfr-muted-foreground)' }}>
            <Move className="w-3.5 h-3.5" /> 左键旋转 / 右键平移 / 滚轮缩放 / 点击标记选择
          </div>

          {/* 左下角缩放控件 */}
          <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1">
            <button
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
              aria-label="缩小"
              onClick={() => window.dispatchEvent(new CustomEvent('twin-zoom-out'))}
              title="缩小"
            >
              <ZoomOut className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            </button>
            <button
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
              aria-label="放大"
              onClick={() => window.dispatchEvent(new CustomEvent('twin-zoom-in'))}
              title="放大"
            >
              <ZoomIn className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            </button>
            <button
              className="p-1.5 rounded-md hover:bg-muted transition-colors"
              aria-label="重置"
              onClick={resetView}
              title="重置视角"
            >
              <RotateCcw className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            </button>
          </div>

          {/* 设备详情浮窗 */}
          {showDetailPanel && selectedDevice && (
            <div
              className="absolute z-30 rounded-xl border shadow-2xl"
              style={{
                top: 48,
                right: 12,
                width: 300,
                borderColor: 'var(--zhfr-border)',
                background: 'var(--zhfr-card)',
                animation: 'page-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--zhfr-border)' }}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: 'var(--zhfr-state-success)', boxShadow: '0 0 6px rgba(16,185,129,0.5)' }} />
                  <span className="text-sm font-semibold">{selectedDevice.name}</span>
                </div>
                <button onClick={() => setShowDetailPanel(false)} style={{ color: 'var(--zhfr-muted-foreground)' }} className="hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--zhfr-muted-foreground)' }}>设备ID</span>
                  <span className="font-mono" style={{ color: 'var(--zhfr-primary)' }}>{selectedDevice.id}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '温度', value: '24.3°C', color: 'var(--zhfr-primary)' },
                    { label: '湿度', value: '56%', color: 'var(--zhfr-state-success)' },
                    { label: '电压', value: '220V', color: 'var(--zhfr-state-warning)' },
                  ].map((p) => (
                    <div key={p.label} className="rounded-lg border p-2 text-center" style={{ borderColor: 'var(--zhfr-border)', background: 'var(--zhfr-input)' }}>
                      <div className="text-xs font-mono font-bold" style={{ color: p.color }}>{p.value}</div>
                      <div className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>{p.label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span style={{ color: 'var(--zhfr-muted-foreground)' }}>运行状态</span>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--zhfr-state-success)' }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--zhfr-state-success)' }} /> 在线
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span style={{ color: 'var(--zhfr-muted-foreground)' }}>运行时长</span>
                  <span className="font-mono">1,240 h</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span style={{ color: 'var(--zhfr-muted-foreground)' }}>最近维护</span>
                  <span>2026-07-15</span>
                </div>
                <div className="flex gap-2 mt-1">
                  <button
                    className="flex-1 h-8 rounded-md text-xs border flex items-center justify-center gap-1 transition-colors hover:bg-muted"
                    style={{ borderColor: 'var(--zhfr-border)', color: 'var(--zhfr-muted-foreground)' }}
                    onClick={() => push('查看历史记录', 'info')}
                  >
                    <Clock className="w-3 h-3" /> 历史记录
                  </button>
                  <button
                    className="flex-1 h-8 rounded-md text-xs border flex items-center justify-center gap-1 transition-colors"
                    style={{ borderColor: 'var(--zhfr-primary)', background: 'var(--zhfr-primary)', color: 'var(--zhfr-primary-foreground)' }}
                    onClick={() => push(`已派发 ${selectedDevice.name} 维护工单`, 'success')}
                  >
                    <Send className="w-3 h-3" /> 派发工单
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底部状态栏 */}
        <div className="twin-statusbar">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span>模型状态</span>
              <span
                className="px-2 py-0.5 rounded text-xs inline-flex items-center gap-1.5"
                style={{
                  background: modelLoaded ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                  color: modelLoaded ? 'var(--zhfr-state-success)' : '#f59e0b',
                  border: `1px solid ${modelLoaded ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: modelLoaded ? 'var(--zhfr-state-success)' : '#f59e0b' }}
                />
                {modelLoaded ? '已加载' : '加载中'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>组件总数</span>
              <span className="twin-mono" style={{ color: 'var(--zhfr-foreground)' }}>897</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span>当前选中</span>
            <span style={{ color: 'var(--zhfr-foreground)' }}>{selectedDevice?.name ?? '—'}</span>
            <span className="px-1.5 py-0.5 rounded twin-mono" style={{ background: 'var(--zhfr-muted)', border: '1px solid var(--zhfr-border)', color: 'var(--zhfr-primary)' }}>
              {selectedDevice?.id ?? ''}
            </span>
          </div>
        </div>
            </>
          ) : (
            <div className="twin-sub-body">
              {tab === '档案资料' && <TwinArchives />}
              {tab === '监测概况' && <TwinMonitoring />}
              {tab === '预警记录' && <TwinAlerts />}
              {tab === '转换预案' && <TwinPlan />}
              {tab === '整改情况' && <TwinRectification />}
              {tab === '履历时间轴' && <TwinTimeline />}
            </div>
          )}
        </div>
      </section>

      {/* 右：属性与状态 */}
      <aside className="twin-right">
        <div className="twin-pane-title">
          <span className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-primary" /> 属性与状态
          </span>
          <button
            className="p-1 rounded hover:bg-muted transition-colors"
            aria-label="刷新数据"
            onClick={() => push('数据已刷新', 'success')}
          >
            <RefreshCw className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
          </button>
        </div>

        <div className="twin-right-body">
          {/* 基础信息 */}
          <div className="twin-card">
            <div className="twin-card-title">
              <span>基础信息</span>
            </div>
            {BASIC_INFO.map((b) => (
              <div className="twin-kv" key={b.label}>
                <span className="k">{b.label}</span>
                <span className={`v${b.mono ? ' twin-mono' : ''}`}>{b.value}</span>
              </div>
            ))}
            <div className="twin-kv items-center">
              <span className="k">运行状态</span>
              <span
                className="px-2 py-0.5 rounded text-xs inline-flex items-center gap-1.5"
                style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--zhfr-state-success)', border: '1px solid rgba(16,185,129,0.3)' }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--zhfr-state-success)' }} />
                正常运行
              </span>
            </div>
          </div>

          {/* 监测概况 */}
          <div className="twin-card">
            <div className="twin-card-title">
              <span>监测概况</span>
              <Activity className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
            </div>
            <div className="twin-summary-grid">
              {MONITOR_SUMMARY.map((m) => (
                <div className="twin-summary-cell" key={m.label}>
                  <div className="lbl">{m.label}</div>
                  <div className="val" style={{ color: m.color }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 当前选中设备 */}
          <div className="twin-card">
            <div className="twin-card-title">
              <span>当前选中设备</span>
              <span className="px-1.5 py-0.5 rounded twin-mono text-xs" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--zhfr-primary)' }}>
                {selectedDevice?.id ?? ''}
              </span>
            </div>
            <div className="twin-device-head">
              <div className="twin-device-icon">
                {(() => {
                  const Icon = DEVICE_ICONS[selectedSys as keyof typeof DEVICE_ICONS] ?? Box;
                  return <Icon className="w-5 h-5" />;
                })()}
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--zhfr-foreground)' }}>{selectedDevice?.name}</p>
                <p className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>
                  {selectedDevice?.system} / {selectedDevice?.sub}
                </p>
              </div>
              {selectedDevice && (
                <span
                  className="ml-auto px-1.5 py-0.5 rounded text-xs"
                  style={{
                    background: `${STATUS_COLOR[selectedDevice.status]}26`,
                    color: STATUS_COLOR[selectedDevice.status],
                    border: `1px solid ${STATUS_COLOR[selectedDevice.status]}55`,
                  }}
                >
                  {STATUS_TEXT[selectedDevice.status]}
                </span>
              )}
            </div>
            <div>
              {selectedDevice?.metrics.map((m) => (
                <div className="twin-kv" key={m.label}>
                  <span className="k">{m.label}</span>
                  <span className="v twin-mono">{m.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2 mt-2" style={{ borderTop: '1px solid var(--zhfr-border)' }}>
              <button className="twin-btn primary" onClick={() => push(`查看 ${selectedDevice?.name ?? ''} 履历`, 'info')}>查看履历</button>
              <button className="twin-btn ghost" onClick={() => push(`已定位 ${selectedDevice?.name ?? ''}`, 'success')}>定位模型</button>
            </div>
          </div>
        </div>
      </aside>
    </div>
    </div>
  );
}
