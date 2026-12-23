// ============================================================
// 预案体系组织 Mock 数据（P-15）
// ============================================================

/** 层级类型 */
export type PlanLevel = 'overall' | 'special' | 'department' | 'scene';

export const LEVEL_LABELS: Record<PlanLevel, string> = {
  overall: '总体预案',
  special: '专项预案',
  department: '部门预案',
  scene: '现场预案',
};

export const LEVEL_COLORS: Record<PlanLevel, string> = {
  overall: '#00d4ff',
  special: '#10b981',
  department: '#f59e0b',
  scene: '#8b5cf6',
};

/** 体系树节点 */
export interface OrgNode {
  id: string;
  name: string;
  level: PlanLevel;
  /** 挂载的切片数 */
  sliceCount: number;
  /** 预案版本 */
  version: string;
  /** 更新时间 */
  updateTime: string;
  /** 状态 */
  status: 'active' | 'draft' | 'reviewing';
  children?: OrgNode[];
}

/** 四级预案体系树 */
export const ORG_TREE: OrgNode[] = [
  {
    id: 'n1',
    name: '锦江区人民防空总体应急预案',
    level: 'overall',
    sliceCount: 24,
    version: 'V3.0',
    updateTime: '2026-08-20',
    status: 'active',
    children: [
      {
        id: 'n1-1',
        name: '防空袭疏散专项预案',
        level: 'special',
        sliceCount: 18,
        version: 'V2.1',
        updateTime: '2026-08-15',
        status: 'active',
        children: [
          {
            id: 'n1-1-1',
            name: '沙河街道疏散预案',
            level: 'department',
            sliceCount: 12,
            version: 'V1.5',
            updateTime: '2026-08-10',
            status: 'active',
            children: [
              { id: 'n1-1-1-1', name: '静安苑小区人防工程疏散方案', level: 'scene', sliceCount: 6, version: 'V1.0', updateTime: '2026-07-30', status: 'active' },
              { id: 'n1-1-1-2', name: '沙河公园地下掩体疏散方案', level: 'scene', sliceCount: 5, version: 'V1.0', updateTime: '2026-07-28', status: 'active' },
            ],
          },
          {
            id: 'n1-1-2',
            name: '书院街街道疏散预案',
            level: 'department',
            sliceCount: 10,
            version: 'V1.2',
            updateTime: '2026-08-05',
            status: 'active',
          },
        ],
      },
      {
        id: 'n1-2',
        name: '人防工程平战转换专项预案',
        level: 'special',
        sliceCount: 15,
        version: 'V2.0',
        updateTime: '2026-08-18',
        status: 'active',
        children: [
          { id: 'n1-2-1', name: '静安苑工程平战转换方案', level: 'department', sliceCount: 8, version: 'V1.1', updateTime: '2026-08-12', status: 'active' },
          { id: 'n1-2-2', name: '沙河公园工程平战转换方案', level: 'department', sliceCount: 7, version: 'V1.0', updateTime: '2026-08-08', status: 'reviewing' },
        ],
      },
      {
        id: 'n1-3',
        name: '人防工程抢修抢建专项预案',
        level: 'special',
        sliceCount: 14,
        version: 'V1.8',
        updateTime: '2026-08-22',
        status: 'active',
        children: [
          { id: 'n1-3-1', name: '抢修队伍编成与出动方案', level: 'department', sliceCount: 9, version: 'V1.3', updateTime: '2026-08-14', status: 'active' },
        ],
      },
      {
        id: 'n1-4',
        name: '战时医疗救护专项预案',
        level: 'special',
        sliceCount: 11,
        version: 'V1.0',
        updateTime: '2026-08-25',
        status: 'draft',
      },
    ],
  },
];

/** 挂载到选中节点的切片列表 */
export interface MountedSlice {
  id: string;
  type: 'trigger' | 'action' | 'role' | 'resource' | 'deadline';
  content: string;
  sourcePlan: string;
}

export const MOUNTED_SLICES: MountedSlice[] = [
  { id: 'ms1', type: 'trigger', content: '防空警报发出后 30 分钟内启动疏散', sourcePlan: '沙河街道疏散预案' },
  { id: 'ms2', type: 'action', content: '疏散引导组按预定路线组织居民撤离至静安苑小区人防工程', sourcePlan: '静安苑小区人防工程疏散方案' },
  { id: 'ms3', type: 'action', content: '抢险抢修组对受损工程设施进行紧急抢修恢复', sourcePlan: '抢修队伍编成与出动方案' },
  { id: 'ms4', type: 'role', content: '总指挥（区长）：全面指挥疏散行动', sourcePlan: '锦江区人民防空总体应急预案' },
  { id: 'ms5', type: 'role', content: '疏散引导组组长：负责路线引导与人员清点', sourcePlan: '沙河街道疏散预案' },
  { id: 'ms6', type: 'resource', content: '应急物资：饮用水 500L、干粮 300份、急救包 20套', sourcePlan: '静安苑小区人防工程疏散方案' },
  { id: 'ms7', type: 'deadline', content: '警报发出后 30 分钟内完成疏散准备', sourcePlan: '沙河街道疏散预案' },
  { id: 'ms8', type: 'deadline', content: '疏散完成后 2 小时内完成人员清点', sourcePlan: '静安苑小区人防工程疏散方案' },
];

/** 层级校验规则 */
export interface ValidationRule {
  rule: string;
  passed: boolean;
  detail?: string;
}

export const VALIDATION_RULES: ValidationRule[] = [
  { rule: '总体预案必须存在且为根节点', passed: true },
  { rule: '专项预案必须挂载在总体预案下', passed: true },
  { rule: '部门预案必须挂载在专项预案下', passed: true },
  { rule: '现场预案必须挂载在部门预案下', passed: true },
  { rule: '每个节点至少挂载 1 个切片', passed: false, detail: '战时医疗救护专项预案（草稿）尚未挂载切片' },
  { rule: '预案版本须为最新版本', passed: true },
  { rule: '不得跨层级挂载', passed: true },
];
