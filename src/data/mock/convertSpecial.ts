// ============================================================
// 转换专篇 Mock 数据（P-18）
// ============================================================

import type { PlanLevel } from './planOrg';

/** 专篇列表 */
export interface SpecialItem {
  id: string;
  name: string;
  project: string;
  level: PlanLevel;
  elements: number;
  roles: number;
  duration: number;   // 预计耗时 min
  status: 'ready' | 'draft' | 'reviewing';
  progress: number;   // 转换进度
}

export const SPECIAL_LIST: SpecialItem[] = [
  { id: 's1', name: '静安苑小区转换专篇', project: '静安苑小区人防工程', level: 'scene', elements: 18, roles: 7, duration: 30, status: 'ready', progress: 0 },
  { id: 's2', name: '沙河公园转换专篇', project: '沙河公园地下掩体', level: 'scene', elements: 15, roles: 5, duration: 25, status: 'ready', progress: 0 },
  { id: 's3', name: '区政府地下车库转换专篇', project: '区政府地下人防工程', level: 'department', elements: 12, roles: 4, duration: 20, status: 'draft', progress: 0 },
  { id: 's4', name: '锦江文体中心转换专篇', project: '锦江文体中心地下人防', level: 'scene', elements: 20, roles: 8, duration: 35, status: 'reviewing', progress: 0 },
  { id: 's5', name: '沙河街道办转换专篇', project: '沙河街道办地下人防', level: 'department', elements: 10, roles: 4, duration: 15, status: 'ready', progress: 0 },
  { id: 's6', name: '静安苑 B 栋转换专篇', project: '静安苑 B 栋地下人防', level: 'scene', elements: 14, roles: 6, duration: 22, status: 'draft', progress: 0 },
];

/** 五要素类型 */
export type ElementType = 'trigger' | 'action' | 'role' | 'resource' | 'deadline';

export const ELEMENT_LABELS: Record<ElementType, string> = {
  trigger: '触发条件',
  action: '处置步骤',
  role: '责任岗位',
  resource: '资源需求',
  deadline: '时限要求',
};

export const ELEMENT_COLORS: Record<ElementType, string> = {
  trigger: '#ef4444',
  action: '#00d4ff',
  role: '#10b981',
  resource: '#f59e0b',
  deadline: '#8b5cf6',
};

/** 转换要素清单（选中专篇的详情） */
export interface ConvertElement {
  id: string;
  type: ElementType;
  content: string;
  role: string;       // 责任岗位
  duration: number;   // 预计耗时 min
  phase: 'p1' | 'p2' | 'p3';  // 所属阶段
  status: 'done' | 'active' | 'todo';
  dependency?: string; // 前置依赖
}

export const CONVERT_ELEMENTS: ConvertElement[] = [
  // 早期转换
  { id: 'e1', type: 'trigger', content: '接上级指令启动早期转换', role: '总指挥', duration: 0, phase: 'p1', status: 'todo' },
  { id: 'e2', type: 'role', content: '转换指挥组就位，开启指挥室', role: '指挥组组长', duration: 5, phase: 'p1', status: 'todo', dependency: 'e1' },
  { id: 'e3', type: 'action', content: '防护门启闭系统检测与试运行', role: '机电班组', duration: 10, phase: 'p1', status: 'todo', dependency: 'e2' },
  { id: 'e4', type: 'action', content: '滤毒设备启封与调试', role: '防化班组', duration: 8, phase: 'p1', status: 'todo', dependency: 'e2' },
  { id: 'e5', type: 'resource', content: '启封应急物资：饮用水 500L、干粮 300 份', role: '后勤保障组', duration: 5, phase: 'p1', status: 'todo', dependency: 'e2' },
  { id: 'e6', type: 'deadline', content: '早期转换须在 30 分钟内完成', role: '总指挥', duration: 30, phase: 'p1', status: 'todo', dependency: 'e1' },
  // 中期转换
  { id: 'e7', type: 'trigger', content: '早期转换完成，启动中期转换', role: '总指挥', duration: 0, phase: 'p2', status: 'todo', dependency: 'e6' },
  { id: 'e8', type: 'action', content: '关闭所有密闭门，切换至滤毒通风模式', role: '机电班组', duration: 8, phase: 'p2', status: 'todo', dependency: 'e7' },
  { id: 'e9', type: 'action', content: '人员掩蔽就位，清点人数', role: '疏散引导组', duration: 5, phase: 'p2', status: 'todo', dependency: 'e7' },
  { id: 'e10', type: 'resource', content: '启用应急通信：对讲机 30 台、卫星电话 2 部', role: '通信保障组', duration: 2, phase: 'p2', status: 'todo', dependency: 'e7' },
  { id: 'e11', type: 'deadline', content: '中期转换须在 15 分钟内完成', role: '总指挥', duration: 15, phase: 'p2', status: 'todo', dependency: 'e7' },
  // 紧急转换
  { id: 'e12', type: 'trigger', content: '中期转换完成，启动紧急转换', role: '总指挥', duration: 0, phase: 'p3', status: 'todo', dependency: 'e11' },
  { id: 'e13', type: 'action', content: '最终密闭检查，确认所有防护门锁闭', role: '机电班组', duration: 2, phase: 'p3', status: 'todo', dependency: 'e12' },
  { id: 'e14', type: 'action', content: '战斗就位，启动战时值班', role: '指挥组组长', duration: 1, phase: 'p3', status: 'todo', dependency: 'e12' },
  { id: 'e15', type: 'deadline', content: '紧急转换须在 3 分钟内完成', role: '总指挥', duration: 3, phase: 'p3', status: 'todo', dependency: 'e12' },
];

/** 责任岗位清单 */
export interface RoleEntry {
  id: string;
  name: string;
  duty: string;
  member: string;
  phone: string;
}

export const ROLE_ENTRIES: RoleEntry[] = [
  { id: 'r1', name: '总指挥', duty: '全面指挥转换行动', member: '刘区长', phone: '138****0001' },
  { id: 'r2', name: '指挥组组长', duty: '指挥室运营、指令传达', member: '张科长', phone: '138****0002' },
  { id: 'r3', name: '机电班组', duty: '防护门/通风系统操作', member: '张工', phone: '138****0003' },
  { id: 'r4', name: '防化班组', duty: '滤毒设备与辐射监测', member: '李工', phone: '138****0004' },
  { id: 'r5', name: '疏散引导组', duty: '人员掩蔽与清点', member: '王主任', phone: '138****0005' },
  { id: 'r6', name: '后勤保障组', duty: '物资启封与配给', member: '赵科员', phone: '138****0006' },
  { id: 'r7', name: '通信保障组', duty: '应急通信启封与值守', member: '陈工', phone: '138****0007' },
];

/** 资源清单 */
export interface ResourceEntry {
  id: string;
  name: string;
  amount: string;
  location: string;
  status: 'sealed' | 'unsealed' | 'in_use';
}

export const RESOURCE_ENTRIES: ResourceEntry[] = [
  { id: 'res1', name: '饮用水', amount: '500 L', location: '储藏库 A 区', status: 'sealed' },
  { id: 'res2', name: '干粮', amount: '300 份', location: '储藏库 A 区', status: 'sealed' },
  { id: 'res3', name: '急救包', amount: '20 套', location: '医疗站', status: 'sealed' },
  { id: 'res4', name: '对讲机', amount: '30 台', location: '通信室', status: 'sealed' },
  { id: 'res5', name: '卫星电话', amount: '2 部', location: '通信室', status: 'sealed' },
  { id: 'res6', name: '防毒面具', amount: '200 个', location: '储藏库 B 区', status: 'sealed' },
];
