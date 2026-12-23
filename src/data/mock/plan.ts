// ============================================================
// 平战转换预案编辑页 Mock 数据
// ============================================================

export interface PlanStep {
  id: string;
  code: string;
  name: string;
  status: 'done' | 'active' | 'pending';
  icon: string;
}

export interface PlanNode {
  id: string;
  label: string;
  icon: string;
  duration: string;
  expanded?: boolean;
  children?: PlanNode[];
}

export interface ResourceItem {
  label: string;
  value: string;
}

export interface MaterialItem {
  name: string;
  demand: string;
  status: 'sufficient' | 'shortage';
}

export const FLOW_STEPS: PlanStep[] = [
  { id: 's1', code: '', name: '人员疏散', status: 'done', icon: 'users' },
  { id: 's2', code: '', name: '通风切换', status: 'done', icon: 'wind' },
  { id: 's3', code: '', name: '防空加固', status: 'active', icon: 'hard-hat' },
  { id: 's4', code: '', name: '标识张贴', status: 'pending', icon: 'map-pin' },
  { id: 's5', code: '', name: '物资进场', status: 'pending', icon: 'package' },
  { id: 's6', code: '', name: '验收完成', status: 'pending', icon: 'check-circle' },
];

export const PLAN_TREE: PlanNode[] = [
  {
    id: 'early',
    label: '早期转换',
    icon: 'folder-open',
    duration: '30天',
    expanded: true,
    children: [
      { id: '1.1', label: '人员疏散部署', icon: 'file', duration: '' },
      { id: '1.2', label: '通风系统切换', icon: 'file', duration: '' },
      { id: '1.3', label: '防空加固工程', icon: 'file', duration: '' },
      { id: '1.4', label: '应急标识张贴', icon: 'file', duration: '' },
    ],
  },
  {
    id: 'wartime',
    label: '临战转换',
    icon: 'folder',
    duration: '15天',
    children: [
      { id: '2.1', label: '物资进场', icon: 'file', duration: '' },
      { id: '2.2', label: '设备调试', icon: 'file', duration: '' },
    ],
  },
  {
    id: 'emergency',
    label: '紧急转换',
    icon: 'folder',
    duration: '3天',
  },
];

export const STEP_DETAIL = {
  code: '步骤 1.3',
  name: '防空加固工程',
  taskName: '防空加固工程',
  location: '西北出入口、地下一层风机机房',
  duration: 7,
  team: '结构组',
  description: '西北出入口防空门结构加固，满足防冲击密闭要求。',
  technique: '采用10#槽钢焊接加固门框，加装丁基橡胶密封胶条。',
  quantity: '2樘防空门，型钢用量 120kg',
  prerequisites: [{ id: 'p1', label: '1.2 通风系统切换' }],
  priority: 'urgent' as const,
};

export const PERSONNEL: ResourceItem[] = [
  { label: '结构施工员', value: '3 人' },
  { label: '电焊工', value: '2 人' },
  { label: '安全员', value: '1 人' },
];

export const MATERIALS: MaterialItem[] = [
  { name: '型钢', demand: '120kg', status: 'shortage' },
  { name: '密封胶条', demand: '120kg', status: 'sufficient' },
  { name: '型钢胶套', demand: '4 套', status: 'sufficient' },
  { name: '电焊条', demand: '5 盒', status: 'shortage' },
];

export const EQUIPMENT: ResourceItem[] = [
  { label: '电焊机', value: '2 台' },
  { label: '运输车辆', value: '1 辆' },
  { label: '便携式检测仪', value: '1 套' },
];

export const RESOURCE_RATE = 65;
