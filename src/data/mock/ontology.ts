// ============================================================
// 本体与知识 Mock 数据（P-24）
// ============================================================

/** 本体分类（本体树节点） */
export interface OntologyClass {
  id: string;
  name: string;
  /** 类层级 depth 0-4 */
  depth: number;
  /** 父类 ID，顶层为 null */
  parentId: string | null;
  /** 实例数 */
  instanceCount: number;
  /** 关系数（出边+入边） */
  relationCount: number;
  /** 颜色标识（按大类区分） */
  color: string;
  children?: OntologyClass[];
}

export const ONTOLOGY_CLASSES: OntologyClass[] = [
  // 顶层 4 大类
  { id: 'c1', name: '防护工程', depth: 0, parentId: null, instanceCount: 8, relationCount: 42, color: '#00d4ff', children: [
    { id: 'c1-1', name: '掩蔽工程', depth: 1, parentId: 'c1', instanceCount: 5, relationCount: 25, color: '#00d4ff', children: [
      { id: 'c1-1-1', name: '人员掩蔽所', depth: 2, parentId: 'c1-1', instanceCount: 3, relationCount: 15, color: '#00d4ff' },
      { id: 'c1-1-2', name: '专业队掩蔽所', depth: 2, parentId: 'c1-1', instanceCount: 2, relationCount: 10, color: '#00d4ff' },
    ]},
    { id: 'c1-2', name: '物资库工程', depth: 1, parentId: 'c1', instanceCount: 2, relationCount: 12, color: '#00d4ff' },
    { id: 'c1-3', name: '救护站工程', depth: 1, parentId: 'c1', instanceCount: 1, relationCount: 5, color: '#00d4ff' },
  ]},
  { id: 'c2', name: '防护设备', depth: 0, parentId: null, instanceCount: 24, relationCount: 86, color: '#10b981', children: [
    { id: 'c2-1', name: '防护门/密闭门', depth: 1, parentId: 'c2', instanceCount: 10, relationCount: 35, color: '#10b981' },
    { id: 'c2-2', name: '滤毒通风设备', depth: 1, parentId: 'c2', instanceCount: 6, relationCount: 20, color: '#10b981' },
    { id: 'c2-3', name: '电力与照明', depth: 1, parentId: 'c2', instanceCount: 5, relationCount: 16, color: '#10b981' },
    { id: 'c2-4', name: '监测与报警设备', depth: 1, parentId: 'c2', instanceCount: 3, relationCount: 15, color: '#10b981' },
  ]},
  { id: 'c3', name: '人防业务', depth: 0, parentId: null, instanceCount: 12, relationCount: 54, color: '#f59e0b', children: [
    { id: 'c3-1', name: '预案', depth: 1, parentId: 'c3', instanceCount: 4, relationCount: 18, color: '#f59e0b' },
    { id: 'c3-2', name: '转换流程', depth: 1, parentId: 'c3', instanceCount: 5, relationCount: 22, color: '#f59e0b' },
    { id: 'c3-3', name: '预警告警', depth: 1, parentId: 'c3', instanceCount: 3, relationCount: 14, color: '#f59e0b' },
  ]},
  { id: 'c4', name: '应急资源', depth: 0, parentId: null, instanceCount: 32, relationCount: 68, color: '#8b5cf6', children: [
    { id: 'c4-1', name: '应急物资', depth: 1, parentId: 'c4', instanceCount: 15, relationCount: 30, color: '#8b5cf6' },
    { id: 'c4-2', name: '应急队伍', depth: 1, parentId: 'c4', instanceCount: 7, relationCount: 20, color: '#8b5cf6' },
    { id: 'c4-3', name: '通信设备', depth: 1, parentId: 'c4', instanceCount: 10, relationCount: 18, color: '#8b5cf6' },
  ]},
];

/** 关系类型 */
export interface RelationType {
  key: string;
  label: string;
  direction: 'forward' | 'bidirectional';
  count: number;
  color: string;
}

export const RELATION_TYPES: RelationType[] = [
  { key: 'part_of', label: '属于', direction: 'forward', count: 18, color: '#00d4ff' },
  { key: 'located_in', label: '位于', direction: 'forward', count: 12, color: '#10b981' },
  { key: 'contains', label: '包含', direction: 'forward', count: 22, color: '#f59e0b' },
  { key: 'relates_to', label: '关联', direction: 'bidirectional', count: 15, color: '#8b5cf6' },
  { key: 'depends_on', label: '依赖', direction: 'forward', count: 10, color: '#ef4444' },
  { key: 'managed_by', label: '管理', direction: 'forward', count: 8, color: '#64748b' },
  { key: 'equipped_with', label: '配备', direction: 'forward', count: 14, color: '#ec4899' },
];

/** 图谱节点（本体图可视化用） */
export interface GraphNode {
  id: string;
  label: string;
  color: string;
  x: number;   // 0-100 百分位
  y: number;   // 0-100 百分位
  size: number; // 节点大小等级 1-4
}

/** 图谱关系 */
export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  type: string;
  color: string;
}

