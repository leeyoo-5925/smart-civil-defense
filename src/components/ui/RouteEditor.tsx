import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import {
  MapPin,
  Route,
  Trash2,
  Undo2,
  Crosshair,
  Spline,
  Square,
  MousePointer2,
} from 'lucide-react';

// ============================================================
// 类型定义
// ============================================================

export interface RoutePoint {
  id: string;
  x: number; // 归一化坐标 0~1
  y: number;
  label: string;
  kind: 'start' | 'waypoint' | 'end' | 'action';
  stepId?: string; // 关联的步骤ID
}

export interface RouteLine {
  id: string;
  fromId: string;
  toId: string;
  stepId?: string;
  color?: string;
}

export interface RouteArea {
  id: string;
  points: { x: number; y: number }[];
  stepId?: string;
  label?: string;
  color?: string;
}

export interface RouteStepLink {
  stepId: string;
  stepName: string;
  pointIds: string[];
  lineIds: string[];
  color: string;
}

interface RouteEditorProps {
  /** 关联的步骤列表 */
  steps: { id: string; name: string; status: string }[];
  className?: string;
}

// ============================================================
// 预设数据
// ============================================================

const STEP_COLORS: Record<string, string> = {
  s1: '#00d4ff',
  s2: '#10b981',
  s3: '#f59e0b',
  s4: '#8b5cf6',
  s5: '#ec4899',
  s6: '#ef4444',
};

const DEFAULT_POINTS: RoutePoint[] = [
  { id: 'p1', x: 0.15, y: 0.25, label: '入口大厅', kind: 'start', stepId: 's1' },
  { id: 'p2', x: 0.32, y: 0.30, label: '走廊A', kind: 'waypoint', stepId: 's1' },
  { id: 'p3', x: 0.48, y: 0.22, label: '疏散集合点', kind: 'action', stepId: 's1' },
  { id: 'p4', x: 0.50, y: 0.50, label: '风机房', kind: 'action', stepId: 's2' },
  { id: 'p5', x: 0.35, y: 0.55, label: '通风切换点', kind: 'waypoint', stepId: 's2' },
  { id: 'p6', x: 0.20, y: 0.65, label: '西北出入口', kind: 'action', stepId: 's3' },
  { id: 'p7', x: 0.68, y: 0.60, label: '加固作业区', kind: 'action', stepId: 's3' },
  { id: 'p8', x: 0.82, y: 0.72, label: '标识张贴点', kind: 'action', stepId: 's4' },
  { id: 'p9', x: 0.75, y: 0.40, label: '物资进场口', kind: 'action', stepId: 's5' },
  { id: 'p10', x: 0.85, y: 0.25, label: '验收检查点', kind: 'end', stepId: 's6' },
];

const DEFAULT_LINES: RouteLine[] = [
  { id: 'l1', fromId: 'p1', toId: 'p2', stepId: 's1' },
  { id: 'l2', fromId: 'p2', toId: 'p3', stepId: 's1' },
  { id: 'l3', fromId: 'p3', toId: 'p4', stepId: 's2' },
  { id: 'l4', fromId: 'p4', toId: 'p5', stepId: 's2' },
  { id: 'l5', fromId: 'p5', toId: 'p6', stepId: 's3' },
  { id: 'l6', fromId: 'p6', toId: 'p7', stepId: 's3' },
  { id: 'l7', fromId: 'p7', toId: 'p8', stepId: 's4' },
  { id: 'l8', fromId: 'p8', toId: 'p9', stepId: 's5' },
  { id: 'l9', fromId: 'p9', toId: 'p10', stepId: 's6' },
];

type Tool = 'select' | 'point' | 'line' | 'area';

