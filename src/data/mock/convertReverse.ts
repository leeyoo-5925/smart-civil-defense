// ============================================================
// 逆转换 Mock 数据（P-21）
// ============================================================

/** 逆转换流程阶段 */
export type ReversePhase = 'standby' | 'init' | 'reset' | 'return' | 'restore' | 'done';

export const REVERSE_PHASE_MAP: Record<ReversePhase, { label: string; color: string; desc: string }> = {
  standby: { label: '待命', color: '#64748b', desc: '战时状态，等待逆转换指令' },
  init: { label: '逆转换启动', color: '#8b5cf6', desc: '下达逆转换命令，各组就位' },
  reset: { label: '设备复位', color: '#00d4ff', desc: '防护设备/通风系统/通信设备复位' },
  return: { label: '物资归库', color: '#f59e0b', desc: '应急物资清点、归库、封存' },
  restore: { label: '场地恢复', color: '#10b981', desc: '工程内部清理、功能恢复' },
  done: { label: '恢复平时', color: '#10b981', desc: '全面恢复平时运营状态' },
};

export const REVERSE_FLOW: { key: ReversePhase; duration: number }[] = [
  { key: 'init', duration: 5 },
  { key: 'reset', duration: 20 },
  { key: 'return', duration: 15 },
  { key: 'restore', duration: 10 },
];

/** 逆转换项目 */
export interface ReverseProject {
  id: string;
  name: string;
  special: string;        // 所属专篇
  phase: ReversePhase;
  progress: number;       // 0-100
  leader: string;
  deadline: string;
  status: 'pending' | 'in_progress' | 'done' | 'overdue';
}

export const REVERSE_PROJECTS: ReverseProject[] = [
  { id: 'rp1', name: '静安苑防护设备复位', special: '静安苑小区转换专篇', phase: 'reset', progress: 100, leader: '张工', deadline: 'D+1 12:00', status: 'done' },
  { id: 'rp2', name: '静安苑通风系统恢复', special: '静安苑小区转换专篇', phase: 'restore', progress: 80, leader: '李工', deadline: 'D+1 18:00', status: 'in_progress' },
  { id: 'rp3', name: '静安苑物资清点归库', special: '静安苑小区转换专篇', phase: 'return', progress: 60, leader: '赵科员', deadline: 'D+1 15:00', status: 'in_progress' },
  { id: 'rp4', name: '沙河公园防护门解锁', special: '沙河公园转换专篇', phase: 'reset', progress: 100, leader: '王工', deadline: 'D+1 10:00', status: 'done' },
  { id: 'rp5', name: '沙河公园通风系统恢复', special: '沙河公园转换专篇', phase: 'restore', progress: 70, leader: '李工', deadline: 'D+1 16:00', status: 'in_progress' },
  { id: 'rp6', name: '沙河公园物资归库', special: '沙河公园转换专篇', phase: 'return', progress: 0, leader: '陈工', deadline: 'D+1 09:00', status: 'overdue' },
  { id: 'rp7', name: '区政府设备复位检查', special: '区政府地下车库转换专篇', phase: 'reset', progress: 45, leader: '王工', deadline: 'D+2 12:00', status: 'in_progress' },
  { id: 'rp8', name: '锦江文体中心场地恢复', special: '锦江文体中心转换专篇', phase: 'restore', progress: 100, leader: '赵工', deadline: 'D+1 14:00', status: 'done' },
  { id: 'rp9', name: '锦江文体中心物资清点', special: '锦江文体中心转换专篇', phase: 'return', progress: 90, leader: '刘科员', deadline: 'D+1 17:00', status: 'in_progress' },
  { id: 'rp10', name: '沙河街道办通信设备复位', special: '沙河街道办转换专篇', phase: 'reset', progress: 0, leader: '陈工', deadline: 'D+2 10:00', status: 'pending' },
];

