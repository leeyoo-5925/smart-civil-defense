import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';
import {
  Activity, AlertTriangle, Box, Building2, Camera, CheckCircle2, ChevronDown, ChevronRight,
  Clock3, Compass, Eye, Fan, Gauge, Layers, MapPin, Maximize2, Minimize2, Move, PenLine,
  RotateCcw, Ruler, ShieldCheck,
} from 'lucide-react';
import Panel from '@/components/ui/Panel';
import SplatViewer from '@/components/ui/SplatViewer';
import { useToastStore } from '@/store/toastStore';
import {
  CONVERT_COMPONENTS,
  DEVICES,
  HOTSPOT_KIND_META,
  HOTSPOT_STATUS_META,
  INSPECTIONS,
  REALITY_TREE,
  ROOM_MAP,
  VERSIONS,
  VIEW_PRESETS,
} from '@/data/mock/reality';
import type { HotspotKind, RealityRoomId, ViewPreset } from '@/data/mock/reality';

type ViewMode = 'real' | 'bim' | 'fusion' | 'compare' | 'model';

interface LayerState {
  devices: boolean;
  annotations: boolean;
  heatmap: boolean;
}

const MODES: { key: ViewMode; label: string; hint: string }[] = [
  { key: 'real', label: '实景', hint: '3DGS 真实感显示' },
  { key: 'bim', label: 'BIM', hint: '结构与设备语义层' },
  { key: 'fusion', label: '融合', hint: '实景叠加 BIM 语义' },
  { key: 'compare', label: '对比', hint: '改造前后 3D 模型对比' },
  { key: 'model', label: '模型', hint: '可交互 3DGS 实景点云' },
];

/** 可切换的 3DGS 示例模型 */
const MODEL_VARIANTS = [
  {
    id: 'basement',
    label: '地下室整体',
    file: 'models/basement.splat',
    points: '189,264',
    camera: [2.4, 1.7, 8.5] as const,
    lookAt: [-0.4, 1.35, -7.5] as const,
  },
  {
    id: 'corridor',
    label: '主通道',
    file: 'models/corridor.splat',
    points: '97,159',
    camera: [0, 1.62, 7.4] as const,
    lookAt: [0, 1.45, -8] as const,
  },
];

type ModelVariantId = (typeof MODEL_VARIANTS)[number]['id'];

/** 改造前后对比：同一结构、同一相机，仅状态不同 */
const COMPARE_CAMERA = [2.4, 1.7, 8.5] as const;
const COMPARE_LOOKAT = [-0.4, 1.35, -7.5] as const;
const BEFORE_MODEL = { file: 'models/basement-before.splat', points: '172,358' };

const KIND_ICON: Record<HotspotKind, typeof Eye> = {
  door: ShieldCheck,
  fan: Fan,
  valve: Gauge,
  component: Box,
  camera: Camera,
  device: Activity,
};

const LAYER_LIST: { key: keyof LayerState; label: string; desc: string }[] = [
  { key: 'devices', label: '设备点位', desc: '防护门 / 风机 / 阀门' },
  { key: 'annotations', label: '业务标注', desc: '点位名称与编码常显' },
  { key: 'heatmap', label: '风险热力', desc: '预警与告警点位扩散' },
];

