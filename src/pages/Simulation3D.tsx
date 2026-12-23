import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  Activity,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Settings,
  Wind,
  DoorOpen,
  Lightbulb,
  Eye,
  Box,
  Layers,
  Maximize2,
  X,
  Target,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight,
  RefreshCw,
  FileText,
} from 'lucide-react';
import React from 'react';
import {
  SIM_PARAMS,
  EVACUATION_DATA,
} from '@/data/mock/simulation';
import { useToastStore } from '@/store/toastStore';
import ModelViewer, { type Annotation } from '@/components/ui/ModelViewer';

// 5 个推演阶段
const PHASES = [
  { id: 'pre',     label: '战前准备', range: [0, 20]  as const, icon: Settings },
  { id: 'evac',    label: '人员疏散', range: [20, 40]  as const, icon: Users },
  { id: 'seal',    label: '口部封堵', range: [40, 60]  as const, icon: DoorOpen },
  { id: 'vent',    label: '通风切换', range: [60, 80]  as const, icon: Wind },
  { id: 'standby', label: '待机掩蔽', range: [80, 100] as const, icon: Lightbulb },
] as const;

// 里程碑告警
const ALERTS: { at: number; msg: string; type: 'info' | 'warning' | 'success' }[] = [
  { at: 5,  msg: '战前检查完成，设备就绪率 94%', type: 'info' },
  { at: 20, msg: '疏散指令下达，人员开始撤离', type: 'warning' },
  { at: 30, msg: '厂房B区 2人疏散至安全区域', type: 'info' },
  { at: 38, msg: '主楼高层 1人被困，请求支援', type: 'warning' },
  { at: 45, msg: '开始封堵门1、门2、门3', type: 'info' },
  { at: 55, msg: '3/5 出入口封堵完成', type: 'info' },
  { at: 65, msg: '通风系统切换至滤毒模式', type: 'info' },
  { at: 75, msg: '通风检测正常，CO₂ 浓度达标', type: 'success' },
  { at: 85, msg: '所有人员安全抵达掩蔽区', type: 'success' },
  { at: 95, msg: '进入待机掩蔽状态', type: 'info' },
  { at: 100, msg: '推演完成：全部指标达标', type: 'success' },
];

// 人员疏散路径：起点→终点（归一化坐标）
const PERSONNEL_PATHS: Record<string, { from: [number, number, number]; to: [number, number, number]; evacAt: number }> = {
  per3:  { from: [0.22, 0.02, 0.70], to: [0.12, 0.02, 0.82], evacAt: 20 },
  per4:  { from: [0.28, 0.02, 0.64], to: [0.18, 0.02, 0.78], evacAt: 25 },
  per7:  { from: [0.54, 0.02, 0.72], to: [0.42, 0.02, 0.82], evacAt: 22 },
  per8:  { from: [0.62, 0.02, 0.68], to: [0.46, 0.02, 0.78], evacAt: 28 },
  per16: { from: [0.04, 0.02, 0.50], to: [0.12, 0.02, 0.82], evacAt: 30 },
  per10: { from: [0.50, 0.72, 0.64], to: [0.44, 0.62, 0.72], evacAt: 75 },  // 高层被困，后段才移动
  per15: { from: [0.92, 0.02, 0.70], to: [0.78, 0.02, 0.82], evacAt: 32 },
  per17: { from: [0.02, 0.02, 0.25], to: [0.04, 0.02, 0.50], evacAt: 35 },
};

// 人员初始位置
const PERSONNEL_INIT: { id: string; anchor: [number, number, number]; status: 'safe' | 'evacuating' | 'alert' }[] = [
  { id: 'per1',  anchor: [0.12, 0.02, 0.82], status: 'safe' },
  { id: 'per2',  anchor: [0.18, 0.02, 0.78], status: 'safe' },
  { id: 'per3',  anchor: [0.22, 0.02, 0.70], status: 'evacuating' },
  { id: 'per4',  anchor: [0.28, 0.02, 0.64], status: 'evacuating' },
  { id: 'per5',  anchor: [0.42, 0.02, 0.82], status: 'safe' },
  { id: 'per6',  anchor: [0.46, 0.02, 0.78], status: 'safe' },
  { id: 'per7',  anchor: [0.54, 0.02, 0.72], status: 'evacuating' },
  { id: 'per8',  anchor: [0.62, 0.02, 0.68], status: 'evacuating' },
  { id: 'per9',  anchor: [0.44, 0.62, 0.72], status: 'safe' },
  { id: 'per10', anchor: [0.50, 0.72, 0.64], status: 'alert' },
  { id: 'per11', anchor: [0.58, 0.80, 0.60], status: 'safe' },
  { id: 'per12', anchor: [0.52, 0.52, 0.68], status: 'safe' },
  { id: 'per13', anchor: [0.78, 0.02, 0.82], status: 'safe' },
  { id: 'per14', anchor: [0.86, 0.02, 0.78], status: 'safe' },
  { id: 'per15', anchor: [0.92, 0.02, 0.70], status: 'alert' },
  { id: 'per16', anchor: [0.04, 0.02, 0.50], status: 'evacuating' },
  { id: 'per17', anchor: [0.02, 0.02, 0.25], status: 'alert' },
];