/** 设备复位检查项 */
export interface ResetCheckItem {
  id: string;
  name: string;
  category: 'door' | 'ventilation' | 'power' | 'comm' | 'monitor';
  project: string;
  operator: string;
  status: 'done' | 'pending' | 'issue';
  remark?: string;
}

export const RESET_CHECKS: ResetCheckItem[] = [
  { id: 'rc1', name: '防护门解锁并测试启闭', category: 'door', project: '静安苑小区', operator: '张工', status: 'done' },
  { id: 'rc2', name: '密闭门复位密封检测', category: 'door', project: '静安苑小区', operator: '张工', status: 'done' },
  { id: 'rc3', name: '滤毒通风模式切回自然通风', category: 'ventilation', project: '静安苑小区', operator: '李工', status: 'done' },
  { id: 'rc4', name: '风机运行模式恢复', category: 'ventilation', project: '静安苑小区', operator: '李工', status: 'issue', remark: '2 号风机异响，需检修' },
  { id: 'rc5', name: '应急电源拆卸恢复市电', category: 'power', project: '静安苑小区', operator: '张工', status: 'done' },
  { id: 'rc6', name: '防护门解锁', category: 'door', project: '沙河公园', operator: '王工', status: 'done' },
  { id: 'rc7', name: '通风系统恢复', category: 'ventilation', project: '沙河公园', operator: '李工', status: 'pending' },
  { id: 'rc8', name: '对讲机回收检查', category: 'comm', project: '静安苑小区', operator: '陈工', status: 'done' },
  { id: 'rc9', name: '卫星电话归库', category: 'comm', project: '静安苑小区', operator: '陈工', status: 'done' },
  { id: 'rc10', name: '监控摄像头角度复位', category: 'monitor', project: '沙河公园', operator: '王工', status: 'pending' },
  { id: 'rc11', name: '门禁系统恢复平时模式', category: 'door', project: '区政府', operator: '王工', status: 'pending' },
  { id: 'rc12', name: '环境监测设备校准', category: 'monitor', project: '锦江文体中心', operator: '赵工', status: 'done' },
];

export const CATEGORY_MAP: Record<string, { label: string; color: string }> = {
  door: { label: '防护门', color: '#00d4ff' },
  ventilation: { label: '通风系统', color: '#10b981' },
  power: { label: '电力系统', color: '#f59e0b' },
  comm: { label: '通信设备', color: '#8b5cf6' },
  monitor: { label: '监控设备', color: '#ef4444' },
};

/** 物资归库记录 */
export interface ResourceReturn {
  id: string;
  name: string;
  amount: string;
  project: string;
  returned: string;     // 已归库数量
  status: 'done' | 'partial' | 'pending';
  handler: string;
}

export const RESOURCE_RETURNS: ResourceReturn[] = [
  { id: 'rr1', name: '饮用水', amount: '500 L', project: '静安苑小区', returned: '500 L', status: 'done', handler: '赵科员' },
  { id: 'rr2', name: '干粮', amount: '300 份', project: '静安苑小区', returned: '280 份', status: 'partial', handler: '赵科员' },
  { id: 'rr3', name: '急救包', amount: '20 套', project: '静安苑小区', returned: '20 套', status: 'done', handler: '赵科员' },
  { id: 'rr4', name: '对讲机', amount: '30 台', project: '静安苑小区', returned: '30 台', status: 'done', handler: '陈工' },
  { id: 'rr5', name: '卫星电话', amount: '2 部', project: '静安苑小区', returned: '2 部', status: 'done', handler: '陈工' },
  { id: 'rr6', name: '防毒面具', amount: '200 个', project: '静安苑小区', returned: '0', status: 'pending', handler: '赵科员' },
  { id: 'rr7', name: '饮用水', amount: '300 L', project: '沙河公园', returned: '0', status: 'pending', handler: '陈工' },
  { id: 'rr8', name: '干粮', amount: '200 份', project: '锦江文体中心', returned: '200 份', status: 'done', handler: '刘科员' },
];