const DEFAULT_AREAS: RouteArea[] = [
  { id: 'a1', points: [{x:0.14,y:0.18},{x:0.36,y:0.18},{x:0.36,y:0.38},{x:0.14,y:0.38}], stepId: 's1', label: '疏散集合区', color: '#00d4ff' },
  { id: 'a2', points: [{x:0.44,y:0.42},{x:0.58,y:0.42},{x:0.58,y:0.62},{x:0.44,y:0.62}], stepId: 's3', label: '加固作业面', color: '#f59e0b' },
  { id: 'a3', points: [{x:0.70,y:0.20},{x:0.88,y:0.20},{x:0.88,y:0.40},{x:0.70,y:0.40}], stepId: 's5', label: '物资存放区', color: '#ec4899' },
];

// ============================================================
// 组件
// ============================================================

export default function RouteEditor({ steps, className }: RouteEditorProps) {
  const [points, setPoints] = useState<RoutePoint[]>(DEFAULT_POINTS);
  const [lines, setLines] = useState<RouteLine[]>(DEFAULT_LINES);
  const [areas, setAreas] = useState<RouteArea[]>(DEFAULT_AREAS);
  const [activeStep, setActiveStep] = useState<string>('s3');
  const [tool, setTool] = useState<Tool>('select');
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [lineStartId, setLineStartId] = useState<string | null>(null);
  const [hoverPoint, setHoverPoint] = useState<string | null>(null);
  const [draftArea, setDraftArea] = useState<{ x: number; y: number }[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  // 步骤颜色
  const stepColor = useCallback((stepId?: string) => {
    if (!stepId) return '#64748b';
    return STEP_COLORS[stepId] || '#64748b';
  }, []);

  // 当前步骤是否高亮
  const isDimmed = useCallback(
    (stepId?: string) => {
      if (!stepId) return false;
      return activeStep !== stepId;
    },
    [activeStep],
  );

  // 点击画布：添加点 或 添加区域顶点
  const handleSvgClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));

      if (tool === 'point') {
        const newId = `p${Date.now()}`;
        const newPoint: RoutePoint = {
          id: newId,
          x, y,
          label: `点位 ${points.length + 1}`,
          kind: 'waypoint',
          stepId: activeStep,
        };
        setPoints((prev) => [...prev, newPoint]);
      } else if (tool === 'area') {
        // 添加区域顶点到 draft
        setDraftArea((prev) => [...prev, { x, y }]);
      }
    },
    [tool, activeStep, points.length],
  );

  // 双击完成区域
  const handleSvgDoubleClick = useCallback(() => {
    if (tool !== 'area' || draftArea.length < 3) return;
    const newArea: RouteArea = {
      id: `a${Date.now()}`,
      points: [...draftArea],
      stepId: activeStep,
      label: `区域 ${areas.length + 1}`,
      color: stepColor(activeStep),
    };
    setAreas((prev) => [...prev, newArea]);
    setDraftArea([]);
    setSelectedAreaId(newArea.id);
  }, [tool, draftArea, activeStep, areas.length, stepColor]);

  // ESC 取消草稿
  useEffect(() => {
    if (tool !== 'area') return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDraftArea([]);
      } else if (e.key === 'Enter' && draftArea.length >= 3) {
        const newArea: RouteArea = {
          id: `a${Date.now()}`,
          points: [...draftArea],
          stepId: activeStep,
          label: `区域 ${areas.length + 1}`,
          color: stepColor(activeStep),
        };
        setAreas((prev) => [...prev, newArea]);
        setDraftArea([]);
        setSelectedAreaId(newArea.id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [tool, draftArea, activeStep, areas.length, stepColor]);

  // 点击点
  const handlePointClick = useCallback(
    (e: React.MouseEvent, pointId: string) => {
      e.stopPropagation();
      if (tool === 'line') {
        if (!lineStartId) {
          setLineStartId(pointId);
        } else if (lineStartId !== pointId) {
          const newLine: RouteLine = {
            id: `l${Date.now()}`,
            fromId: lineStartId,
            toId: pointId,
            stepId: activeStep,
          };
          setLines((prev) => [...prev, newLine]);
          setLineStartId(null);
        }
      } else {
        setSelectedPointId(pointId);
      }
    },
    [tool, lineStartId, activeStep],
  );

  // 拖动点
  const handlePointDrag = useCallback(
    (e: React.MouseEvent<SVGGElement>, pointId: string) => {
      if (tool !== 'select') return;
      e.stopPropagation();
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const onMove = (ev: MouseEvent) => {
        const x = (ev.clientX - rect.left) / rect.width;
        const y = (ev.clientY - rect.top) / rect.height;
        setPoints((prev) =>
          prev.map((p) =>
            p.id === pointId
              ? { ...p, x: Math.max(0.02, Math.min(0.98, x)), y: Math.max(0.02, Math.min(0.98, y)) }
              : p,
          ),
        );
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [tool],
  );

  // 删除选中点
  const deletePoint = useCallback(() => {
    if (!selectedPointId) return;
    setPoints((prev) => prev.filter((p) => p.id !== selectedPointId));
    setLines((prev) => prev.filter((l) => l.fromId !== selectedPointId && l.toId !== selectedPointId));
    setSelectedPointId(null);
  }, [selectedPointId]);

  // 清空当前步骤的点线
  const clearStep = useCallback(() => {
    setPoints((prev) => prev.filter((p) => p.stepId !== activeStep));
    setLines((prev) => prev.filter((l) => l.stepId !== activeStep));
  }, [activeStep]);

  // 步骤统计
  const stepStats = useMemo(() => {
    const map: Record<string, { points: number; lines: number }> = {};
    steps.forEach((s) => {
      map[s.id] = {
        points: points.filter((p) => p.stepId === s.id).length,
        lines: lines.filter((l) => l.stepId === s.id).length,
      };
    });
    return map;
  }, [steps, points, lines]);

  const selectedPoint = selectedPointId ? points.find((p) => p.id === selectedPointId) : null;
  const pendingLine = lineStartId ? points.find((p) => p.id === lineStartId) : null;

  const tools: { id: Tool; icon: typeof MousePointer2; label: string }[] = [
    { id: 'select', icon: MousePointer2, label: '选择' },
    { id: 'point', icon: MapPin, label: '添加点' },
    { id: 'line', icon: Spline, label: '连线' },
    { id: 'area', icon: Square, label: '区域' },
  ];

  return (
    <div className={`panel flex flex-col ${className || ''}`}>
      {/* 标题栏 */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Route className="w-4 h-4 text-primary" />
          CAD 平面图路线编辑
        </h3>
        <div className="flex items-center gap-1">
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTool(t.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs transition-all ${
                  tool === t.id
                    ? 'border-primary text-primary bg-primary/10'
                    : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
                }`}
                title={t.label}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
          <div className="w-px h-5 bg-border mx-1" />
          <button
            onClick={deletePoint}
            disabled={!selectedPointId}
            className="p-1.5 rounded-md border border-border text-muted-foreground hover:border-error hover:text-error transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            title="删除选中点"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={clearStep}
            className="p-1.5 rounded-md border border-border text-muted-foreground hover:border-error hover:text-error transition-colors"
            title="清空当前步骤"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 步骤切换条 */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border overflow-x-auto no-scrollbar">
        {steps.map((step) => {
          const color = stepColor(step.id);
          const stats = stepStats[step.id] || { points: 0, lines: 0 };
          const isActive = activeStep === step.id;
          return (
            <button
              key={step.id}
              onClick={() => setActiveStep(step.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs whitespace-nowrap transition-all ${
                isActive
                  ? 'border-2 text-foreground'
                  : 'border-border text-muted-foreground hover:border-primary hover:text-foreground'
              }`}
              style={isActive ? { borderColor: color, background: `${color}15` } : undefined}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: color }} />
              {step.name}
              <span className="text-[10px] opacity-70">
                {stats.points}P / {stats.lines}L
              </span>
            </button>
          );
        })}
      </div>

      {/* 主体：画布 + 侧栏 */}
      <div className="flex flex-1 min-h-0">
        {/* CAD 画布 */}
        <div className="flex-1 relative min-h-[320px] bg-[#0a0f1a] overflow-hidden">
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full cursor-crosshair"
            onClick={handleSvgClick}
            onDoubleClick={handleSvgDoubleClick}
            onMouseMove={(e) => {
              if (tool !== 'line' || !lineStartId) return;
              const rect = svgRef.current?.getBoundingClientRect();
              if (!rect) return;
              // 用于画预览线
              const el = document.getElementById('preview-line');
              if (el) {
                const x = ((e.clientX - rect.left) / rect.width) * 800;
                const y = ((e.clientY - rect.top) / rect.height) * 500;
                el.setAttribute('d', `M ${pendingLine!.x * 800} ${pendingLine!.y * 500} L ${x} ${y}`);
              }
            }}
          >
            {/* 网格背景 */}
            <defs>
              <pattern id="cad-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,212,255,0.06)" strokeWidth="1" />
              </pattern>
              <pattern id="cad-grid-fine" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 8 0 L 0 0 0 8" fill="none" stroke="rgba(0,212,255,0.03)" strokeWidth="0.5" />
              </pattern>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <rect width="100%" height="100%" fill="url(#cad-grid-fine)" />
            <rect width="100%" height="100%" fill="url(#cad-grid)" />

            {/* CAD 建筑轮廓 */}
            <g stroke="rgba(0,212,255,0.2)" fill="rgba(0,212,255,0.03)" strokeWidth="1.5">
              {/* 外墙 */}
              <rect x="60" y="40" width="680" height="420" rx="2" />
              {/* 内墙分隔 */}
              <line x1="60" y1="200" x2="300" y2="200" />
              <line x1="300" y1="40" x2="300" y2="460" />
              <line x1="300" y1="250" x2="740" y2="250" />
              <line x1="500" y1="250" x2="500" y2="460" />
              <line x1="500" y1="40" x2="500" y2="150" />
            </g>

            {/* CAD 标注文字 */}
            <g fill="rgba(0,212,255,0.25)" fontSize="11" fontFamily="ui-monospace,monospace">
              <text x="180" y="130">大厅</text>
              <text x="400" y="130">走廊A</text>
              <text x="620" y="130">办公区</text>
              <text x="180" y="340">设备间</text>
              <text x="400" y="340">通道B</text>
              <text x="620" y="340">物资区</text>
            </g>

            {/* 区域色块 */}
            {areas.map((area) => {
              const pts = area.points.map((p) => `${p.x * 800},${p.y * 600}`).join(' ');
              const color = area.color || stepColor(area.stepId);
              const dimmed = isDimmed(area.stepId);
              const cx = area.points.reduce((s, p) => s + p.x, 0) / area.points.length * 800;
              const cy = area.points.reduce((s, p) => s + p.y, 0) / area.points.length * 600;
              return (
                <g key={area.id} opacity={dimmed ? 0.15 : 0.7} style={{ transition: 'opacity 0.2s' }}>
                  <polygon
                    points={pts}
                    fill={color}
                    fillOpacity={0.12}
                    stroke={color}
                    strokeWidth={selectedAreaId === area.id ? 2.5 : 1.5}
                    strokeDasharray="4 2"
                    style={{ cursor: tool === 'select' ? 'pointer' : 'crosshair' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (tool === 'select') {
                        setSelectedAreaId(area.id);
                        setSelectedPointId(null);
                      }
                    }}
                  />
                  {area.label && (
                    <text x={cx} y={cy} fill={color} fontSize="11" textAnchor="middle" style={{ pointerEvents: 'none' }}>
                      {area.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* 草稿区域（绘制中） */}
            {tool === 'area' && draftArea.length > 0 && (
              <polygon
                points={draftArea.map((p) => `${p.x * 800},${p.y * 600}`).join(' ')}
                fill={stepColor(activeStep)}
                fillOpacity={0.08}
                stroke={stepColor(activeStep)}
                strokeWidth={1.5}
                strokeDasharray="3 3"
                style={{ pointerEvents: 'none' }}
              />
            )}
            {tool === 'area' && draftArea.length > 0 && draftArea.map((p, i) => (
              <circle
                key={`draft-${i}`}
                cx={p.x * 800}
                cy={p.y * 600}
                r={4}
                fill={stepColor(activeStep)}
                style={{ pointerEvents: 'none' }}
              />
            ))}

            {/* 路线 */}
            {lines.map((line) => {
              const from = points.find((p) => p.id === line.fromId);
              const to = points.find((p) => p.id === line.toId);
              if (!from || !to) return null;
              const color = line.color || stepColor(line.stepId);
              const dim = isDimmed(line.stepId);
              return (
                <line
                  key={line.id}
                  x1={from.x * 800}
                  y1={from.y * 500}
                  x2={to.x * 800}
                  y2={to.y * 500}
                  stroke={color}
                  strokeWidth={dim ? 1.5 : 2.5}
                  strokeDasharray="6 3"
                  opacity={dim ? 0.15 : 0.8}
                  style={{ transition: 'opacity 0.2s, stroke-width 0.2s' }}
                />
              );
            })}

            {/* 预览线（连线工具） */}
            {tool === 'line' && lineStartId && (
              <path
                id="preview-line"
                d=""
                fill="none"
                stroke={stepColor(activeStep)}
                strokeWidth="2"
                strokeDasharray="4 3"
                opacity="0.5"
              />
            )}

            {/* 点 */}
            {points.map((p) => {
              const color = stepColor(p.stepId);
              const dim = isDimmed(p.stepId);
              const isSelected = selectedPointId === p.id;
              const isHover = hoverPoint === p.id;
              const isLineStart = lineStartId === p.id;
              const cx = p.x * 800;
              const cy = p.y * 500;
              const r = isSelected || isHover || isLineStart ? 7 : 5;
              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  style={{ opacity: dim ? 0.2 : 1, transition: 'opacity 0.2s' }}
                  onClick={(e) => handlePointClick(e, p.id)}
                  onMouseDown={(e) => handlePointDrag(e, p.id)}
                  onMouseEnter={() => setHoverPoint(p.id)}
                  onMouseLeave={() => setHoverPoint(null)}
                >
                  {/* 脉冲圈 */}
                  {!dim && (p.kind === 'start' || p.kind === 'end' || p.kind === 'action') && (
                    <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke={color} strokeWidth="1.5" opacity="0.4">
                      <animate attributeName="r" values={`${r + 4};${r + 10};${r + 4}`} dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}
                  {/* 外圈 */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r + 2}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    opacity={isSelected || isLineStart ? 0.8 : 0.4}
                  />
                  {/* 实心点 */}
                  <circle cx={cx} cy={cy} r={r} fill={color} opacity={isSelected ? 1 : 0.85} filter="url(#glow)" />
                  {/* 白边 */}
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth="1.5" />

                  {/* 标签 */}
                  {!dim && (
                    <g>
                      <rect
                        x={cx + 10}
                        y={cy - 18}
                        width={p.label.length * 7 + 10}
                        height="16"
                        rx="3"
                        fill="rgba(0,0,0,0.7)"
                        stroke={color}
                        strokeWidth="0.5"
                      />
                      <text
                        x={cx + 15}
                        y={cy - 6}
                        fill={color}
                        fontSize="10"
                        fontFamily="ui-monospace,monospace"
                      >
                        {p.label}
                      </text>
                    </g>
                  )}

                  {/* 连线起点高亮 */}
                  {isLineStart && (
                    <circle cx={cx} cy={cy} r={r + 8} fill="none" stroke={color} strokeWidth="2" strokeDasharray="3 2">
                      <animate attributeName="r" values={`${r + 6};${r + 12};${r + 6}`} dur="0.8s" repeatCount="indefinite" />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* 画布左下角信息 */}
          <div className="absolute bottom-2 left-2 flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[10px] bg-black/60 text-muted-foreground">
            <Crosshair className="w-3 h-3" />
            <span>
              {tool === 'select' && '选择模式：点击点选中，拖拽移动'}
              {tool === 'point' && `添加点模式：点击空白处添加（关联步骤：${steps.find(s => s.id === activeStep)?.name}）`}
              {tool === 'line' && (lineStartId ? '选择终点完成连线' : '选择起点')}
              {tool === 'area' && (draftArea.length === 0
                ? `区域模式：点击添加顶点（关联步骤：${steps.find(s => s.id === activeStep)?.name}）`
                : draftArea.length < 3
                  ? `已添加 ${draftArea.length} 个顶点，至少需要 3 个（双击或回车完成）`
                  : `已添加 ${draftArea.length} 个顶点，双击或回车完成`)}
            </span>
          </div>

          {/* 画布右上角图例 */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 px-2.5 py-2 rounded-md text-[10px] bg-black/60">
            <span className="text-muted-foreground mb-1">步骤图例</span>
            {steps.map((s) => (
              <span key={s.id} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: stepColor(s.id) }} />
                <span style={{ color: activeStep === s.id ? '#fff' : 'rgba(255,255,255,0.5)' }}>{s.name}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 右侧属性栏 */}
        <div className="w-[220px] border-l border-border flex flex-col overflow-y-auto">
          {selectedPoint ? (
            <div className="p-3 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground">点位属性</h4>
              <div>
                <label className="block text-[10px] text-muted-foreground mb-1">名称</label>
                <input
                  type="text"
                  value={selectedPoint.label}
                  onChange={(e) =>
                    setPoints((prev) => prev.map((p) => (p.id === selectedPoint.id ? { ...p, label: e.target.value } : p)))
                  }
                  className="w-full px-2 py-1.5 rounded bg-input border border-border text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] text-muted-foreground mb-1">类型</label>
                <select
                  value={selectedPoint.kind}
                  onChange={(e) =>
                    setPoints((prev) => prev.map((p) => (p.id === selectedPoint.id ? { ...p, kind: e.target.value as RoutePoint['kind'] } : p)))
                  }
                  className="w-full px-2 py-1.5 rounded bg-input border border-border text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="start">起点</option>
                  <option value="waypoint">途经点</option>
                  <option value="action">作业点</option>
                  <option value="end">终点</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-muted-foreground mb-1">关联步骤</label>
                <select
                  value={selectedPoint.stepId || ''}
                  onChange={(e) =>
                    setPoints((prev) => prev.map((p) => (p.id === selectedPoint.id ? { ...p, stepId: e.target.value } : p)))
                  }
                  className="w-full px-2 py-1.5 rounded bg-input border border-border text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {steps.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="text-[10px] text-muted-foreground mb-1">坐标</div>
                <div className="font-mono text-xs text-foreground">
                  X: {(selectedPoint.x * 100).toFixed(1)}% Y: {(selectedPoint.y * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground">步骤关联统计</h4>
              <div className="space-y-2">
                {steps.map((s) => {
                  const stats = stepStats[s.id] || { points: 0, lines: 0 };
                  const color = stepColor(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveStep(s.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                        activeStep === s.id ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted border border-transparent'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                      <span className="flex-1 text-left text-foreground truncate">{s.name}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {stats.points}P/{stats.lines}L
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-border text-[10px] text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>总点位</span>
                  <span className="font-mono text-foreground">{points.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>总连线</span>
                  <span className="font-mono text-foreground">{lines.length}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