const MINI_DOT: Record<RealityRoomId, { x: number; y: number }> = {
  corridor: { x: 44, y: 24 },
  filtration: { x: 112, y: 24 },
  convert: { x: 70, y: 66 },
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** BIM 线框（不足语义层时作为示意） */
function BimWireframe({ faint }: { faint?: boolean }) {
  return (
    <svg className={`re-bim-svg${faint ? ' faint' : ''}`} viewBox="0 0 100 100" preserveAspectRatio="none">
      <g fill="none" stroke="currentColor" strokeWidth="0.22">
        <rect x="7" y="9" width="86" height="82" />
        <rect x="30" y="27" width="40" height="46" />
        <line x1="7" y1="9" x2="30" y2="27" />
        <line x1="93" y1="9" x2="70" y2="27" />
        <line x1="7" y1="91" x2="30" y2="73" />
        <line x1="93" y1="91" x2="70" y2="73" />
        <line x1="50" y1="27" x2="50" y2="73" strokeDasharray="1.6 1.6" />
        <line x1="30" y1="50" x2="70" y2="50" strokeDasharray="1.6 1.6" />
        <circle cx="50" cy="50" r="1.1" />
      </g>
    </svg>
  );
}

/** 工程实景（3DGS 高斯泼溅呈现） */
export default function Reality() {
  const push = useToastStore((s) => s.push);
  const [roomId, setRoomId] = useState<RealityRoomId>('corridor');
  const [mode, setMode] = useState<ViewMode>('real');
  const [layers, setLayers] = useState<LayerState>({ devices: true, annotations: false, heatmap: false });
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1.08 });
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [version, setVersion] = useState('v3');
  const [compareSplit, setCompareSplit] = useState(50);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [modelReady, setModelReady] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [modelError, setModelError] = useState<string | null>(null);
  const [modelKey, setModelKey] = useState(0);
  const [modelVariant, setModelVariant] = useState<ModelVariantId>('basement');
  const [compareKey, setCompareKey] = useState(0);
  const [beforeReady, setBeforeReady] = useState(false);
  const [beforeProgress, setBeforeProgress] = useState(0);
  const [fps, setFps] = useState(58);
  const [isFull, setIsFull] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [expandedFloors, setExpandedFloors] = useState<string[]>(REALITY_TREE.map((f) => f.floor));

  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const movedRef = useRef(false);
  const splitDragRef = useRef(false);

  const room = ROOM_MAP[roomId];
  const modeMeta = MODES.find((m) => m.key === mode) ?? MODES[0];
  const selected = useMemo(
    () => room.hotspots.find((h) => h.id === selectedHotspotId) ?? null,
    [room, selectedHotspotId],
  );
  const roomDevices = DEVICES.filter((d) => d.room === roomId);
  const roomInspections = INSPECTIONS.filter((i) => i.room === roomId);
  const versionInfo = VERSIONS.find((v) => v.id === version) ?? VERSIONS[VERSIONS.length - 1];
  const currentModel = MODEL_VARIANTS.find((m) => m.id === modelVariant) ?? MODEL_VARIANTS[0];
  /** 以 3DGS 模型为底图的模式 */
  const usingModel = mode === 'model' || mode === 'real' || mode === 'fusion';
  const compareProgress = Math.min(modelProgress, beforeProgress);
  const activeProgress = mode === 'compare' ? compareProgress : usingModel ? modelProgress : progress;
  const modelBusy = mode === 'compare'
    ? !(modelReady && beforeReady) && !modelError
    : usingModel ? !modelReady && !modelError : loading;

  useEffect(() => {
    setLoading(true);
    setProgress(0);
    let value = 0;
    let hideTimer = 0;
    const timer = window.setInterval(() => {
      value = Math.min(100, value + 9 + Math.random() * 15);
      setProgress(Math.round(value));
      if (value >= 100) {
        window.clearInterval(timer);
        hideTimer = window.setTimeout(() => setLoading(false), 360);
      }
    }, 120);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(hideTimer);
    };
  }, [roomId, version]);

  useEffect(() => {
    const timer = window.setInterval(() => setFps(54 + Math.round(Math.random() * 8)), 1600);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onChange = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const changeMode = (next: ViewMode) => {
    const nextUsesModel = next === 'model' || next === 'real' || next === 'fusion';
    // 仅在首次进入模型视口时重新加载，实景 / 融合之间切换不重复下载
    if (nextUsesModel && !usingModel) {
      setModelReady(false);
      setModelProgress(0);
      setModelError(null);
      setModelKey((k) => k + 1);
    }
    // 对比模式：同时加载改造前 / 改造后两套模型
    if (next === 'compare' && mode !== 'compare') {
      setModelReady(false);
      setModelProgress(0);
      setModelError(null);
      setBeforeReady(false);
      setBeforeProgress(0);
      setModelKey((k) => k + 1);
      setCompareKey((k) => k + 1);
    }
    setMode(next);
  };

  const selectRoom = (id: RealityRoomId) => {
    if ((mode === 'model' || mode === 'real' || mode === 'fusion') && id !== 'corridor') {
      setMode('bim');
      push(`已退出 3DGS 实景，切换到${ROOM_MAP[id].name} BIM 视图`, 'info');
    }
    setRoomId(id);
    setSelectedHotspotId(null);
    setTransform({ x: 0, y: 0, scale: 1.08 });
    setActivePreset(null);
  };

  const applyPreset = (preset: ViewPreset) => {
    if ((mode === 'model' || mode === 'real' || mode === 'fusion') && preset.room !== 'corridor') {
      setMode('bim');
      push(`已退出 3DGS 实景，切换到${preset.label}视角`, 'info');
    }
    setRoomId(preset.room);
    setTransform({ x: preset.x, y: preset.y, scale: preset.scale });
    setSelectedHotspotId(null);
    setActivePreset(preset.id);
  };

  const changeVersion = (id: string) => {
    setVersion(id);
    const v = VERSIONS.find((item) => item.id === id);
    if (v) push(`实景版本切换为 ${v.label}（${v.date}）`, 'info');
  };

  const changeModel = (id: ModelVariantId) => {
    setModelVariant(id);
    setModelReady(false);
    setModelProgress(0);
    setModelError(null);
    setModelKey((k) => k + 1);
  };

  const toggleFloor = (floor: string) => {
    setExpandedFloors((prev) => (prev.includes(floor) ? prev.filter((f) => f !== floor) : [...prev, floor]));
  };

  const toggleLayer = (key: keyof LayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetView = () => {
    setTransform({ x: 0, y: 0, scale: 1.08 });
    setActivePreset(null);
  };

  const zoomBy = (delta: number) => {
    setTransform((t) => ({ ...t, scale: clamp(t.scale + delta, 1, 2.8) }));
    setActivePreset(null);
  };

  const toggleFullscreen = () => {
    const el = viewportRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => push('当前浏览器不支持全屏展示，请使用 F11', 'warn'));
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode === 'compare' || usingModel || e.button !== 0) return;
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: transform.x, oy: transform.y };
    movedRef.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) movedRef.current = true;
    const limit = 110 * transform.scale;
    setTransform((t) => ({
      ...t,
      x: clamp(d.ox + dx, -limit, limit),
      y: clamp(d.oy + dy, -limit, limit),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (mode === 'compare' || usingModel) return;
    setTransform((t) => ({ ...t, scale: clamp(t.scale - e.deltaY * 0.0012, 1, 2.8) }));
  };

  const handleViewportClick = () => {
    if (movedRef.current) return;
    setSelectedHotspotId(null);
  };

  const handleSplitDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    splitDragRef.current = true;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSplitMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!splitDragRef.current) return;
    const parent = e.currentTarget.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    setCompareSplit(clamp(((e.clientX - rect.left) / rect.width) * 100, 12, 88));
  };

  const handleSplitUp = () => {
    splitDragRef.current = false;
  };

  const sceneStyle: CSSProperties =
    mode === 'compare'
      ? {}
      : { transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})` };

  /** 热力与设备点位（BIM 模式下随视图缩放，3DGS 模式下固定屏幕尺寸） */
  const renderHotspots = (scaleComp: number) => (
    <>
      {mode !== 'compare' && layers.heatmap && room.hotspots
        .filter((h) => h.status === 'warning' || h.status === 'error')
        .map((h) => (
          <span key={`heat-${h.id}`} className={`re-heat ${HOTSPOT_STATUS_META[h.status].cls}`} style={{ left: `${h.x}%`, top: `${h.y}%` }} />
        ))}

      {mode !== 'compare' && layers.devices && room.hotspots.map((h) => {
        const status = HOTSPOT_STATUS_META[h.status];
        const Icon = KIND_ICON[h.kind];
        return (
          <button
            key={h.id}
            type="button"
            className={`re-hotspot ${status.cls}${selectedHotspotId === h.id ? ' selected' : ''}${layers.annotations ? ' show-label' : ''}${h.x < 30 ? ' label-left' : ''}${h.x > 70 ? ' label-right' : ''}`}
            style={{
              left: `${h.x}%`,
              top: `${h.y}%`,
              transform: `translate(-50%, -50%) scale(${scaleComp})`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedHotspotId(h.id);
            }}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="re-hotspot-label">
              {h.name}
              <em>{status.label}</em>
            </span>
          </button>
        );
      })}
    </>
  );

  return (
    <div className="re-shell">
      {/* ===== 顶部：模式 / 版本 / 全屏 ===== */}
      <div className="re-topbar">
        <div className="re-topbar-left">
          <div className="re-page-title">
            <Eye className="w-4 h-4" />
            工程实景
            <span className="re-tag">3DGS</span>
          </div>
          <span className="re-project">{room.floor} · {room.name}</span>
        </div>

        <div className="re-mode-tabs" role="tablist" aria-label="呈现模式">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={mode === m.key}
              className={`re-mode-tab${mode === m.key ? ' active' : ''}`}
              onClick={() => changeMode(m.key)}
              title={m.hint}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="re-topbar-right">
          <span className="re-scan">采集 {room.scannedAt}</span>
          <span className="re-version-pill">{versionInfo.label}</span>
          <button type="button" className="re-ghost-btn" onClick={toggleFullscreen}>
            {isFull ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFull ? '退出全屏' : '全屏'}
          </button>
        </div>
      </div>

      {/* ===== 主体三栏 ===== */}
      <div className="re-main">
        {/* 左栏：分区树 + 图层 */}
        <aside className="re-side">
          <Panel title="空间分区">
            <div className="re-tree">
              {REALITY_TREE.map((floor) => {
                const open = expandedFloors.includes(floor.floor);
                return (
                  <div key={floor.floor} className="re-tree-floor">
                    <button type="button" className="re-tree-floor-head" onClick={() => toggleFloor(floor.floor)}>
                      {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      <Building2 className="w-3.5 h-3.5" />
                      {floor.floor}
                    </button>
                    {open && floor.rooms.map((id) => {
                      const r = ROOM_MAP[id];
                      const active = roomId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          className={`re-tree-room${active ? ' active' : ''}`}
                          onClick={() => selectRoom(id)}
                        >
                          <span className="re-tree-dot" />
                          <span className="re-tree-name">{r.name}</span>
                          <em>{r.hotspots.length}</em>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="图层控制">
            <div className="re-layers">
              {LAYER_LIST.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`re-layer${layers[item.key] ? ' on' : ''}`}
                  onClick={() => toggleLayer(item.key)}
                >
                  <span className="re-layer-switch" />
                  <span className="re-layer-text">
                    <b>{item.label}</b>
                    <em>{item.desc}</em>
                  </span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="采集信息">
            <div className="re-kv"><span>采集设备</span><b>BLK360 + 无人机补拍</b></div>
            <div className="re-kv"><span>点云规模</span><b>{versionInfo.points} 高斯点</b></div>
            <div className="re-kv"><span>配准基准</span><b>BIM LOD300</b></div>
            <div className="re-kv"><span>存储方式</span><b>内网私有化</b></div>
          </Panel>
        </aside>

        {/* 中栏：三维视口 */}
        <section className="re-viewport-wrap">
          <div
            ref={viewportRef}
            className={`re-viewport${dragging ? ' dragging' : ''}${mode === 'compare' ? ' comparing' : ''}${usingModel ? ' model-mode' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onClick={handleViewportClick}
          >
            {(mode === 'model' || mode === 'real' || mode === 'fusion') && (
              <div className="re-splat-layer">
                <SplatViewer
                  key={modelKey}
                  url={`${import.meta.env.BASE_URL}${currentModel.file}`}
                  cameraPosition={currentModel.camera}
                  cameraLookAt={currentModel.lookAt}
                  onReady={() => {
                    setModelReady(true);
                    setModelError(null);
                  }}
                  onProgress={(p) => setModelProgress(p)}
                  onError={(message) => {
                    setModelError(message);
                    push('3DGS 模型加载失败，请检查模型文件或 WebGL 环境', 'warn');
                  }}
                />
              </div>
            )}

            {mode === 'bim' && (
            <div className="re-scene" style={sceneStyle}>
              <div className="re-bim-canvas">
                <BimWireframe />
                <div className="re-bim-badge">BIM LOD300 · 结构与设备语义层</div>
              </div>

              {renderHotspots(1 / transform.scale)}
            </div>
            )}

            {/* 对比：改造前 / 改造后两套 3D 模型，滑块分屏 */}
            {mode === 'compare' && (
              <div className="re-compare">
                <div className="re-splat-layer">
                  <SplatViewer
                    key={`after-${compareKey}`}
                    url={`${import.meta.env.BASE_URL}models/basement.splat`}
                    cameraPosition={COMPARE_CAMERA}
                    cameraLookAt={COMPARE_LOOKAT}
                    onReady={() => {
                      setModelReady(true);
                      setModelError(null);
                    }}
                    onProgress={(p) => setModelProgress(p)}
                    onError={(message) => setModelError(message)}
                  />
                </div>
                <div className="re-splat-layer re-splat-clip" style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}>
                  <SplatViewer
                    key={`before-${compareKey}`}
                    url={`${import.meta.env.BASE_URL}${BEFORE_MODEL.file}`}
                    cameraPosition={COMPARE_CAMERA}
                    cameraLookAt={COMPARE_LOOKAT}
                    onReady={() => {
                      setBeforeReady(true);
                      setModelError(null);
                    }}
                    onProgress={(p) => setBeforeProgress(p)}
                    onError={(message) => setModelError(message)}
                  />
                </div>
                <span className="re-compare-tag left">改造前 · 毛坯</span>
                <span className="re-compare-tag right">改造后 · 停车场</span>
                <div
                  className="re-compare-handle"
                  style={{ left: `${compareSplit}%` }}
                  onPointerDown={handleSplitDown}
                  onPointerMove={handleSplitMove}
                  onPointerUp={handleSplitUp}
                  onPointerCancel={handleSplitUp}
                >
                  <span className="re-compare-knob"><Move className="w-3.5 h-3.5" /></span>
                </div>
              </div>
            )}

            {/* 实景 / 融合：3DGS 模型作为底图，点位悬浮其上 */}
            {(mode === 'real' || mode === 'fusion') && (
              <div className="re-overlay">
                {mode === 'fusion' && (
                  <div className="re-bim-lines">
                    <BimWireframe faint />
                  </div>
                )}
                {renderHotspots(1)}
              </div>
            )}

            {/* 模型切换 */}
            {usingModel && (
              <div className="re-model-switch">
                <span>示例模型</span>
                {MODEL_VARIANTS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={modelVariant === v.id ? 'active' : ''}
                    onClick={() => changeModel(v.id)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}

            {/* 视口左上角信息 */}
            <div className="re-view-badges">
              <span className="re-badge primary">
                {mode === 'compare'
                  ? '3D 模型对比 · 改造前 / 改造后'
                  : usingModel ? `3DGS 模型 · ${currentModel.points} 高斯点` : `3DGS · ${room.points} 高斯点`}
              </span>
              <span className="re-badge">{mode === 'compare' ? '地下室整体' : usingModel ? currentModel.label : `${modeMeta.label}模式`}</span>
              <span className="re-badge ghost">{modeMeta.hint}</span>
            </div>

            {/* 小地图 */}
            <div className="re-minimap">
              <div className="re-minimap-head"><Compass className="w-3 h-3" /> 平面导航</div>
              <svg viewBox="0 0 140 88">
                <rect
                  x="10" y="10" width="80" height="28" rx="2"
                  className={roomId === 'corridor' ? 'active' : ''}
                  onClick={() => selectRoom('corridor')}
                />
                <rect
                  x="98" y="10" width="32" height="28" rx="2"
                  className={roomId === 'filtration' ? 'active' : ''}
                  onClick={() => selectRoom('filtration')}
                />
                <rect
                  x="34" y="50" width="80" height="28" rx="2"
                  className={roomId === 'convert' ? 'active' : ''}
                  onClick={() => selectRoom('convert')}
                />
                <text x="14" y="27">主通道</text>
                <text x="101" y="27">滤毒</text>
                <text x="38" y="67">转换段</text>
                <circle cx={MINI_DOT[roomId].x} cy={MINI_DOT[roomId].y} r="3.6" className="re-mini-dot" />
              </svg>
            </div>

            <div className="re-viewport-hint">
              {mode === 'compare'
                ? '拖动中间滑块 · 对比改造前 / 改造后的三维模型'
                : usingModel
                  ? '左键旋转 · 滚轮缩放 · 右键平移 · 切换示例模型'
                  : '拖拽平移 · 滚轮缩放 · 点击点位查看业务详情'}
            </div>

            {/* 加载遮罩 */}
            {modelBusy && (
              <div className="re-loading">
                <div className="re-loading-card">
                  <div className="re-loading-title">
                    <Layers className="w-4 h-4" />
                    {usingModel || mode === 'compare' ? '3DGS 模型加载' : '3DGS 高斯泼溅流式加载'}
                  </div>
                  <div className="re-loading-sub">
                    {mode === 'compare'
                      ? '改造前 · 毛坯 / 改造后 · 停车场'
                      : usingModel ? `${currentModel.label} · 可交互实景点云模型` : `${room.floor} · ${room.name} · ${modeMeta.label}模式`}
                  </div>
                  <div className="re-loading-bar">
                    <i style={{ width: `${activeProgress}%` }} />
                  </div>
                  <div className="re-loading-meta">
                    <span>
                      {usingModel || mode === 'compare'
                        ? `模型下载与解析 ${activeProgress}%`
                        : `分块重建 ${Math.min(18, Math.round((progress / 100) * 18))} / 18`}
                    </span>
                    <b>{activeProgress}%</b>
                  </div>
                </div>
              </div>
            )}

            {(usingModel || mode === 'compare') && modelError && (
              <div className="re-model-error">
                <AlertTriangle className="w-5 h-5" />
                <div>3DGS 模型加载失败</div>
                <span>{modelError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setModelReady(false);
                    setModelProgress(0);
                    setModelError(null);
                    setModelKey((k) => k + 1);
                  }}
                >
                  重新加载
                </button>
              </div>
            )}
          </div>

          {/* 底部：视角预设 / 工具 / 时间轴 */}
          <div className="re-viewbar">
            <div className="re-presets">
              <span className="re-viewbar-label"><MapPin className="w-3.5 h-3.5" /> 视角预设</span>
              {VIEW_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`re-chip${activePreset === p.id ? ' active' : ''}`}
                  onClick={() => applyPreset(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="re-tools">
              <button type="button" className="re-tool" onClick={() => push('测量工具已开启：在视口中拖拽绘制测量线', 'info')}>
                <Ruler className="w-3.5 h-3.5" /> 测量
              </button>
              <button type="button" className="re-tool" onClick={() => push('标注工具已开启：点击视口添加业务标注', 'info')}>
                <PenLine className="w-3.5 h-3.5" /> 标注
              </button>
              <button type="button" className="re-tool" onClick={resetView}>
                <RotateCcw className="w-3.5 h-3.5" /> 复位
              </button>
              <div className="re-zoom">
                <button type="button" onClick={() => zoomBy(-0.15)} aria-label="缩小">−</button>
                <span>{Math.round(transform.scale * 100)}%</span>
                <button type="button" onClick={() => zoomBy(0.15)} aria-label="放大">+</button>
              </div>
            </div>
          </div>

          <div className="re-timeline">
            <span className="re-timeline-label"><Clock3 className="w-3.5 h-3.5" /> 实景采集时间轴</span>
            <div className="re-timeline-track">
              <span className="re-timeline-rail" />
              {VERSIONS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`re-tick${v.id === version ? ' active' : ''}`}
                  onClick={() => changeVersion(v.id)}
                >
                  <i />
                  <b>{v.label.split(' · ')[0]}</b>
                  <em>{v.date.slice(5)}</em>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 右栏：业务面板 */}
        <aside className="re-side re-side-right">
          {selected ? (
            <>
              <Panel title="点位详情">
                <div className="re-detail-head">
                  <span className={`re-detail-icon ${HOTSPOT_STATUS_META[selected.status].cls}`}>
                    {(() => {
                      const Icon = KIND_ICON[selected.kind];
                      return <Icon className="w-4 h-4" />;
                    })()}
                  </span>
                  <div className="re-detail-title">
                    <div className="re-detail-name">{selected.name}</div>
                    <div className="re-detail-sub">{HOTSPOT_KIND_META[selected.kind].label} · {selected.code}</div>
                  </div>
                  <span
                    className="re-status-pill"
                    style={{ color: HOTSPOT_STATUS_META[selected.status].color, borderColor: HOTSPOT_STATUS_META[selected.status].color }}
                  >
                    {HOTSPOT_STATUS_META[selected.status].label}
                  </span>
                </div>
                <div className="re-kv"><span>最近检查</span><b>{selected.lastCheck}</b></div>
                {selected.workorder && <div className="re-kv"><span>关联工单</span><b className="warn">{selected.workorder}</b></div>}
                <p className="re-detail-desc">{selected.detail}</p>
                {selected.status !== 'normal' && (
                  <div className="re-alert">
                    <AlertTriangle className="w-3.5 h-3.5" /> 该点位存在异常，建议纳入近期处置计划。
                  </div>
                )}
                <div className="re-detail-actions">
                  <button type="button" onClick={() => push(`已打开设备台账：${selected.code}`, 'info')}>查看台账</button>
                  <button type="button" className="primary" onClick={() => push(`巡检任务已派发：${selected.name}`, 'success')}>派发巡检</button>
                </div>
                <button type="button" className="re-back" onClick={() => setSelectedHotspotId(null)}>返回空间概览</button>
              </Panel>

              <Panel title="空间位置">
                <div className="re-kv"><span>所在分区</span><b>{room.floor} · {room.name}</b></div>
                <div className="re-kv"><span>归一化坐标</span><b>{selected.x.toFixed(1)} / {selected.y.toFixed(1)}</b></div>
                <div className="re-kv"><span>点选方式</span><b>BIM 碰撞体（不可见）</b></div>
                <div className="re-kv"><span>显示层</span><b>3DGS 高斯泼溅</b></div>
              </Panel>
            </>
          ) : (
            <>
              <Panel title="空间概览">
                <div className="re-kv"><span>所在楼层</span><b>{room.floor}</b></div>
                <div className="re-kv"><span>建筑面积</span><b>{room.area}</b></div>
                <div className="re-kv"><span>净高</span><b>{room.clearHeight}</b></div>
                <div className="re-kv"><span>高斯点数</span><b>{mode === 'model' ? `${currentModel.points}（模型）` : room.points}</b></div>
                <div className="re-kv"><span>采集时间</span><b>{room.scannedAt}</b></div>
                <p className="re-room-desc">{room.desc}</p>
              </Panel>

              <Panel title={`设备台账 · ${roomDevices.length}`}>
                <div className="re-device-list">
                  {roomDevices.map((d) => (
                    <button key={d.id} type="button" className="re-device" onClick={() => setSelectedHotspotId(d.hotspotId)}>
                      <span className={`re-dot ${HOTSPOT_STATUS_META[d.status].cls}`} />
                      <span className="re-device-main">
                        <span className="re-device-name">{d.name}</span>
                        <span className="re-device-meta">{d.code} · {d.metric}</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </Panel>

              {roomId === 'convert' && (
                <Panel title="转换构件">
                  {CONVERT_COMPONENTS.map((c) => (
                    <div key={c.id} className="re-comp">
                      <div className="re-comp-head"><span>{c.name}</span><b>{c.readiness}%</b></div>
                      <div className="re-comp-bar"><i style={{ width: `${c.readiness}%` }} /></div>
                      <div className="re-comp-meta">{c.spec} · {c.qty} {c.unit} · {c.lastCheck}</div>
                    </div>
                  ))}
                </Panel>
              )}

              <Panel title="最近巡检">
                {roomInspections.length === 0 && <div className="re-empty">暂无该分区巡检记录</div>}
                {roomInspections.map((i) => (
                  <div key={i.id} className="re-inspect">
                    <span className={`re-inspect-dot ${i.result}`} />
                    <div className="re-inspect-body">
                      <div className="re-inspect-head"><b>{i.inspector}</b><em>{i.date}</em></div>
                      <div className="re-inspect-note">{i.note}</div>
                    </div>
                  </div>
                ))}
              </Panel>
            </>
          )}
        </aside>
      </div>

      {/* ===== 状态栏 ===== */}
      <div className="re-statusbar">
        <span className="re-status-item"><Activity className="w-3.5 h-3.5" /> 渲染 {fps} FPS</span>
        <span className="re-status-item"><Gauge className="w-3.5 h-3.5" /> LOD 2 · {mode === 'model' ? currentModel.points : room.points} 高斯点</span>
        <span className="re-status-item"><Box className="w-3.5 h-3.5" /> 分块 18 / 18 已加载</span>
        <span className="re-status-item"><ShieldCheck className="w-3.5 h-3.5" /> 配准误差 1.8 cm</span>
        <span className="re-status-item"><MapPin className="w-3.5 h-3.5" /> CGCS2000 · 104.06E / 30.57N</span>
        <span className="re-status-item ok"><CheckCircle2 className="w-3.5 h-3.5" /> 私有化部署 · 数据不出内网</span>
      </div>
    </div>
  );
}