export const GRAPH_NODES: GraphNode[] = [
  // 中心4大类（大）
  { id: 'c1', label: '防护工程', color: '#00d4ff', x: 50, y: 15, size: 4 },
  { id: 'c2', label: '防护设备', color: '#10b981', x: 15, y: 55, size: 4 },
  { id: 'c3', label: '人防业务', color: '#f59e0b', x: 85, y: 55, size: 4 },
  { id: 'c4', label: '应急资源', color: '#8b5cf6', x: 50, y: 90, size: 4 },
  // 子类（中）
  { id: 'c1-1', label: '掩蔽工程', color: '#00d4ff', x: 30, y: 30, size: 3 },
  { id: 'c1-2', label: '物资库', color: '#00d4ff', x: 50, y: 35, size: 3 },
  { id: 'c2-1', label: '防护门', color: '#10b981', x: 18, y: 75, size: 3 },
  { id: 'c2-2', label: '滤毒通风', color: '#10b981', x: 32, y: 75, size: 3 },
  { id: 'c3-1', label: '预案', color: '#f59e0b', x: 68, y: 75, size: 3 },
  { id: 'c3-2', label: '转换流程', color: '#f59e0b', x: 82, y: 75, size: 3 },
  { id: 'c4-1', label: '应急物资', color: '#8b5cf6', x: 35, y: 85, size: 3 },
  { id: 'c4-2', label: '应急队伍', color: '#8b5cf6', x: 65, y: 85, size: 3 },
  // 小节点（示例实例）
  { id: 's1', label: '静安苑工程', color: '#00d4ff', x: 20, y: 20, size: 2 },
  { id: 's2', label: '沙河公园工程', color: '#00d4ff', x: 40, y: 20, size: 2 },
  { id: 'd1', label: '防护密闭门', color: '#10b981', x: 8, y: 65, size: 2 },
  { id: 'd2', label: '自动排气阀', color: '#10b981', x: 22, y: 85, size: 2 },
  { id: 'p1', label: '疏散专项预案', color: '#f59e0b', x: 78, y: 65, size: 2 },
  { id: 'p2', label: '平战转换流程', color: '#f59e0b', x: 92, y: 65, size: 2 },
  { id: 'r1', label: '机电班组', color: '#8b5cf6', x: 50, y: 95, size: 2 },
  { id: 'r2', label: '防化班组', color: '#8b5cf6', x: 80, y: 95, size: 2 },
];

export const GRAPH_EDGES: GraphEdge[] = [
  { id: 'e1', from: 'c1', to: 'c1-1', type: 'contains', color: '#f59e0b' },
  { id: 'e2', from: 'c1', to: 'c1-2', type: 'contains', color: '#f59e0b' },
  { id: 'e3', from: 'c2', to: 'c2-1', type: 'contains', color: '#f59e0b' },
  { id: 'e4', from: 'c2', to: 'c2-2', type: 'contains', color: '#f59e0b' },
  { id: 'e5', from: 'c3', to: 'c3-1', type: 'contains', color: '#f59e0b' },
  { id: 'e6', from: 'c3', to: 'c3-2', type: 'contains', color: '#f59e0b' },
  { id: 'e7', from: 'c4', to: 'c4-1', type: 'contains', color: '#f59e0b' },
  { id: 'e8', from: 'c4', to: 'c4-2', type: 'contains', color: '#f59e0b' },
  { id: 'e9', from: 'c1-1', to: 's1', type: 'part_of', color: '#00d4ff' },
  { id: 'e10', from: 'c1-1', to: 's2', type: 'part_of', color: '#00d4ff' },
  { id: 'e11', from: 'c2-1', to: 'd1', type: 'part_of', color: '#00d4ff' },
  { id: 'e12', from: 'c2-2', to: 'd2', type: 'part_of', color: '#00d4ff' },
  { id: 'e13', from: 'c3-1', to: 'p1', type: 'part_of', color: '#00d4ff' },
  { id: 'e14', from: 'c3-2', to: 'p2', type: 'part_of', color: '#00d4ff' },
  { id: 'e15', from: 'c4-2', to: 'r1', type: 'part_of', color: '#00d4ff' },
  { id: 'e16', from: 'c4-2', to: 'r2', type: 'part_of', color: '#00d4ff' },
  // 跨类关联
  { id: 'e17', from: 'c1', to: 'c2', type: 'equipped_with', color: '#ec4899' },
  { id: 'e18', from: 'c1', to: 'c4', type: 'depends_on', color: '#ef4444' },
  { id: 'e19', from: 'c3', to: 'c1', type: 'relates_to', color: '#8b5cf6' },
  { id: 'e20', from: 'c3-1', to: 'c4-2', type: 'managed_by', color: '#64748b' },
];

/** 知识条目 */
export interface KnowledgeEntry {
  id: string;
  title: string;
  classId: string;        // 关联本体类
  className: string;
  type: 'rule' | 'definition' | 'standard' | 'case';
  content: string;
  author: string;
  updateDate: string;
  refs: string[];        // 关联条目
}

