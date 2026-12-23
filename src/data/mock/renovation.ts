// ============================================================
// 改造方案仿真页 Mock 数据
// ============================================================

export interface PlanTab {
  id: string;
  label: string;
  version: string;
  active?: boolean;
}

export interface CostItem {
  label: string;
  amount: string;
  ratio: string;
}

export interface ImpactItem {
  type: 'positive' | 'warning';
  title: string;
  description: string;
  value: string;
  badge: 'success' | 'warning';
}

export interface ComparisonRow {
  metric: string;
  planA: string | number;
  planB: string | number;
  planC: string | number;
  type?: 'stars' | 'text';
}

/** 改造仿真 · 目标工程上下文 */
export interface RenovationTarget {
  name: string;          // 工程名称
  code: string;          // 工程编号
  region: string;        // 所属区域
  level: string;         // 现防护等级
  targetLevel: string;   // 改造目标等级
  health: number;        // 健康指数
  healthLabel: string;   // 健康状态
  area: string;          // 掩蔽面积
  age: string;           // 投用年限
}

export const RENOVATION_TARGET: RenovationTarget = {
  name: '静安苑小区人防工程',
  code: 'RFG-0206',
  region: '锦江区 · 沙河街道',
  level: '6级',
  targetLevel: '8级',
  health: 78,
  healthLabel: '亚健康',
  area: '1,200㎡',
  age: '18年',
};

/** 方案评审状态 */
export type ReviewStatus = 'approved' | 'reviewing' | 'draft';

export const REVIEW_STATUS_MAP: Record<ReviewStatus, string> = {
  approved: '已批准',
  reviewing: '评审中',
  draft: '草案',
};

export interface PlanMeta {
  status: ReviewStatus;
  duration: string;   // 施工周期
  window: string;     // 施工窗口建议
  zones: number;      // 改造区数
  achievements: { label: string; value: number; unit: string }[]; // 目标达成度
}

export const PLAN_META: Record<string, PlanMeta> = {
  A: {
    status: 'approved', duration: '45 天', window: '10-11 月（秋冬低峰）', zones: 5,
    achievements: [
      { label: '抗力等级', value: 100, unit: '达标' },
      { label: '掩蔽面积', value: 85, unit: '%' },
      { label: '通风效率', value: 90, unit: '%' },
      { label: '施工周期', value: 70, unit: '达标' },
    ],
  },
  B: {
    status: 'reviewing', duration: '75 天', window: '需评估停机影响', zones: 8,
    achievements: [
      { label: '抗力等级', value: 100, unit: '超标' },
      { label: '掩蔽面积', value: 95, unit: '%' },
      { label: '通风效率', value: 95, unit: '%' },
      { label: '施工周期', value: 45, unit: '紧张' },
    ],
  },
  C: {
    status: 'draft', duration: '30 天', window: '随时可施工', zones: 3,
    achievements: [
      { label: '抗力等级', value: 70, unit: '基本' },
      { label: '掩蔽面积', value: 60, unit: '%' },
      { label: '通风效率', value: 75, unit: '%' },
      { label: '施工周期', value: 95, unit: '达标' },
    ],
  },
};

export const PLAN_TABS: PlanTab[] = [
  { id: 'A', label: '方案A', version: 'V1.2', active: true },
  { id: 'B', label: '方案B', version: 'V2.0' },
  { id: 'C', label: '方案C', version: 'V1.1' },
];

/** 方案A：平衡优化（推荐） */
export const PLAN_A_COSTS: CostItem[] = [
  { label: '结构加固', amount: '¥ 45.0 万', ratio: '37.5%' },
  { label: '设备更新', amount: '¥ 32.0 万', ratio: '26.7%' },
  { label: '封堵工程', amount: '¥ 18.5 万', ratio: '15.4%' },
  { label: '通风改造', amount: '¥ 15.5 万', ratio: '12.9%' },
  { label: '其他费用', amount: '¥ 9.0 万', ratio: '7.5%' },
];
export const PLAN_A_TOTAL = '¥ 120 万';
export const PLAN_A_IMPACT: ImpactItem[] = [
  { type: 'positive', title: '抗力等级提升', description: '6级 → 8级，满足新规要求', value: '↑ 2级', badge: 'success' },
  { type: 'positive', title: '掩蔽面积增加', description: '有效容纳人数提升 25%', value: '↑ 300㎡', badge: 'success' },
  { type: 'positive', title: '通风量优化', description: '滤毒通风效率提升 50%', value: '↑ 400m³/h', badge: 'success' },
  { type: 'warning', title: '施工周期', description: '需协调停机窗口', value: '45天', badge: 'warning' },
];

/** 方案B：最高防护（造价高、工程量大） */
export const PLAN_B_COSTS: CostItem[] = [
  { label: '结构加固', amount: '¥ 68.0 万', ratio: '45.3%' },
  { label: '设备更新', amount: '¥ 45.0 万', ratio: '30.0%' },
  { label: '封堵工程', amount: '¥ 22.0 万', ratio: '14.7%' },
  { label: '通风改造', amount: '¥ 12.0 万', ratio: '8.0%' },
  { label: '其他费用', amount: '¥ 3.0 万', ratio: '2.0%' },
];
export const PLAN_B_TOTAL = '¥ 150 万';
export const PLAN_B_IMPACT: ImpactItem[] = [
  { type: 'positive', title: '抗力等级提升', description: '6级 → 9级，超新规标准', value: '↑ 3级', badge: 'success' },
  { type: 'positive', title: '掩蔽面积增加', description: '有效容纳人数提升 45%', value: '↑ 500㎡', badge: 'success' },
  { type: 'positive', title: '通风量优化', description: '滤毒通风效率提升 80%', value: '↑ 650m³/h', badge: 'success' },
  { type: 'warning', title: '施工周期', description: '大规模施工，停机时间长', value: '75天', badge: 'warning' },
];

