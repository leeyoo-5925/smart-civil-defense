import { useState, useMemo, useCallback } from 'react';
import {
  PenTool,
  Box,
  PlusSquare,
  Hammer,
  Undo2,
  Redo2,
  BarChart3,
  Activity,
  GitCompare,
  Star,
  X,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Building2,
  ShieldCheck,
  CalendarClock,
  Layers,
  Eye,
  EyeOff,
  MapPin,
  Target,
} from 'lucide-react';
import {
  PLAN_TABS,
  PLAN_A_COSTS,
  PLAN_A_TOTAL,
  PLAN_A_IMPACT,
  PLAN_B_COSTS,
  PLAN_B_TOTAL,
  PLAN_B_IMPACT,
  PLAN_C_COSTS,
  PLAN_C_TOTAL,
  PLAN_C_IMPACT,
  COMPARISON_ROWS,
  TOOL_TABS,
  RENOVATION_TARGET,
  PLAN_META,
  REVIEW_STATUS_MAP,
  PLAN_PHASES,
  PLAN_MILESTONES,
  PHASE_COLORS,
} from '@/data/mock/renovation';
import type { CostItem, ImpactItem, PlanMeta, PhaseItem } from '@/data/mock/renovation';
import { useToastStore } from '@/store/toastStore';
import ModelViewer, { type Annotation } from '@/components/ui/ModelViewer';

// ============================================================
// 方案A 标注 — 平衡优化（5 改造区）
// group: add / replace / upgrade / remove / keep
// ============================================================
const ANNOTATIONS_A: Annotation[] = [
  { id: 'a1', kind: 'area', group: 'add', points: [[0.05, 0.05, 0.72], [0.05, 0.35, 0.72], [0.25, 0.35, 0.72], [0.25, 0.05, 0.72]], color: '#10b981', label: '[新增] 防护单元' },
  { id: 'a1m', kind: 'label', group: 'add', anchor: [0.15, 0.2, 0.72], text: '+', color: '#10b981' },
  { id: 'a2', kind: 'area', group: 'replace', points: [[0.28, 0.05, 0.72], [0.28, 0.35, 0.72], [0.52, 0.35, 0.72], [0.52, 0.05, 0.72]], color: '#f59e0b', label: '[替换] 密闭门' },
  { id: 'a2m', kind: 'label', group: 'replace', anchor: [0.4, 0.2, 0.72], text: '!', color: '#f59e0b' },
  { id: 'a3', kind: 'area', group: 'upgrade', points: [[0.55, 0.05, 0.72], [0.55, 0.35, 0.72], [0.75, 0.35, 0.72], [0.75, 0.05, 0.72]], color: '#00d4ff', label: '[升级] 通风系统' },
  { id: 'a3m', kind: 'label', group: 'upgrade', anchor: [0.65, 0.2, 0.72], text: '↑', color: '#00d4ff' },
  { id: 'a4', kind: 'area', group: 'remove', points: [[0.05, 0.0, 0.25], [0.05, 0.0, 0.5], [0.35, 0.0, 0.5], [0.35, 0.0, 0.25]], color: '#ef4444', label: '[拆除] 旧隔墙' },
  { id: 'a4m', kind: 'label', group: 'remove', anchor: [0.2, 0.0, 0.38], text: '-', color: '#ef4444' },
  { id: 'a5', kind: 'area', group: 'keep', points: [[0.4, 0.0, 0.25], [0.4, 0.0, 0.5], [0.75, 0.0, 0.5], [0.75, 0.0, 0.25]], color: '#6366f1', label: '[保留] 原有结构' },
];