// 出入口标注（固定）
const DOOR_ANNOTATIONS: Annotation[] = [
  { id: 'door1', kind: 'label', anchor: [0.06, 0.02, 0.75], text: '门1', color: '#10b981', variant: 'door' },
  { id: 'door2', kind: 'label', anchor: [0.48, 0.02, 0.72], text: '门2', color: '#10b981', variant: 'door' },
  { id: 'door3', kind: 'label', anchor: [0.94, 0.02, 0.78], text: '门3', color: '#10b981', variant: 'door' },
  { id: 'bdoor', kind: 'label', anchor: [0.52, 0.02, 0.56], text: '地下入口', color: '#f59e0b', variant: 'door' },
  { id: 'gdoor', kind: 'label', anchor: [0.02, 0.02, 0.4],  text: '警戒口', color: '#ef4444', variant: 'door' },
];

// 路径标注（固定）
const PATH_ANNOTATIONS: Annotation[] = [
  { id: 'p_vent', kind: 'path', points: [[0.1, 0.02, 0.78], [0.22, 0.02, 0.76], [0.35, 0.02, 0.74], [0.48, 0.02, 0.72]], color: '#00d4ff', dashed: true, flow: true, thickness: 2.2 },
  { id: 'p_gate', kind: 'path', points: [[0.52, 0.02, 0.72], [0.66, 0.02, 0.76], [0.82, 0.02, 0.78], [0.94, 0.02, 0.78]], color: '#10b981', dashed: true, flow: true, thickness: 2.2 },
  { id: 'p_basement', kind: 'path', points: [[0.55, 0.02, 0.68], [0.54, 0.02, 0.62], [0.52, 0.02, 0.56]], color: '#f59e0b', dashed: true, flow: true, thickness: 1.8 },
  { id: 'p_perim', kind: 'path', points: [[0.04, 0.02, 0.42], [0.02, 0.02, 0.38]], color: '#ef4444', dashed: true, flow: true, thickness: 1.8 },
];

// 区域标注（固定）
const AREA_ANNOTATIONS: Annotation[] = [
  { id: 'a_factory', kind: 'area', points: [[0.05, 0.0, 0.5], [0.05, 0.0, 1.0], [0.35, 0.0, 1.0], [0.35, 0.0, 0.5]], color: '#00d4ff', label: '厂房 A/B 区' },
  { id: 'a_core', kind: 'area', points: [[0.35, 0.95, 0.4], [0.35, 0.95, 0.95], [0.72, 0.95, 0.95], [0.72, 0.95, 0.4]], color: '#a855f7', label: '主楼·核心掩蔽区' },
  { id: 'a_storage', kind: 'area', points: [[0.72, 0.0, 0.3], [0.72, 0.0, 0.95], [1.0, 0.0, 0.95], [1.0, 0.0, 0.3]], color: '#10b981', label: '物资储备 / 控制室' },
  { id: 'a_outside', kind: 'area', points: [[0.0, 0.0, 0.0], [0.0, 0.0, 0.35], [1.0, 0.0, 0.35], [1.0, 0.0, 0.0]], color: '#ef4444', label: '外围警戒区' },
];