/** 方案C：成本最小（低投入、快上线） */
export const PLAN_C_COSTS: CostItem[] = [
  { label: '结构加固', amount: '¥ 30.0 万', ratio: '30.0%' },
  { label: '设备更新', amount: '¥ 28.0 万', ratio: '28.0%' },
  { label: '封堵工程', amount: '¥ 15.0 万', ratio: '15.0%' },
  { label: '通风改造', amount: '¥ 18.0 万', ratio: '18.0%' },
  { label: '其他费用', amount: '¥ 9.0 万', ratio: '9.0%' },
];
export const PLAN_C_TOTAL = '¥ 100 万';
export const PLAN_C_IMPACT: ImpactItem[] = [
  { type: 'positive', title: '抗力等级提升', description: '6级 → 7级，基本满足要求', value: '↑ 1级', badge: 'success' },
  { type: 'positive', title: '掩蔽面积增加', description: '有效容纳人数提升 12%', value: '↑ 150㎡', badge: 'success' },
  { type: 'positive', title: '通风量优化', description: '滤毒通风效率提升 30%', value: '↑ 220m³/h', badge: 'success' },
  { type: 'warning', title: '施工周期', description: '小范围施工，快速上线', value: '30天', badge: 'warning' },
];

// 兼容旧引用（Plan A 默认）
export const COST_ITEMS = PLAN_A_COSTS;
export const TOTAL_COST = PLAN_A_TOTAL;
export const IMPACT_ITEMS = PLAN_A_IMPACT;

export const COMPARISON_ROWS: ComparisonRow[] = [
  { metric: '技术可行性', planA: 5, planB: 4, planC: 4, type: 'stars' },
  { metric: '防护效能', planA: 4, planB: 5, planC: 4, type: 'stars' },
  { metric: '工程量', planA: 3, planB: 4, planC: 4, type: 'stars' },
  { metric: '估算投资', planA: '¥ 120万', planB: '¥ 150万', planC: '¥ 100万', type: 'text' },
  { metric: '推荐指数', planA: 5, planB: 4, planC: 4, type: 'stars' },
];

export const TOOL_TABS = [
  { id: 'reinforce', label: '加固绘制', icon: 'pen-tool', active: true },
  { id: 'replace', label: '构件替换', icon: 'box' },
  { id: 'seal', label: '封堵添加', icon: 'plus-square' },
  { id: 'remove', label: '拆除标记', icon: 'hammer' },
];

/** 施工阶段排期（横道图） */
export interface PhaseItem {
  key: string;
  label: string;
  /** 在工期[0,100]内的起始百分比 */
  start: number;
  end: number;
  status: 'done' | 'active' | 'todo';
  remark?: string;
}

/** 里程碑/验收节点 */
export interface Milestone {
  key: string;
  label: string;
  pos: number;
  state: 'achieved' | 'pending';
}

/** 按方案生成阶段：A 进行到第2段、B 第1段、C 第1段，以此体现进度差异 */
export const PLAN_PHASES: Record<string, PhaseItem[]> = {
  A: [
    { key: 'stage-struct', label: '基础与结构改造', start: 0, end: 30, status: 'done' },
    { key: 'stage-door', label: '密闭门/构件替换', start: 20, end: 55, status: 'active', remark: '本阶段' },
    { key: 'stage-device', label: '设备系统升级', start: 50, end: 80, status: 'todo' },
    { key: 'stage-debug', label: '联合调试与验收', start: 78, end: 100, status: 'todo' },
  ],
  B: [
    { key: 'stage-struct', label: '基础与结构改造', start: 0, end: 42, status: 'active', remark: '本阶段' },
    { key: 'stage-door', label: '密闭门/构件替换', start: 38, end: 66, status: 'todo' },
    { key: 'stage-device', label: '设备系统升级', start: 60, end: 86, status: 'todo' },
    { key: 'stage-debug', label: '联合调试与验收', start: 84, end: 100, status: 'todo' },
  ],
  C: [
    { key: 'stage-struct', label: '基础与结构改造', start: 0, end: 100, status: 'active', remark: '本阶段' },
    { key: 'stage-door', label: '密闭门/构件替换', start: 0, end: 100, status: 'todo' },
    { key: 'stage-device', label: '设备系统升级', start: 0, end: 100, status: 'todo' },
    { key: 'stage-debug', label: '联合调试与验收', start: 0, end: 100, status: 'todo' },
  ],
};

export const PLAN_MILESTONES: Milestone[] = [
  { key: 'm-struct', label: '结构改造开工', pos: 5, state: 'achieved' },
  { key: 'm-door', label: '构件替换完成', pos: 55, state: 'pending' },
  { key: 'm-debug', label: '联合验收交付', pos: 100, state: 'pending' },
];

export const PHASE_COLORS = ['#00d4ff', '#10b981', '#f59e0b', '#8b5cf6'];