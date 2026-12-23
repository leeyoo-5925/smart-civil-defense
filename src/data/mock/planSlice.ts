// ============================================================
// 切片加工工作台 Mock 数据（P-14）
// ============================================================

/** 切片状态 */
export type SliceStatus = 'pending' | 'slicing' | 'qa_pending' | 'qa_pass' | 'qa_fail' | 'published';

/** 预案文档（待切片/已切片） */
export interface SlicePlan {
  id: string;
  name: string;
  source: string;       // 来源（导入文件名）
  status: SliceStatus;
  /** 切片进度（仅 slicing 状态） */
  progress?: number;
  /** 已提取切片数 */
  sliceCount?: number;
  /** 质检评分 */
  qaScore?: number;
  /** 质检问题数 */
  qaIssues?: number;
  updateTime: string;
}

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

export const ELEMENT_ICONS: Record<ElementType, string> = {
  trigger: 'zap',
  action: 'list-checks',
  role: 'users',
  resource: 'package',
  deadline: 'clock',
};

/** 单个切片项 */
export interface SliceItem {
  id: string;
  type: ElementType;
  content: string;       // 切片内容
  sourceChapter: string; // 来源章节
  confidence: number;    // 识别置信度
  qaStatus: 'pass' | 'warn' | 'fail';
  qaNote?: string;       // 质检问题说明
}

/** 预案文档列表 */
export const SLICE_PLANS: SlicePlan[] = [
  { id: 'sp1', name: '锦江区人民防空应急预案', source: '锦江区人民防空应急预案.docx', status: 'qa_pass', sliceCount: 18, qaScore: 94, qaIssues: 0, updateTime: '09:35' },
  { id: 'sp2', name: '沙河街道社区疏散预案', source: '沙河街道社区疏散预案.pdf', status: 'qa_pending', sliceCount: 12, qaScore: 82, qaIssues: 2, updateTime: '09:42' },
  { id: 'sp3', name: '人防工程平战转换方案', source: '人防工程平战转换方案.ofd', status: 'slicing', progress: 72, sliceCount: 8, updateTime: '09:48' },
  { id: 'sp4', name: '2026年度防空袭预案', source: '2026年度防空袭预案.docx', status: 'pending', updateTime: '09:50' },
  { id: 'sp5', name: '应急疏散演练方案', source: '应急疏散演练方案.pdf', status: 'pending', updateTime: '09:52' },
  { id: 'sp6', name: '人防工程抢修抢建预案', source: '人防工程抢修抢建预案.docx', status: 'published', sliceCount: 15, qaScore: 96, qaIssues: 0, updateTime: '08:30' },
  { id: 'sp7', name: '战时医疗救护预案', source: '战时医疗救护预案.pdf', status: 'qa_fail', sliceCount: 10, qaScore: 61, qaIssues: 4, updateTime: '08:15' },
];

/** 当前选中预案的切片结果（sp2 的五要素切片） */
export const SLICE_ITEMS: SliceItem[] = [
  // 触发条件
  { id: 's1', type: 'trigger', content: '防空警报发出后 30 分钟内启动疏散', sourceChapter: '三、疏散方案 3.1', confidence: 95, qaStatus: 'pass' },
  { id: 's2', type: 'trigger', content: '接上级指令转入战时体制时', sourceChapter: '一、总则 1.2', confidence: 92, qaStatus: 'pass' },
  // 处置步骤
  { id: 's3', type: 'action', content: '疏散引导组按预定路线组织居民撤离至指定人防工程', sourceChapter: '三、疏散方案 3.1', confidence: 93, qaStatus: 'pass' },
  { id: 's4', type: 'action', content: '抢险抢修组对受损工程设施进行紧急抢修恢复', sourceChapter: '二、组织指挥体系 2.2', confidence: 88, qaStatus: 'warn', qaNote: '步骤缺少具体时限描述' },
  { id: 's5', type: 'action', content: '医疗救护组在安置点设立临时医疗站', sourceChapter: '二、组织指挥体系 2.2', confidence: 90, qaStatus: 'pass' },
  // 责任岗位
  { id: 's6', type: 'role', content: '总指挥（区长）：全面指挥疏散行动', sourceChapter: '二、组织指挥体系 2.1', confidence: 96, qaStatus: 'pass' },
  { id: 's7', type: 'role', content: '疏散引导组组长：负责路线引导与人员清点', sourceChapter: '二、组织指挥体系 2.2', confidence: 91, qaStatus: 'pass' },
  { id: 's8', type: 'role', content: '医疗救护组组长：负责伤员救治与卫生防疫', sourceChapter: '二、组织指挥体系 2.2', confidence: 89, qaStatus: 'warn', qaNote: '职责描述过于简略' },
  // 资源需求
  { id: 's9', type: 'resource', content: '应急物资：饮用水 500L、干粮 300份、急救包 20套', sourceChapter: '四、保障措施', confidence: 87, qaStatus: 'pass' },
  { id: 's10', type: 'resource', content: '通信设备：对讲机 30 台、备用卫星电话 2 部', sourceChapter: '四、保障措施', confidence: 84, qaStatus: 'warn', qaNote: '数量需核实' },
  { id: 's11', type: 'resource', content: '交通运输：征用大巴车 5 辆（每辆 50 人）', sourceChapter: '四、保障措施', confidence: 92, qaStatus: 'pass' },
  // 时限要求
  { id: 's12', type: 'deadline', content: '警报发出后 30 分钟内完成疏散准备', sourceChapter: '三、疏散方案 3.1', confidence: 94, qaStatus: 'pass' },
  { id: 's13', type: 'deadline', content: '疏散完成后 2 小时内完成人员清点', sourceChapter: '三、疏散方案 3.2', confidence: 90, qaStatus: 'pass' },
  { id: 's14', type: 'deadline', content: '抢修队伍 15 分钟内到达指定位置', sourceChapter: '二、组织指挥体系 2.2', confidence: 78, qaStatus: 'fail', qaNote: '时限与实际路程不匹配，建议复核' },
];

/** 质检评分维度 */
export interface QaDimension {
  key: string;
  label: string;
  score: number;
  threshold: number;
  desc: string;
}

export const QA_DIMENSIONS: QaDimension[] = [
  { key: 'struct', label: '结构完整性', score: 92, threshold: 80, desc: '五要素覆盖率和缺失检查' },
  { key: 'semantic', label: '语义一致性', score: 85, threshold: 75, desc: '切片内容与原文语义对齐度' },
  { key: 'completeness', label: '内容完整度', score: 78, threshold: 70, desc: '关键信息是否完整抽取' },
  { key: 'accuracy', label: '数据准确性', score: 73, threshold: 70, desc: '数值/单位/时限的识别准确率' },
];