/** 根据进度生成人员标注 */
function buildPersonnelAnnotations(progress: number): Annotation[] {
  return PERSONNEL_INIT.map((p) => {
    const path = PERSONNEL_PATHS[p.id];
    if (!path) {
      // 静态人员点，状态可能随进度变化
      let status = p.status;
      if (progress >= 85) status = 'safe';  // 最终全部安全
      return { id: p.id, kind: 'point' as const, anchor: p.anchor, status };
    }

    // 有疏散路径的人员：根据进度插值位置
    if (progress < path.evacAt) {
      return { id: p.id, kind: 'point' as const, anchor: p.anchor, status: p.status };
    }

    // 疏散中 → 到达后变 safe
    const moveProgress = Math.min(1, (progress - path.evacAt) / 20);
    const anchor: [number, number, number] = [
      path.from[0] + (path.to[0] - path.from[0]) * moveProgress,
      path.from[1] + (path.to[1] - path.from[1]) * moveProgress,
      path.from[2] + (path.to[2] - path.from[2]) * moveProgress,
    ];
    const status = moveProgress >= 1 ? 'safe' as const : 'evacuating' as const;
    return { id: p.id, kind: 'point' as const, anchor, status };
  });
}

/** 获取当前阶段 */
function getActivePhase(progress: number) {
  return PHASES.find((p) => progress >= p.range[0] && progress < p.range[1]) || PHASES[PHASES.length - 1];
}