// ============================================================
// 方案B 标注 — 最高防护（8 改造区，覆盖更大）
// ============================================================
const ANNOTATIONS_B: Annotation[] = [
  // 前墙 - 全面升级
  { id: 'b1', kind: 'area', group: 'add', points: [[0.05, 0.05, 0.72], [0.05, 0.4, 0.72], [0.2, 0.4, 0.72], [0.2, 0.05, 0.72]], color: '#10b981', label: '[新增] 排风井' },
  { id: 'b1m', kind: 'label', group: 'add', anchor: [0.12, 0.22, 0.72], text: '+', color: '#10b981' },
  { id: 'b2', kind: 'area', group: 'add', points: [[0.22, 0.05, 0.72], [0.22, 0.4, 0.72], [0.42, 0.4, 0.72], [0.42, 0.05, 0.72]], color: '#10b981', label: '[新增] 滤毒室' },
  { id: 'b2m', kind: 'label', group: 'add', anchor: [0.32, 0.22, 0.72], text: '+', color: '#10b981' },
  { id: 'b3', kind: 'area', group: 'replace', points: [[0.45, 0.05, 0.72], [0.45, 0.4, 0.72], [0.62, 0.4, 0.72], [0.62, 0.05, 0.72]], color: '#f59e0b', label: '[替换] 密闭门组' },
  { id: 'b3m', kind: 'label', group: 'replace', anchor: [0.53, 0.22, 0.72], text: '!', color: '#f59e0b' },
  { id: 'b4', kind: 'area', group: 'upgrade', points: [[0.65, 0.05, 0.72], [0.65, 0.4, 0.72], [0.85, 0.4, 0.72], [0.85, 0.05, 0.72]], color: '#00d4ff', label: '[升级] 通风系统' },
  { id: 'b4m', kind: 'label', group: 'upgrade', anchor: [0.75, 0.22, 0.72], text: '↑', color: '#00d4ff' },
  // 地面 - 大范围加固
  { id: 'b5', kind: 'area', group: 'remove', points: [[0.02, 0.0, 0.15], [0.02, 0.0, 0.55], [0.3, 0.0, 0.55], [0.3, 0.0, 0.15]], color: '#ef4444', label: '[拆除] 全部旧隔墙' },
  { id: 'b5m', kind: 'label', group: 'remove', anchor: [0.16, 0.0, 0.35], text: '-', color: '#ef4444' },
  { id: 'b6', kind: 'area', group: 'keep', points: [[0.32, 0.0, 0.15], [0.32, 0.0, 0.55], [0.6, 0.0, 0.55], [0.6, 0.0, 0.15]], color: '#8b5cf6', label: '[加固] 地面结构' },
  { id: 'b6m', kind: 'label', group: 'keep', anchor: [0.46, 0.0, 0.35], text: '◆', color: '#8b5cf6' },
  { id: 'b7', kind: 'area', group: 'add', points: [[0.62, 0.0, 0.15], [0.62, 0.0, 0.55], [0.88, 0.0, 0.55], [0.88, 0.0, 0.15]], color: '#10b981', label: '[新增] 屏蔽区' },
  { id: 'b7m', kind: 'label', group: 'add', anchor: [0.75, 0.0, 0.35], text: '+', color: '#10b981' },
  { id: 'b8', kind: 'area', group: 'replace', points: [[0.5, 0.0, 0.7], [0.5, 0.0, 0.95], [0.8, 0.0, 0.95], [0.8, 0.0, 0.7]], color: '#f59e0b', label: '[替换] 管线系统' },
  { id: 'b8m', kind: 'label', group: 'replace', anchor: [0.65, 0.0, 0.82], text: '!', color: '#f59e0b' },
];

// ============================================================
// 方案C 标注 — 成本最小（3 改造区，局部加固）
// ============================================================
const ANNOTATIONS_C: Annotation[] = [
  { id: 'c1', kind: 'area', group: 'keep', points: [[0.15, 0.05, 0.72], [0.15, 0.35, 0.72], [0.35, 0.35, 0.72], [0.35, 0.05, 0.72]], color: '#8b5cf6', label: '[加固] 前墙局部' },
  { id: 'c1m', kind: 'label', group: 'keep', anchor: [0.25, 0.2, 0.72], text: '◆', color: '#8b5cf6' },
  { id: 'c2', kind: 'area', group: 'replace', points: [[0.4, 0.05, 0.72], [0.4, 0.35, 0.72], [0.6, 0.35, 0.72], [0.6, 0.05, 0.72]], color: '#f59e0b', label: '[替换] 关键密闭门' },
  { id: 'c2m', kind: 'label', group: 'replace', anchor: [0.5, 0.2, 0.72], text: '!', color: '#f59e0b' },
  { id: 'c3', kind: 'area', group: 'keep', points: [[0.1, 0.0, 0.3], [0.1, 0.0, 0.5], [0.5, 0.0, 0.5], [0.5, 0.0, 0.3]], color: '#6366f1', label: '[保留+修补] 地面' },
  { id: 'c3m', kind: 'label', group: 'keep', anchor: [0.3, 0.0, 0.4], text: '◆', color: '#6366f1' },
];

