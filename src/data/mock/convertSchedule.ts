// ============================================================
// 三阶段编排 Mock 数据（P-20）
// ============================================================

/** 阶段定义 */
export interface Phase {
  key: 'p1' | 'p2' | 'p3';
  label: string;
  duration: number;   // 总时长 min
  color: string;
  startMin: number;   // 从 T=0 开始的起始分钟
}

export const PHASES: Phase[] = [
  { key: 'p1', label: '早期转换', duration: 30, color: '#00d4ff', startMin: 0 },
  { key: 'p2', label: '中期转换', duration: 15, color: '#f59e0b', startMin: 30 },
  { key: 'p3', label: '紧急转换', duration: 3, color: '#ef4444', startMin: 45 },
];

export const TOTAL_DURATION = 48; // 30 + 15 + 3

/** 编排任务（甘特条） */
export interface ScheduleTask {
  id: string;
  name: string;
  phase: 'p1' | 'p2' | 'p3';
  role: string;        // 责任岗位
  startMin: number;    // 从 T=0 开始的起始分钟
  duration: number;    // 耗时 min
  dependency?: string; // 前置任务 ID
  critical: boolean;   // 是否关键路径
  status: 'todo' | 'active' | 'done';
}

export const SCHEDULE_TASKS: ScheduleTask[] = [
  // 早期转换
  { id: 't1', name: '指挥组就位', phase: 'p1', role: '指挥组', startMin: 0, duration: 5, critical: true, status: 'todo' },
  { id: 't2', name: '防护门启闭检测', phase: 'p1', role: '机电班组', startMin: 5, duration: 10, dependency: 't1', critical: true, status: 'todo' },
  { id: 't3', name: '滤毒设备启封', phase: 'p1', role: '防化班组', startMin: 5, duration: 8, dependency: 't1', critical: false, status: 'todo' },
  { id: 't4', name: '应急物资启封', phase: 'p1', role: '后勤保障组', startMin: 5, duration: 5, dependency: 't1', critical: false, status: 'todo' },
  { id: 't5', name: '通信设备检测', phase: 'p1', role: '通信保障组', startMin: 5, duration: 7, dependency: 't1', critical: false, status: 'todo' },
  { id: 't6', name: '防护门确认锁闭', phase: 'p1', role: '机电班组', startMin: 15, duration: 8, dependency: 't2', critical: true, status: 'todo' },
  { id: 't7', name: '滤毒系统调试', phase: 'p1', role: '防化班组', startMin: 13, duration: 12, dependency: 't3', critical: false, status: 'todo' },
  { id: 't8', name: '物资配发到位', phase: 'p1', role: '后勤保障组', startMin: 10, duration: 10, dependency: 't4', critical: false, status: 'todo' },
  // 中期转换
  { id: 't9', name: '密闭门全部关闭', phase: 'p2', role: '机电班组', startMin: 30, duration: 5, dependency: 't6', critical: true, status: 'todo' },
  { id: 't10', name: '切换滤毒通风', phase: 'p2', role: '机电班组', startMin: 35, duration: 3, dependency: 't9', critical: true, status: 'todo' },
  { id: 't11', name: '人员掩蔽就位', phase: 'p2', role: '疏散引导组', startMin: 30, duration: 8, dependency: 't8', critical: false, status: 'todo' },
  { id: 't12', name: '应急通信启用', phase: 'p2', role: '通信保障组', startMin: 30, duration: 2, dependency: 't5', critical: false, status: 'todo' },
  { id: 't13', name: '人数清点报告', phase: 'p2', role: '疏散引导组', startMin: 38, duration: 5, dependency: 't11', critical: false, status: 'todo' },
  // 紧急转换
  { id: 't14', name: '最终密闭复查', phase: 'p3', role: '机电班组', startMin: 45, duration: 2, dependency: 't10', critical: true, status: 'todo' },
  { id: 't15', name: '战斗就位值班', phase: 'p3', role: '指挥组', startMin: 45, duration: 1, dependency: 't13', critical: false, status: 'todo' },
  { id: 't16', name: '全面就绪报告', phase: 'p3', role: '总指挥', startMin: 47, duration: 1, dependency: 't14', critical: true, status: 'todo' },
];

/** 里程碑节点 */
export interface Milestone {
  id: string;
  label: string;
  atMin: number;  // 时间点
  desc: string;
  reached: boolean;
}

export const MILESTONES: Milestone[] = [
  { id: 'm1', label: '指挥就位', atMin: 5, desc: '指挥组就位，转换启动', reached: false },
  { id: 'm2', label: '设备就绪', atMin: 25, desc: '防护门/滤毒/通信全部检测完成', reached: false },
  { id: 'm3', label: '早期完成', atMin: 30, desc: '早期转换 30min 全部任务完成', reached: false },
  { id: 'm4', label: '密闭完成', atMin: 38, desc: '密闭门关闭 + 滤毒通风切换', reached: false },
  { id: 'm5', label: '中期完成', atMin: 45, desc: '中期转换 15min 全部任务完成', reached: false },
  { id: 'm6', label: '战时就绪', atMin: 48, desc: '紧急转换完成，进入战时', reached: false },
];

/** 编排校验 */
export interface ScheduleCheck {
  rule: string;
  passed: boolean;
  detail?: string;
}

export const SCHEDULE_CHECKS: ScheduleCheck[] = [
  { rule: '关键路径总时长 ≤ 48 分钟', passed: true, detail: '关键路径 48 min（t1→t2→t6→t9→t10→t14→t16）' },
  { rule: '所有任务均有前置依赖（首任务除外）', passed: true },
  { rule: '同岗位任务不冲突（无时间重叠）', passed: false, detail: '机电班组：t6(15-23) 与 t7 无冲突；但 t9(30-35) 与 t6 收尾紧邻，建议留 2min 缓冲' },
  { rule: '阶段间无跨阶段依赖冲突', passed: true },
  { rule: '里程碑节点覆盖所有阶段终点', passed: true },
  { rule: '紧急转换阶段 ≤ 3 分钟', passed: true },
];