export const KNOWLEDGE_TYPES: Record<string, { label: string; color: string }> = {
  rule: { label: '规则推理', color: '#ef4444' },
  definition: { label: '术语定义', color: '#00d4ff' },
  standard: { label: '规范标准', color: '#10b981' },
  case: { label: '历史案例', color: '#8b5cf6' },
};

export const KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  { id: 'k1', title: '甲类人防工程定义', classId: 'c1', className: '防护工程', type: 'definition', content: '甲类防空地下室是指能满足战时对核武器、化学武器、生物武器及常规武器相应抗力等级防护要求的工程，按抗力等级分为1、2、2B、3、4、4B、5、6、6B九个等级。', author: '人防标准处', updateDate: '2026-08-15', refs: ['k2', 'k5'] },
  { id: 'k2', title: '乙类人防工程定义', classId: 'c1', className: '防护工程', type: 'definition', content: '乙类防空地下室是指能满足战时对化学武器、生物武器及常规武器相应抗力等级防护要求，不考虑核武器防护的工程。', author: '人防标准处', updateDate: '2026-08-15', refs: ['k1'] },
  { id: 'k3', title: '防护密闭门启闭规则', classId: 'c2-1', className: '防护门/密闭门', type: 'rule', content: '平战转换时：1) 先关密闭门、后启动滤毒通风；2) 每次启闭后必须进行密封检测；3) 紧急转换阶段须在 3 分钟内完成所有防护门闭锁确认。违反规则将触发告警并记录至工单。', author: '设备运维处', updateDate: '2026-08-20', refs: ['k6', 'k8'] },
  { id: 'k4', title: 'GB 50038-2005 规范摘要', classId: 'c1-1', className: '人员掩蔽所', type: 'standard', content: '《人民防空地下室设计规范》：人员掩蔽工程每个防护单元掩蔽面积不小于 800㎡，每个出入口宽度不小于 1.5m，出入口数量不少于 2 个，通风量按每人 5m³/h 滤毒、10m³/h 清洁计算。', author: '设计研究院', updateDate: '2026-07-28', refs: ['k1', 'k2', 'k7'] },
  { id: 'k5', title: '6B 级防护等级含义', classId: 'c1', className: '防护工程', type: 'definition', content: '6B 级抗力等级指可抵御 1.0 MPa 超压冲击，属于最低等级防护，适用于普通住宅小区地下室标配。抗力等级从高到低为：1 > 2 > 2B > 3 > 4 > 4B > 5 > 6 > 6B。', author: '人防标准处', updateDate: '2026-08-10', refs: ['k1', 'k4'] },
  { id: 'k6', title: '滤毒通风切换规则', classId: 'c2-2', className: '滤毒通风设备', type: 'rule', content: '当检测到外部染毒浓度 > 阈值时：1) 30秒内关闭清洁通风进风口；2) 启动滤毒通风风机；3) 打开相应密闭阀门；4) 1 分钟内达到滤毒工况。任何一步超时告警。', author: '设备运维处', updateDate: '2026-08-22', refs: ['k3', 'k8'] },
  { id: 'k7', title: '静安苑 2024 应急演练案例', classId: 's1', className: '静安苑工程', type: 'case', content: '2024-09-18 静安苑组织小区 1200 人防空演练，历时 48 分钟完成转换与掩蔽，发现防护门 3 号门锁故障，整改后重新验收通过。经验：演练中应在 3 分钟内完成所有人员到达掩蔽位置。', author: '沙河街道办', updateDate: '2026-07-20', refs: ['k3', 'k4'] },
  { id: 'k8', title: '三阶段转换关键路径规则', classId: 'c3-2', className: '转换流程', type: 'rule', content: '关键路径任务必须按时限执行：早期 t1→t30 指挥就位→设备检测→物资启封；中期 t30→t45 密闭门关闭→通风切换→人员就位；紧急 t45→t48 最终密闭检查→战斗就位。关键路径任务累计延迟 > 3 分钟即判定失败。', author: '指挥中心', updateDate: '2026-08-25', refs: ['k3', 'k6'] },
  { id: 'k9', title: '应急物资最低配备标准', classId: 'c4-1', className: '应急物资', type: 'standard', content: '每千名掩蔽人员最低配备：饮用水 50L/人·周、压缩饼干 2kg/人·周、急救包 1 个/50 人、防毒面具 1 个/人、手电筒 1 个/人、应急毯 1 条/人。超过 2 周额外加配 50%。', author: '后勤保障处', updateDate: '2026-08-05', refs: ['k7'] },
  { id: 'k10', title: '防化班组责任定义', classId: 'r2', className: '防化班组', type: 'definition', content: '防化班组负责染毒侦检、滤毒启封调试、消杀处理。配置：正压式呼吸器 2 套、便携式毒气探测仪 1 套、洗消装备 1 套。值班人数不少于 3 人。', author: '应急总队', updateDate: '2026-08-18', refs: ['k6', 'k9'] },
];