// ============================================================
// 方案数据映射
// ============================================================
interface PlanData {
  annotations: Annotation[];
  costs: CostItem[];
  total: string;
  impact: ImpactItem[];
  subtitle: string;
}

const PLAN_DATA: Record<string, PlanData> = {
  A: {
    annotations: ANNOTATIONS_A,
    costs: PLAN_A_COSTS,
    total: PLAN_A_TOTAL,
    impact: PLAN_A_IMPACT,
    subtitle: '方案A V1.2',
  },
  B: {
    annotations: ANNOTATIONS_B,
    costs: PLAN_B_COSTS,
    total: PLAN_B_TOTAL,
    impact: PLAN_B_IMPACT,
    subtitle: '方案B V2.0',
  },
  C: {
    annotations: ANNOTATIONS_C,
    costs: PLAN_C_COSTS,
    total: PLAN_C_TOTAL,
    impact: PLAN_C_IMPACT,
    subtitle: '方案C V1.1',
  },
};

// ============================================================
// 图层开关配置（3D 标注分组显隐）
// ============================================================
const LAYER_CONFIG: { key: string; label: string; color: string; desc: string }[] = [
  { key: 'add', label: '新增', color: '#10b981', desc: '新增结构/设施' },
  { key: 'replace', label: '替换', color: '#f59e0b', desc: '替换构件' },
  { key: 'upgrade', label: '升级', color: '#00d4ff', desc: '系统升级' },
  { key: 'remove', label: '拆除', color: '#ef4444', desc: '拆除部位' },
  { key: 'keep', label: '保留', color: '#6366f1', desc: '保留/加固' },
];

