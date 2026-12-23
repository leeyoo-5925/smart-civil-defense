// ============================================================
// 平战转换总览 Mock 数据（P-17）
// ============================================================

/** 全局转换状态 */
export type ConvertState = 'peacetime' | 'converting' | 'wartime' | 'reverting';

export const CONVERT_STATE_MAP: Record<ConvertState, { label: string; color: string; bg: string }> = {
  peacetime: { label: '平时', color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  converting: { label: '转换中', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  wartime: { label: '战时', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  reverting: { label: '逆转换', color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
};

/** 三阶段定义 */
export interface PhaseDef {
  key: string;
  label: string;
  duration: number; // 分钟
  desc: string;
  tasks: number;    // 任务总数
  done: number;     // 已完成
  status: 'done' | 'active' | 'todo';
}

export const PHASE_DEFS: PhaseDef[] = [
  { key: 'p1', label: '早期转换', duration: 30, desc: '人员就位、设备启动、物资启封', tasks: 8, done: 0, status: 'todo' },
  { key: 'p2', label: '中期转换', duration: 15, desc: '密闭关闭、通风切换、掩蔽就绪', tasks: 6, done: 0, status: 'todo' },
  { key: 'p3', label: '紧急转换', duration: 3, desc: '最终密闭、战斗就绪', tasks: 4, done: 0, status: 'todo' },
];

/** 转换专篇（防护区） */
export interface ConvertSpecial {
  id: string;
  name: string;
  project: string;     // 关联工程
  elements: number;    // 转换要素数
  roles: number;       // 责任岗位数
  eta: number;         // 预计耗时(分钟)
  status: 'ready' | 'draft' | 'reviewing';
  progress: number;    // 转换进度 0-100（转换中时有值）
}

export const CONVERT_SPECIALS: ConvertSpecial[] = [
  { id: 'cs1', name: '静安苑小区转换专篇', project: '静安苑小区人防工程', elements: 18, roles: 7, eta: 30, status: 'ready', progress: 0 },
  { id: 'cs2', name: '沙河公园转换专篇', project: '沙河公园地下掩体', elements: 15, roles: 5, eta: 25, status: 'ready', progress: 0 },
  { id: 'cs3', name: '区政府地下车库转换专篇', project: '区政府地下人防工程', elements: 12, roles: 4, eta: 20, status: 'draft', progress: 0 },
  { id: 'cs4', name: '锦江文体中心转换专篇', project: '锦江文体中心地下人防', elements: 20, roles: 8, eta: 35, status: 'reviewing', progress: 0 },
  { id: 'cs5', name: '沙河街道办转换专篇', project: '沙河街道办地下人防', elements: 10, roles: 4, eta: 15, status: 'ready', progress: 0 },
  { id: 'cs6', name: '静安苑 B 栋转换专篇', project: '静安苑 B 栋地下人防', elements: 14, roles: 6, eta: 22, status: 'draft', progress: 0 },
];

/** 转换项目台账摘要 */
export interface ConvertProject {
  id: string;
  name: string;
  special: string;     // 所属专篇
  phase: string;       // 当前阶段
  progress: number;    // 进度
  leader: string;      // 负责人
  deadline: string;    // 截止
  status: 'planning' | 'in_progress' | 'done' | 'overdue';
}

export const CONVERT_PROJECTS: ConvertProject[] = [
  { id: 'cp1', name: '静安苑防护门启闭系统检测', special: '静安苑小区转换专篇', phase: '早期转换', progress: 100, leader: '张工', deadline: '08-20', status: 'done' },
  { id: 'cp2', name: '沙河公园通风系统切换', special: '沙河公园转换专篇', phase: '中期转换', progress: 65, leader: '李工', deadline: '08-25', status: 'in_progress' },
  { id: 'cp3', name: '区政府滤毒设备启封', special: '区政府地下车库转换专篇', phase: '早期转换', progress: 40, leader: '王工', deadline: '08-28', status: 'in_progress' },
  { id: 'cp4', name: '锦江文体中心物资储备', special: '锦江文体中心转换专篇', phase: '早期转换', progress: 80, leader: '赵工', deadline: '08-22', status: 'in_progress' },
  { id: 'cp5', name: '静安苑密闭门复查', special: '静安苑小区转换专篇', phase: '中期转换', progress: 30, leader: '张工', deadline: '08-30', status: 'in_progress' },
  { id: 'cp6', name: '沙河街道办通信设备检测', special: '沙河街道办转换专篇', phase: '早期转换', progress: 0, leader: '陈工', deadline: '08-18', status: 'overdue' },
];

/** 逆转换/恢复项目 */
export interface RevertItem {
  id: string;
  name: string;
  special: string;
  progress: number;
  leader: string;
  status: 'pending' | 'in_progress' | 'done';
}

export const REVERT_ITEMS: RevertItem[] = [
  { id: 'rv1', name: '静安苑设备复位检查', special: '静安苑小区转换专篇', progress: 100, leader: '张工', status: 'done' },
  { id: 'rv2', name: '沙河公园通风系统恢复', special: '沙河公园转换专篇', progress: 70, leader: '李工', status: 'in_progress' },
  { id: 'rv3', name: '区政府物资清点归库', special: '区政府地下车库转换专篇', progress: 0, leader: '王工', status: 'pending' },
  { id: 'rv4', name: '锦江文体中心场地恢复', special: '锦江文体中心转换专篇', progress: 100, leader: '赵工', status: 'done' },
];