/** 格式化时间 T+MM:SS */
function formatTime(progress: number): string {
  const totalSec = Math.round((progress / 100) * 300); // 5 分钟 = 300 秒
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `T+${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

// 阶段详细说明
const PHASE_DETAILS: Record<string, {
  objective: string;
  tasks: string[];
  kpi: { label: string; value: string }[];
  risks: string[];
}> = {
  pre: {
    objective: '战前完成全员检查，保证设备就绪率 ≥ 95%',
    tasks: [
      '逐一检查防护门密封胶条完整性',
      '通断测试通风 / 给排水 / 供电系统',
      '清点应急物资（食品·医药·通讯器材）',
      '人员分组与岗位确认',
    ],
    kpi: [
      { label: '设备就绪', value: '94% → 99%' },
      { label: '物资清点', value: '100%' },
      { label: '人员到位', value: '98%' },
    ],
    risks: ['应急电台未响应', '部分电池电量不足'],
  },
  evac: {
    objective: '5 分钟内将地面 1200 人撤离至掩蔽工程',
    tasks: [
      '广播+短信+APP 三通道发布疏散指令',
      '关键通道引导员就位',
      '高层/行动不便人员专车接送',
      '通道口人员清点与分区标记',
    ],
    kpi: [
      { label: '已撤离', value: '0 → 1020人' },
      { label: '平均用时', value: '3.2 min' },
      { label: '滞留告警', value: '3 起' },
    ],
    risks: ['主楼高层 1人被困', '厂房B区 2人延迟'],
  },
  seal: {
    objective: '5 道出入口按序列完成封堵并气密性检测通过',
    tasks: [
      '关闭门1/门2/门3 三道主防护门',
      '锁紧闭锁组件，确认红色指示',
      '地下入口双道封堵',
      '气密性检测 ≥ 0.3 MPa·h',
    ],
    kpi: [
      { label: '封堵进度', value: '0 → 5/5 口' },
      { label: '气密指标', value: '0.35 MPa·h' },
      { label: '响应时长', value: '12 min' },
    ],
    risks: ['门2 密封件疑似受损'],
  },
  vent: {
    objective: '切换滤毒通风模式并维持 CO₂ 浓度 ≤ 1.0%',
    tasks: [
      '关闭外界进风，启动过滤吸收器',
      '开启内循环风机',
      '各房间 CO₂ / O₂ 实时监测',
      '备用电机自动切换待命',
    ],
    kpi: [
      { label: '通风模式', value: '自然 → 滤毒' },
      { label: 'CO₂ 浓度', value: '0.45% → 0.78%' },
      { label: '滤毒效率', value: '≥ 99.995%' },
    ],
    risks: ['滤毒罐寿命 67%，需计划更换'],
  },
  standby: {
    objective: '进入长期掩蔽状态，维持生态系统稳定',
    tasks: [
      '维持掩蔽人员作息排班',
      '定期巡检与日志记录',
      '对外信号监测与尝试通讯',
      '物资消耗动态监控与预警',
    ],
    kpi: [
      { label: '全员就位', value: '1200/1200' },
      { label: '自持时长', value: '30 天' },
      { label: '生态稳定', value: '达标' },
    ],
    risks: ['长期低照度心理压力评估建议'],
  },
};

export default function Simulation3D() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [alertLog, setAlertLog] = useState<{ time: string; msg: string; type: string }[]>([
    { time: 'T+00:00', msg: '推演系统就绪，等待开始指令', type: 'info' },
  ]);
  const [phaseDetail, setPhaseDetail] = useState<string | null>(null);
  const [eventDetail, setEventDetail] = useState<number | null>(null);
  const pushedAlertsRef = useRef<Set<number>>(new Set());
  const push = useToastStore((s) => s.push);

  const activePhase = getActivePhase(progress);
  const annotations = [...DOOR_ANNOTATIONS, ...PATH_ANNOTATIONS, ...AREA_ANNOTATIONS, ...buildPersonnelAnnotations(progress)];

  // 播放定时器
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + 0.5 * speed);
        if (next >= 100) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, speed]);

  // 里程碑告警
  useEffect(() => {
    ALERTS.forEach((alert) => {
      if (progress >= alert.at && !pushedAlertsRef.current.has(alert.at)) {
        pushedAlertsRef.current.add(alert.at);
        const time = formatTime(alert.at);
        setAlertLog((log) => [...log, { time, msg: alert.msg, type: alert.type }]);
        push(alert.msg);
      }
    });
  }, [progress, push]);

  // 播放/暂停
  const togglePlay = useCallback(() => {
    if (progress >= 100) {
      // 重置
      setProgress(0);
      pushedAlertsRef.current.clear();
      setAlertLog([{ time: 'T+00:00', msg: '推演重新开始', type: 'info' }]);
    }
    setIsPlaying((v) => !v);
  }, [progress]);

  // 步骤跳转
  const jumpTo = (pct: number) => {
    setProgress(pct);
    setIsPlaying(false);
  };

  // 阶段按钮：shift 点击 / 右键 → 打开详情；左键 → 跳转
  const handlePhaseClick = useCallback(
    (phaseId: string, shiftKey: boolean) => {
      const phase = PHASES.find((p) => p.id === phaseId)!;
      if (shiftKey || phaseDetail === phaseId) {
        setPhaseDetail((cur) => (cur === phaseId ? null : phaseId));
      } else {
        jumpTo(phase.range[0]);
        push(`跳转至阶段：${phase.label}`, 'info');
      }
    },
    [phaseDetail, push]
  );

  // HUD 工具栏按钮
  const handleViewButton = useCallback(() => push('切换视角：正视图', 'info'), [push]);
  const handleLayersButton = useCallback(() => push('图层管理器已打开'), [push]);
  const handleBoxButton = useCallback(() => push('显示：三维线框包围盒', 'info'), [push]);
  const handleMaximize = useCallback(() => push('3D 视口已全屏', 'success'), [push]);

  // 统计条点击
  const handlePersonStatClick = useCallback(
    (status: string) => {
      const label = status === 'safe' ? '正常' : status === 'evacuating' ? '疏散中' : '待疏散';
      push(`筛选：查看所有「${label}」人员详情`, 'info');
    },
    [push]
  );

  // 事件详情点击
  const handleEventClick = useCallback(
    (idx: number) => {
      setEventDetail(idx);
    },
    []
  );

  // 统计人员状态
  const personAnns = annotations.filter((a) => a.kind === 'point') as Extract<Annotation, { kind: 'point' }>[];
  const safeCount = personAnns.filter((a) => a.status === 'safe').length;
  const evacCount = personAnns.filter((a) => a.status === 'evacuating').length;
  const alertCount = personAnns.filter((a) => a.status === 'alert').length;

  // 实时指标
  const metrics = [
    { label: '疏散进度', value: `${Math.round(progress)}%` },
    { label: '剩余时间', value: `${Math.max(0, Math.ceil((100 - progress) * 0.3))} min` },
    { label: '封堵完成', value: progress >= 60 ? '5/5 口' : progress >= 45 ? `${Math.floor((progress - 45) / 3) + 3}/5 口` : '3/5 口' },
    { label: '设备就绪', value: progress >= 80 ? '100%' : `${94 + Math.round(progress * 0.06)}%` },
  ];

  // 疏散柱状图
  const evacIdx = Math.min(EVACUATION_DATA.length - 1, Math.floor(progress / 8.33));
  const evacBars = Array.from({ length: 12 }, (_, i) => {
    if (i <= evacIdx) return Math.min(100, EVACUATION_DATA[i] + (i === evacIdx ? (progress % 8.33) * 2 : 0));
    return Math.max(5, EVACUATION_DATA[i] * 0.15);
  });

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Top Header */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold">智慧人防指挥系统</h1>
            <span className="text-xs text-muted-foreground">Smart Civil Air Defense Command</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold text-foreground">三维模拟推演</p>
            <p className="text-xs text-muted-foreground">3D Simulation</p>
          </div>
          <div className="flex items-center gap-3 border-l border-border pl-4">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">指挥员</p>
              <p className="text-xs text-muted-foreground">{formatTime(progress)}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-[1fr_320px] gap-4 p-4 min-h-0 overflow-hidden">
        {/* Center: 3D Viewport */}
        <div className="flex flex-col min-h-0">
          <div className="flex-1 relative bg-card border border-border rounded-xl overflow-hidden">
            {/* 3D 模型画布 + 三维标注（自动跟随模型旋转缩放） */}
            <div className="absolute inset-0 z-0">
              <ModelViewer key={progress === 0 ? 'init' : 'playing'} modelUrl={`${import.meta.env.BASE_URL}assets/building.glb`} annotations={annotations} />
            </div>

            {/* HUD Overlay */}
            <div className="absolute top-4 left-4 z-[2] flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs border backdrop-blur-sm border-primary text-primary bg-card/80" style={{ borderLeft: '3px solid' }}>
                场景: 掩蔽工程推演
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs border backdrop-blur-sm border-primary text-primary bg-card/80" style={{ borderLeft: '3px solid' }}>
                阶段: {activePhase.label}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs border backdrop-blur-sm border-border text-muted-foreground bg-card/80">
                时间: {formatTime(progress)}
              </span>
            </div>

            {/* Viewport Toolbar */}
            <div className="absolute top-4 right-4 z-[2] flex gap-2">
              <button
                onClick={handleViewButton}
                title="视角切换"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-input border border-border text-foreground hover:border-primary hover:text-primary transition-all"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={handleLayersButton}
                title="图层管理"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-input border border-border text-foreground hover:border-primary hover:text-primary transition-all"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                onClick={handleBoxButton}
                title="包围盒"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-input border border-border text-foreground hover:border-primary hover:text-primary transition-all"
              >
                <Box className="w-4 h-4" />
              </button>
              <button
                onClick={handleMaximize}
                title="全屏"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-input border border-border text-foreground hover:border-primary hover:text-primary transition-all"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom Scene Labels - 动态统计 */}
            <div className="absolute bottom-4 left-4 flex gap-3 z-[2]">
              <button
                onClick={() => handlePersonStatClick('safe')}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs border border-state-success/40 bg-card/80 text-state-success hover:bg-state-success/10 hover:shadow-[0_0_8px_rgba(16,185,129,0.25)] transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-state-success animate-pulse" />
                正常 ({safeCount}人)
              </button>
              <button
                onClick={() => handlePersonStatClick('evacuating')}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs border border-state-warning/40 bg-card/80 text-state-warning hover:bg-state-warning/10 hover:shadow-[0_0_8px_rgba(245,158,11,0.25)] transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-state-warning animate-pulse" />
                疏散中 ({evacCount}人)
              </button>
              <button
                onClick={() => handlePersonStatClick('alert')}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs border border-state-error/40 bg-card/80 text-state-error hover:bg-state-error/10 hover:shadow-[0_0_8px_rgba(239,68,68,0.25)] transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-state-error animate-pulse" />
                待疏散 ({alertCount}人)
              </button>
            </div>

            {/* 告警日志浮窗 */}
            <div className="absolute bottom-4 right-4 z-[2] w-64 max-h-40 overflow-y-auto bg-card/90 border border-border rounded-lg p-2 backdrop-blur-sm">
              <p className="text-xs font-semibold text-muted-foreground mb-1.5 flex items-center gap-1">
                <Activity className="w-3 h-3" /> 事件日志 · 点击查看详情
              </p>
              {alertLog.slice(-5).reverse().map((log, i) => (
                <div
                  key={i}
                  onClick={() => handleEventClick(alertLog.length - 1 - i)}
                  className="flex items-start gap-1.5 text-xs py-1 px-1.5 rounded hover:bg-muted/70 cursor-pointer transition-colors"
                >
                  <span className="text-muted-foreground font-mono shrink-0">{log.time}</span>
                  <span
                    className={
                      log.type === 'success'
                        ? 'text-state-success'
                        : log.type === 'warning'
                          ? 'text-state-warning'
                          : 'text-muted-foreground'
                    }
                  >
                    {log.msg}
                  </span>
                  <ChevronRight className="w-3 h-3 ml-auto text-border" />
                </div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div className="mt-4 bg-card border border-border rounded-xl p-3.5 flex flex-col gap-3">
            <div className="flex items-center gap-5 flex-wrap">
              {/* 播放控制 */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => jumpTo(Math.max(0, progress - 10))}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-input border border-border hover:border-primary"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={togglePlay}
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-md border transition-all ${
                    isPlaying
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-input border-border hover:border-primary'
                  }`}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => jumpTo(Math.min(100, progress + 10))}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-input border border-border hover:border-primary"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* 速度 */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">速度:</span>
                {[0.5, 1, 2, 4].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-2.5 py-1 rounded text-xs border transition-all ${
                      speed === s
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-input border-border text-muted-foreground hover:border-primary'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              {/* 进度条 */}
              <div className="flex-1 min-w-[200px]">
                <div className="relative h-1.5 bg-input rounded-full cursor-pointer" onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const pct = ((e.clientX - rect.left) / rect.width) * 100;
                  jumpTo(Math.max(0, Math.min(100, pct)));
                }}>
                  <div className="absolute h-full bg-primary rounded-full transition-all duration-150" style={{ width: `${progress}%` }} />
                  <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary shadow-[0_0_8px_rgba(0,212,255,0.4)] transition-all duration-150" style={{ left: `${progress}%`, transform: 'translate(-50%, -50%)' }} />
                  {/* 阶段标记点 */}
                  {PHASES.map((p) => (
                    <div key={p.id} className="absolute top-1/2 -translate-y-1/2 w-1 h-3 bg-border rounded-sm" style={{ left: `${p.range[0]}%` }} title={p.label} />
                  ))}
                </div>
                <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                  <span>T+00:00</span>
                  <span className={progress >= 50 ? 'text-primary font-medium' : ''}>{formatTime(progress)}</span>
                  <span>T+05:00</span>
                </div>
              </div>
            </div>

            {/* 步骤标签 */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {PHASES.map((phase) => {
                const Icon = phase.icon;
                const isActive = activePhase.id === phase.id;
                const isDone = progress >= phase.range[1];
                return (
                  <button
                    key={phase.id}
                    onClick={(e) => handlePhaseClick(phase.id, e.shiftKey)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setPhaseDetail(phaseDetail === phase.id ? null : phase.id);
                    }}
                    title="左键跳转 · Shift/右键查看详情"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all ${
                      isActive
                        ? 'bg-primary text-primary-foreground scale-105 shadow-[0_0_12px_rgba(0,212,255,0.3)]'
                        : isDone
                        ? 'bg-state-success/10 border border-state-success/30 text-state-success hover:bg-state-success/20'
                        : 'bg-input border border-border text-muted-foreground hover:border-primary hover:text-foreground'
                    } ${phaseDetail === phase.id ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {phase.label}
                    {phaseDetail === phase.id && <ChevronRight className="w-3 h-3 ml-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className="flex flex-col gap-4 min-w-0 overflow-y-auto">
          {/* 场景参数 */}
          <div
            className="panel cursor-pointer hover:border-primary/50 transition-all"
            onClick={() => push('打开推演配置面板：场景参数', 'info')}
          >
            <h2 className="text-sm font-semibold flex items-center gap-2 mb-3.5">
              <Settings className="w-4 h-4 text-primary" />
              场景参数
              <ChevronRight className="w-3.5 h-3.5 ml-auto text-muted-foreground" />
            </h2>
            <div className="flex flex-col gap-0">
              {SIM_PARAMS.map((p) => (
                <div key={p.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="text-xs text-muted-foreground">{p.label}</span>
                  <span className="text-sm font-semibold text-foreground">{p.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 实时指标 */}
          <div
            className="panel cursor-pointer hover:border-primary/50 transition-all"
            onClick={() => push('打开：实时指标导出面板', 'info')}
          >
            <h2 className="text-sm font-semibold flex items-center gap-2 mb-3.5">
              <Activity className="w-4 h-4 text-primary" />
              实时指标
              <RefreshCw className="w-3.5 h-3.5 ml-auto text-muted-foreground" />
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  onClick={(e) => {
                    e.stopPropagation();
                    push(`查看指标趋势：${m.label}（当前${m.value}）`, 'info');
                  }}
                  className="flex flex-col gap-1 p-3 rounded-lg bg-muted border border-border cursor-pointer hover:border-primary hover:shadow-[0_0_8px_rgba(0,212,255,0.2)] transition-all"
                >
                  <span className="font-mono text-lg font-bold text-primary">{m.value}</span>
                  <span className="text-xs text-muted-foreground">{m.label}</span>
                </div>
              ))}
            </div>

            {/* 疏散柱状图 */}
            <div className="h-14 flex items-end gap-1.5 p-2 bg-input rounded-lg border border-border mb-3.5">
              {evacBars.map((v, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-sm transition-all duration-300"
                  style={{
                    height: `${v}%`,
                    backgroundColor:
                      idx <= evacIdx
                        ? 'rgba(0,212,255,0.7)'
                        : 'rgba(148,163,184,0.2)',
                  }}
                />
              ))}
            </div>

            {/* 疏散摘要 */}
            <div className="flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Users className="w-3.5 h-3.5 text-primary" />
                在掩 {486 + Math.round(progress * 7.14)}/1200
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <DoorOpen className="w-3.5 h-3.5 text-primary" />
                {progress >= 60 ? '5/5 口封堵' : `${3 + Math.floor(Math.max(0, progress - 45) / 5)}/5 口封堵`}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Wind className="w-3.5 h-3.5 text-primary" />
                {progress >= 65 ? '滤毒通风' : progress >= 20 ? '自然通风' : '待命'}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* 阶段详情抽屉式弹窗 */}
      {phaseDetail && (() => {
        const phase = PHASES.find((p) => p.id === phaseDetail)!;
        const detail = PHASE_DETAILS[phase.id];
        const Icon = phase.icon;
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-end"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
            onClick={() => setPhaseDetail(null)}
          >
            <div
              className="rounded-l-xl border-r-0 border shadow-2xl flex flex-col h-full overflow-hidden"
              style={{
                width: 420,
                maxWidth: '90vw',
                borderColor: 'var(--zhfr-border)',
                background: 'var(--zhfr-card)',
                animation: 'page-enter 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 头部 */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-primary/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center border border-primary/30">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      阶段：{phase.label}
                    </h2>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {formatTime(phase.range[0])} — {formatTime(phase.range[1])}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPhaseDetail(null)}
                  className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 内容 */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* 目标 */}
                <section>
                  <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" /> 本阶段目标
                  </h3>
                  <p className="text-sm text-foreground leading-relaxed bg-muted rounded-lg p-3 border border-border">
                    {detail.objective}
                  </p>
                </section>

                {/* 关键任务 */}
                <section>
                  <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 关键任务 ({detail.tasks.length} 项)
                  </h3>
                  <ul className="space-y-1.5">
                    {detail.tasks.map((t, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm p-2 rounded-md hover:bg-muted/60 transition-colors"
                      >
                        <span className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full bg-primary/10 text-primary text-[11px] font-mono flex items-center justify-center border border-primary/30">
                          {i + 1}
                        </span>
                        <span className="text-foreground leading-snug">{t}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* KPI */}
                <section>
                  <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" /> KPI 达标情况
                  </h3>
                  <div className="space-y-2">
                    {detail.kpi.map((k, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-muted border border-border"
                      >
                        <span className="text-sm text-muted-foreground">{k.label}</span>
                        <span className="text-sm font-semibold font-mono text-primary">{k.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 风险 */}
                <section>
                  <h3 className="text-xs font-bold text-state-warning uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> 风险与注意事项
                  </h3>
                  <ul className="space-y-1.5">
                    {detail.risks.map((r, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm p-2.5 rounded-md border border-state-warning/30 bg-state-warning/5"
                      >
                        <AlertTriangle className="w-4 h-4 text-state-warning flex-shrink-0 mt-0.5" />
                        <span className="text-foreground leading-snug">{r}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* 底部动作 */}
              <div className="flex items-center gap-2 px-5 py-4 border-t border-border">
                <button
                  onClick={() => {
                    jumpTo(phase.range[0]);
                    setPhaseDetail(null);
                    push(`跳转至阶段：${phase.label}`, 'success');
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 flex items-center justify-center gap-1.5"
                >
                  <Play className="w-4 h-4" />
                  从此阶段开始推演
                </button>
                <button
                  onClick={() => push(`已生成阶段报告：${phase.label}`, 'success')}
                  className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
                >
                  <FileText className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 事件详情弹窗 */}
      {eventDetail !== null && alertLog[eventDetail] && (() => {
        const ev = alertLog[eventDetail];
        const eventIdx = ALERTS.findIndex((a) => a.msg === ev.msg && ev.time === formatTime(a.at));
        const meta = eventIdx >= 0 ? ALERTS[eventIdx] : null;
        const logTypeIcon =
          ev.type === 'success' ? CheckCircle2 : ev.type === 'warning' ? AlertTriangle : Info;
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={() => setEventDetail(null)}
          >
            <div
              className="rounded-xl border shadow-2xl flex flex-col"
              style={{
                width: 440,
                maxWidth: '90vw',
                borderColor: 'var(--zhfr-border)',
                background: 'var(--zhfr-card)',
                animation: 'page-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{
                      background:
                        ev.type === 'success'
                          ? 'rgba(16,185,129,0.15)'
                          : ev.type === 'warning'
                            ? 'rgba(245,158,11,0.15)'
                            : 'rgba(0,212,255,0.15)',
                      color:
                        ev.type === 'success'
                          ? 'var(--zhfr-state-success)'
                          : ev.type === 'warning'
                            ? 'var(--zhfr-state-warning)'
                            : 'var(--zhfr-primary)',
                    }}
                  >
                    {React.createElement(logTypeIcon as any, { className: 'w-5 h-5' })}
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">事件详情</h2>
                    <p className="text-xs text-muted-foreground font-mono">{ev.time} 发生</p>
                  </div>
                </div>
                <button
                  onClick={() => setEventDetail(null)}
                  className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="p-3 rounded-lg bg-muted border border-border">
                  <div className="text-xs text-muted-foreground mb-1">事件内容</div>
                  <div className="text-sm text-foreground leading-relaxed">{ev.msg}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-muted border border-border">
                    <div className="text-xs text-muted-foreground mb-0.5">事件类型</div>
                    <div
                      className="font-semibold"
                      style={{
                        color:
                          ev.type === 'success'
                            ? 'var(--zhfr-state-success)'
                            : ev.type === 'warning'
                              ? 'var(--zhfr-state-warning)'
                              : 'var(--zhfr-primary)',
                      }}
                    >
                      {ev.type === 'success' ? '成功节点' : ev.type === 'warning' ? '告警' : '提示信息'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-muted border border-border">
                    <div className="text-xs text-muted-foreground mb-0.5">事件阶段</div>
                    <div className="font-semibold text-foreground">
                      {meta ? PHASES.find((p) => meta.at >= p.range[0] && meta.at < p.range[1])?.label ?? '待机掩蔽' : '系统初始化'}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-border space-y-2">
                  <div className="text-xs font-semibold text-muted-foreground mb-1.5">建议处置动作</div>
                  {ev.type === 'warning' ? (
                    <>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-state-success flex-shrink-0" />
                        <span className="text-foreground">立即派应急小队赶赴现场</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-state-success flex-shrink-0" />
                        <span className="text-foreground">同步指挥大屏事件高亮 + 15s 轮询</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-muted-foreground/60 flex-shrink-0" />
                        <span className="text-muted-foreground">关闭告警 · 升级为工单 →</span>
                      </div>
                    </>
                  ) : ev.type === 'success' ? (
                    <>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-state-success flex-shrink-0" />
                        <span className="text-foreground">记录事件时间戳 → 自动写入推演报告</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-state-success flex-shrink-0" />
                        <span className="text-foreground">通知相关岗位负责人</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-state-success flex-shrink-0" />
                        <span className="text-foreground">确认系统动作无误</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-muted-foreground/60 flex-shrink-0" />
                        <span className="text-muted-foreground">查看关联日志链路 →</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 px-5 py-4 border-t border-border">
                <button
                  onClick={() => {
                    setEventDetail(null);
                    push('已升级为工单并推送至 WorkOrder', 'success');
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  升级为处置工单
                </button>
                <button
                  onClick={() => setEventDetail(null)}
                  className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground hover:border-primary hover:text-primary transition-all"
                >
                  确认关闭
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