export default function RenovationSimulation() {
  const [activeTab, setActiveTab] = useState('A');
  const [activeTool, setActiveTool] = useState('reinforce');
  const [modelReady, setModelReady] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [hiddenLayers, setHiddenLayers] = useState<string[]>([]);
  // 改造前/后一键切换
  const [viewMode, setViewMode] = useState<'before' | 'after'>('after');
  const push = useToastStore((s) => s.push);

  const planData = useMemo(() => PLAN_DATA[activeTab], [activeTab]);
  const planMeta: PlanMeta = useMemo(() => PLAN_META[activeTab] ?? PLAN_META.A, [activeTab]);
  const phases: PhaseItem[] = PLAN_PHASES[activeTab] ?? PLAN_PHASES.A;
  const ALL_LAYERS = useMemo(() => LAYER_CONFIG.map((l) => l.key), []);
  // 改造前视图：隐藏全部改造图层；改造后视图：仅按用户图层开关隐藏
  const viewHidden = viewMode === 'before' ? ALL_LAYERS : hiddenLayers;

  /** 图层开关：切换标注分组显隐 */
  const toggleLayer = useCallback((key: string) => {
    setHiddenLayers((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);

  /** 视角控制（复用 ModelViewer 的事件接口） */
  const handleZoomIn = useCallback(() => window.dispatchEvent(new CustomEvent('twin-zoom-in')), []);
  const handleZoomOut = useCallback(() => window.dispatchEvent(new CustomEvent('twin-zoom-out')), []);
  const handleResetView = useCallback(() => window.dispatchEvent(new CustomEvent('twin-reset-view')), []);

  /** 选择工具时记录一次编辑动作（模拟在 3D 模型上绘制标注） */
  const handleToolSelect = useCallback(
    (toolId: string, toolLabel: string) => {
      const actionDesc = `添加「${toolLabel}」标注`;
      setHistory((prev) => [...prev, actionDesc]);
      setRedoStack([]);
      setActiveTool(toolId);
      push(`已选择: ${toolLabel}`);
    },
    [push]
  );

  /** 撤销 */
  const handleUndo = useCallback(() => {
    if (history.length === 0) {
      push('没有可撤销的操作', 'warn');
      return;
    }
    const lastAction = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, lastAction]);
    push(`已撤销: ${lastAction}`, 'info');
  }, [history, push]);

  /** 重做 */
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) {
      push('没有可重做的操作', 'warn');
      return;
    }
    const nextAction = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setHistory((prev) => [...prev, nextAction]);
    push(`已重做: ${nextAction}`, 'info');
  }, [redoStack, push]);

  /** 在对比弹窗中应用某方案 */
  const handleApplyPlan = useCallback(
    (planId: string) => {
      setActiveTab(planId);
      setShowCompareModal(false);
      const tab = PLAN_TABS.find((t) => t.id === planId);
      if (tab) push(`已切换至 ${tab.label} ${tab.version}`, 'success');
    },
    [push]
  );

  return (
    <div className="flex flex-col h-full bg-background">
      {/* 目标工程上下文 */}
      <section className="rnv-ctx">
        <div className="rnv-ctx-main">
          <div className="rnv-ctx-icon"><Building2 className="w-5 h-5" /></div>
          <div className="rnv-ctx-info">
            <div className="rnv-ctx-title">
              {RENOVATION_TARGET.name}
              <span className="mono rnv-ctx-code">{RENOVATION_TARGET.code}</span>
              <span className="rnv-ctx-region"><MapPin className="w-3 h-3" />{RENOVATION_TARGET.region}</span>
            </div>
            <div className="rnv-ctx-sub">
              健康指数 <b className="mono" style={{ color: 'var(--zhfr-state-warning)' }}>{RENOVATION_TARGET.health}</b> · {RENOVATION_TARGET.healthLabel}
              <span className="rnv-ctx-sep" />
              掩蔽面积 <b className="mono">{RENOVATION_TARGET.area}</b>
              <span className="rnv-ctx-sep" />
              投用 <b className="mono">{RENOVATION_TARGET.age}</b>
            </div>
          </div>
          <div className="rnv-ctx-arrow" />
          <div className="rnv-ctx-target">
            <span className="rnv-ctx-target-lbl">改造目标</span>
            <span className="mono rnv-ctx-level">{RENOVATION_TARGET.level}</span>
            <span className="rnv-ctx-target-arrow">→</span>
            <span className="mono rnv-ctx-level" style={{ color: 'var(--zhfr-primary)' }}>{RENOVATION_TARGET.targetLevel}</span>
          </div>
        </div>
        <div className="rnv-ctx-meta">
          <div className="rnv-ctx-meta-item">
            <span className="lbl"><ShieldCheck className="w-3.5 h-3.5" /> 方案状态</span>
            <span className={`rnv-review ${planMeta.status}`}>{REVIEW_STATUS_MAP[planMeta.status]}</span>
          </div>
          <div className="rnv-ctx-meta-item">
            <span className="lbl"><CalendarClock className="w-3.5 h-3.5" /> 施工周期</span>
            <span className="mono val">{planMeta.duration}</span>
          </div>
          <div className="rnv-ctx-meta-item">
            <span className="lbl"><Target className="w-3.5 h-3.5" /> 改造区</span>
            <span className="mono val">{planMeta.zones} 处</span>
          </div>
          <div className="rnv-ctx-meta-item wide">
            <span className="lbl"><CalendarClock className="w-3.5 h-3.5" /> 施工窗口</span>
            <span className="val">{planMeta.window}</span>
          </div>
        </div>
      </section>

      {/* Plan Switch Tabs */}
      <nav className="flex items-center gap-3 px-5 py-3 border-b border-border bg-card">
        {PLAN_TABS.map((tab) => {
          const meta = PLAN_META[tab.id];
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                push(`已切换至 ${tab.label} ${tab.version}`);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all ${
                activeTab === tab.id
                  ? 'border-primary text-primary bg-primary/10'
                  : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground'
              }`}
            >
              {tab.label}
              <span className="text-xs opacity-70">{tab.version}</span>
              <span className={`rnv-review rnv-review-sm ${meta?.status ?? 'draft'}`}>
                {REVIEW_STATUS_MAP[(meta?.status ?? 'draft') as keyof typeof REVIEW_STATUS_MAP]}
              </span>
            </button>
          );
        })}
        <button
          onClick={() => setShowCompareModal(true)}
          className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
        >
          <GitCompare className="w-4 h-4" />
          多方案对比
        </button>
      </nav>

      {/* Main Stage */}
      <div className="flex-1 grid grid-cols-[1fr_360px] gap-4 p-4 min-h-0 overflow-hidden">
        {/* Center: 3D Viewport */}
        <article className="panel flex flex-col min-h-0">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border flex-wrap">
            {TOOL_TABS.map((tool) => {
              const Icon =
                tool.icon === 'pen-tool'
                  ? PenTool
                  : tool.icon === 'box'
                    ? Box
                    : tool.icon === 'plus-square'
                      ? PlusSquare
                      : Hammer;
              return (
                <button
                  key={tool.id}
                  onClick={() => handleToolSelect(tool.id, tool.label)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-all ${
                    activeTool === tool.id
                      ? 'border-primary text-primary bg-primary/10'
                      : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tool.label}
                </button>
              );
            })}
            <div className="flex-1" />
            {/* 改造前/后一键切换 */}
            <div className="rnv-viewseg" role="group" aria-label="改造前/后视图">
              {(['before', 'after'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={viewMode === m ? 'active' : ''}
                  onClick={() => setViewMode(m)}
                >
                  {m === 'before' ? '改造前' : '改造后'}
                </button>
              ))}
            </div>
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-all ${
                history.length === 0
                  ? 'border-border bg-card text-muted-foreground/40 cursor-not-allowed'
                  : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground'
              }`}
            >
              <Undo2 className="w-4 h-4" />
              撤销
              {history.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] leading-none">
                  {history.length}
                </span>
              )}
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-all ${
                redoStack.length === 0
                  ? 'border-border bg-card text-muted-foreground/40 cursor-not-allowed'
                  : 'border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground'
              }`}
            >
              <Redo2 className="w-4 h-4" />
              重做
              {redoStack.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] leading-none">
                  {redoStack.length}
                </span>
              )}
            </button>
          </div>
          <div className="flex-1 min-h-0 relative">
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 relative min-h-0 overflow-hidden">
                <ModelViewer
                  key={activeTab}
                  modelUrl={`${import.meta.env.BASE_URL}assets/renovation-model.glb`}
                  className="w-full h-full"
                  annotations={planData.annotations}
                  hiddenGroups={viewHidden}
                  sceneBg={0xeef0f2}
                  gridColor={0xccd4dc}
                  fogColor={0xeef0f2}
                  onReady={() => setModelReady(true)}
                />
                {/* 图层开关浮层 */}
                <div className="rnv-layers">
                  <div className="rnv-layers-title"><Layers className="w-3.5 h-3.5" /> 改造图层</div>
                  {LAYER_CONFIG.map((ly) => {
                    const off = hiddenLayers.includes(ly.key);
                    return (
                      <button
                        key={ly.key}
                        onClick={() => toggleLayer(ly.key)}
                        className={`rnv-layer-btn ${off ? 'off' : ''}`}
                        title={ly.desc}
                      >
                        <span className="rnv-layer-dot" style={{ background: ly.color }} />
                        {ly.label}
                        {off ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center justify-center gap-2 px-3 py-2 text-xs text-muted-foreground border-t border-border">
                <Box className="w-4 h-4" />
                <span className="font-mono">
                  3D 改造前后视口 · {planData.subtitle}
                  {modelReady ? '' : ' (模型加载中...)'}
                </span>
                <span className="flex-1" />
                <span className="mono rnv-status">
                  {planMeta.zones} 处改造区 · {viewMode === 'before' ? '改造前' : '改造后'} · 已隐藏 {viewHidden.length} 层
                </span>
                <button onClick={handleZoomIn} className="rnv-view-btn" title="放大"><ZoomIn className="w-4 h-4" /></button>
                <button onClick={handleZoomOut} className="rnv-view-btn" title="缩小"><ZoomOut className="w-4 h-4" /></button>
                <button onClick={handleResetView} className="rnv-view-btn" title="重置视角"><RotateCcw className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        </article>

        {/* Right: Cost Analysis + Impact Assessment */}
        <aside className="flex flex-col gap-4 min-w-0 overflow-y-auto">
          <div className="panel">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              成本分析
            </h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="text-left pb-2 font-normal">成本项</th>
                  <th className="text-right pb-2 font-normal">金额</th>
                  <th className="text-right pb-2 font-normal">占比</th>
                </tr>
              </thead>
              <tbody>
                {planData.costs.map((item) => (
                  <tr key={item.label} className="border-t border-border">
                    <td className="py-2 text-foreground">{item.label}</td>
                    <td className="py-2 text-right font-mono">{item.amount}</td>
                    <td className="py-2 text-right font-mono">{item.ratio}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border">
                  <td className="py-2 font-semibold">估算总投资</td>
                  <td className="py-2 text-right font-bold text-primary">{planData.total}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
            {/* 费用构成占比条 */}
            <div className="rnv-cost">
              <div className="rnv-cost-title">费用构成占比</div>
              <div className="rnv-cost-bar">
                {planData.costs.map((item, idx) => {
                  const colors = ['#00d4ff', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1'];
                  const pct = parseFloat(item.ratio) || 0;
                  return (
                    <span key={idx} className="rnv-cost-seg" style={{ width: `${pct}%`, background: colors[idx % colors.length] }} title={`${item.label} ${item.ratio}`} />
                  );
                })}
              </div>
              <div className="rnv-cost-legend">
                {planData.costs.map((item, idx) => {
                  const colors = ['#00d4ff', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1'];
                  return (
                    <span key={idx} className="rnv-cost-legend-item">
                      <span className="rnv-cost-dot" style={{ background: colors[idx % colors.length] }} />
                      {item.label} <b className="mono">{item.ratio}</b>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* P-05 施工阶段排期（横道图） */}
          <div className="panel">
            <h2 className="text-sm font-semibold mb-1 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-primary" />
              施工阶段排期
            </h2>
            <p className="text-xs text-muted-foreground mb-3">
              周期 {planMeta.duration} · 窗口 {planMeta.window}
            </p>
            <div className="rnv-gantt">
              {phases.map((ph, idx) => {
                const color = PHASE_COLORS[idx % PHASE_COLORS.length];
                return (
                  <div key={ph.key} className="rnv-gantt-row">
                    <span className="rnv-gantt-label">{ph.label}</span>
                    <div className="rnv-gantt-track">
                      <div
                        className={`rnv-gantt-bar ${ph.status}`}
                        style={{ left: `${ph.start}%`, width: `${ph.end - ph.start}%`, background: ph.status === 'todo' ? 'transparent' : color }}
                      >
                        {ph.remark === '本阶段' && <i className="rnv-gantt-now">◢ 本阶段</i>}
                      </div>
                    </div>
                    <span className="rnv-gantt-pct">{ph.end}%</span>
                  </div>
                );
              })}
              {/* 里程碑 */}
              <div className="rnv-gantt-ms">
                {PLAN_MILESTONES.map((m) => (
                  <span
                    key={m.key}
                    className={`rnv-ms ${m.state}`}
                    style={{ left: `${m.pos}%` }}
                    title={m.label}
                  >
                    <span className="rnv-ms-dot" />
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              影响评估
            </h2>
            <ul className="flex flex-col gap-3">
              {planData.impact.map((item, idx) => (
                <li key={`${activeTab}-${idx}`} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-muted">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      item.type === 'positive'
                        ? 'bg-state-success shadow-[0_0_6px_#10b981]'
                        : 'bg-state-warning shadow-[0_0_6px_#f59e0b]'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-foreground">{item.title}</div>
                    <div className="text-xs text-muted-foreground">{item.description}</div>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${
                      item.badge === 'success'
                        ? 'bg-state-success/15 text-state-success border border-state-success/30'
                        : 'bg-state-warning/15 text-state-warning border border-state-warning/30'
                    }`}
                  >
                    {item.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 改造目标达成度 */}
          <div className="panel">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              改造目标达成度
            </h2>
            <div className="rnv-ach">
              {planMeta.achievements.map((a, idx) => {
                const colors = ['#00d4ff', '#10b981', '#f59e0b', '#8b5cf6'];
                const color = colors[idx % colors.length];
                return (
                  <div key={a.label} className="rnv-ach-item">
                    <div className="rnv-ach-head">
                      <span>{a.label}</span>
                      <span className="mono" style={{ color }}>{a.value}{a.unit === '%' ? '%' : ''} <em style={{ fontStyle: 'normal', color: 'var(--zhfr-muted-foreground)', fontSize: 10 }}>{a.unit !== '%' ? a.unit : ''}</em></span>
                    </div>
                    <div className="rnv-ach-bar">
                      <div className="rnv-ach-fill" style={{ width: `${Math.min(a.value, 100)}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Multi-plan Comparison */}
      <section className="px-5 pb-5">
        <div className="panel">
          <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-primary" />
            多方案横向对比
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left py-2.5 px-3 font-medium">指标</th>
                  <th className="text-center py-2.5 px-3 font-medium">方案A V1.2</th>
                  <th className="text-center py-2.5 px-3 font-medium">方案B V2.0</th>
                  <th className="text-center py-2.5 px-3 font-medium">方案C V1.1</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-border hover:bg-muted/50 ${
                      row.type === 'stars' &&
                      (activeTab === 'A' || activeTab === 'B' || activeTab === 'C')
                        ? ''
                        : ''
                    }`}
                  >
                    <td className="py-3 px-3 text-foreground font-medium">{row.metric}</td>
                    {[row.planA, row.planB, row.planC].map((val, colIdx) => {
                      const col = ['A', 'B', 'C'][colIdx];
                      const isActive = activeTab === col;
                      return (
                        <td
                          key={colIdx}
                          className={`py-3 px-3 text-center ${isActive ? 'bg-primary/8 text-foreground font-semibold' : ''}`}
                        >
                          {row.type === 'stars' ? (
                            <span className="inline-flex gap-0.5 text-state-warning">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < Number(val) ? 'fill-current' : 'text-border'
                                  }`}
                                />
                              ))}
                            </span>
                          ) : (
                            <span className="font-mono text-foreground">{String(val)}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 多方案对比弹窗 */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowCompareModal(false)}
        >
          <div
            className="rounded-xl border shadow-2xl flex flex-col"
            style={{
              width: 880,
              maxWidth: '95vw',
              maxHeight: '90vh',
              borderColor: 'var(--zhfr-border)',
              background: 'var(--zhfr-card)',
              animation: 'page-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <GitCompare className="w-5 h-5 text-primary" />
                多方案横向对比
              </h2>
              <button
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 弹窗主体 - 可滚动 */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* 三方案卡片 */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {(['A', 'B', 'C'] as const).map((planId) => {
                  const data = PLAN_DATA[planId];
                  const tab = PLAN_TABS.find((t) => t.id === planId)!;
                  const isRecommended = planId === 'A';
                  const isCurrent = activeTab === planId;
                  const areaCount = data.annotations.filter((a) => a.kind === 'area').length;
                  return (
                    <div
                      key={planId}
                      className={`relative rounded-lg border p-4 transition-all ${
                        isCurrent
                          ? 'border-primary ring-1 ring-primary/30'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {isRecommended && (
                        <span className="absolute -top-2.5 left-4 px-2 py-0.5 text-[10px] rounded-full bg-state-success text-white font-medium">
                          推荐
                        </span>
                      )}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-base font-bold text-foreground">{tab.label}</span>
                        <span className="text-xs text-muted-foreground px-2 py-0.5 rounded bg-muted">
                          {tab.version}
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-primary mb-3">{data.total}</div>
                      <div className="space-y-1.5 mb-3">
                        {data.impact.slice(0, 3).map((imp, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs">
                            <span
              className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                imp.type === 'positive' ? 'bg-state-success' : 'bg-state-warning'
              }`}
                            />
                            <span className="text-foreground">{imp.title}</span>
                            <span className="ml-auto font-mono text-muted-foreground">{imp.value}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-3 pb-3 border-b border-border">
                        <span>改造区域</span>
                        <span className="font-mono text-foreground">{areaCount} 处</span>
                      </div>
                      <button
                        onClick={() => handleApplyPlan(planId)}
                        className={`w-full py-2 rounded-lg text-sm transition-all flex items-center justify-center gap-1.5 ${
                          isCurrent
                            ? 'bg-primary/10 text-primary border border-primary/30 cursor-default'
                            : 'bg-muted text-foreground hover:bg-primary/10 hover:text-primary border border-border'
                        }`}
                        disabled={isCurrent}
                      >
                        {isCurrent ? (
                          <>
                            <Check className="w-4 h-4" />
                            当前方案
                          </>
                        ) : (
                          '应用此方案'
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 详细指标对比表 */}
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  指标详细对比
                </h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="text-left py-2.5 px-3 font-medium">指标</th>
                      <th className="text-center py-2.5 px-3 font-medium">方案A V1.2</th>
                      <th className="text-center py-2.5 px-3 font-medium">方案B V2.0</th>
                      <th className="text-center py-2.5 px-3 font-medium">方案C V1.1</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row, idx) => {
                      const values = [row.planA, row.planB, row.planC];
                      // 星级指标取最高，文本指标(成本)取最低为最优
                      let bestCol = -1;
                      if (row.type === 'stars') {
                        const max = Math.max(...values.map((v) => Number(v)));
                        bestCol = values.findIndex((v) => Number(v) === max);
                      } else if (row.metric === '估算投资') {
                        const nums = values.map((v) =>
                          Number(String(v).replace(/[^0-9.]/g, ''))
                        );
                        const min = Math.min(...nums);
                        bestCol = nums.findIndex((n) => n === min);
                      }
                      return (
                        <tr key={idx} className="border-b border-border hover:bg-muted/30">
                          <td className="py-2.5 px-3 text-foreground font-medium">{row.metric}</td>
                          {[row.planA, row.planB, row.planC].map((val, colIdx) => (
                            <td
                              key={colIdx}
                              className={`py-2.5 px-3 text-center ${
                                colIdx === bestCol ? 'bg-state-success/10' : ''
                              }`}
                            >
                              {row.type === 'stars' ? (
                                <span className="inline-flex gap-0.5 text-state-warning">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-3.5 h-3.5 ${
                                        i < Number(val) ? 'fill-current' : 'text-border'
                                      }`}
                                    />
                                  ))}
                                </span>
                              ) : (
                                <span
                                  className={`font-mono ${
                                    colIdx === bestCol ? 'text-state-success font-semibold' : 'text-foreground'
                                  }`}
                                >
                                  {String(val)}
                                  {colIdx === bestCol && (
                                    <span className="ml-1 text-[10px] text-state-success">最优</span>
                                  )}
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <span className="text-xs text-muted-foreground">
                共 3 个方案 · 当前查看：
                <span className="text-foreground font-medium">
                  {PLAN_TABS.find((t) => t.id === activeTab)?.label}
                </span>
              </span>
              <button
                onClick={() => setShowCompareModal(false)}
                className="px-4 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}