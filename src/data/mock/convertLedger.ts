// ============================================================
// 转换项目台账 Mock 数据（P-19）
// ============================================================

/** 项目生命周期阶段 */
export type LedgerStage =
  | 'declared'     // 已申报
  | 'reviewing'    // 审批中
  | 'approved'     // 已批准
  | 'in_progress'  // 实施中
  | 'checking'     // 验收中
  | 'archived';    // 已归档

export const STAGE_LABELS: Record<LedgerStage, { label: string; color: string; step: number }> = {
  declared:    { label: '已申报',   color: '#64748b', step: 1 },
  reviewing:   { label: '审批中',   color: '#f59e0b', step: 2 },
  approved:    { label: '已批准',   color: '#00d4ff', step: 3 },
  in_progress: { label: '实施中',   color: '#8b5cf6', step: 4 },
  checking:    { label: '验收中',   color: '#ec4899', step: 5 },
  archived:    { label: '已归档',   color: '#10b981', step: 6 },
};

export const STAGE_LIST: LedgerStage[] = ['declared', 'reviewing', 'approved', 'in_progress', 'checking', 'archived'];

/** 台账项目 */
export interface LedgerProject {
  id: string;
  code: string;         // 项目编号
  name: string;         // 项目名
  project: string;      // 人防工程
  category: 'repair' | 'retrofit' | 'add' | 'daily';  // 维修/改造/新增/日常
  investment: string;   // 投资额
  stage: LedgerStage;
  progress: number;     // 0-100
  leader: string;       // 项目负责人
  declareDate: string;  // 申报日期
  deadline: string;     // 完成期限
  doneDate?: string;    // 实际完成日
  desc: string;
  approver?: string;    // 审批人
  approvalDate?: string;
  acceptScore?: number; // 验收得分 0-100
  notes?: string;       // 备注/审批意见
}

export const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  repair:   { label: '维修养护', color: '#64748b' },
  retrofit: { label: '改造升级', color: '#f59e0b' },
  add:      { label: '新增设施', color: '#10b981' },
  daily:    { label: '日常巡检', color: '#00d4ff' },
};

export const LEDGER_PROJECTS: LedgerProject[] = [
  {
    id: 'L1', code: 'ZH-2026-001', name: '静安苑 3 号防护门密封件更换',
    project: '静安苑小区人防工程', category: 'repair', investment: '￥18.5 万',
    stage: 'archived', progress: 100, leader: '张工',
    declareDate: '2026-03-15', deadline: '2026-05-15', doneDate: '2026-05-10',
    desc: '3 号主出入口防护门密封条老化漏水，整体更换 EPDM 密封条 + 启闭机构润滑调试。',
    approver: '王处', approvalDate: '2026-03-20', acceptScore: 96,
    notes: '密封测试达标，通过验收。',
  },
  {
    id: 'L2', code: 'ZH-2026-002', name: '沙河公园滤毒通风系统升级',
    project: '沙河公园地下掩体', category: 'retrofit', investment: '￥320 万',
    stage: 'in_progress', progress: 65, leader: '李工',
    declareDate: '2026-05-01', deadline: '2026-10-30',
    desc: '更换滤毒吸收塔、新增自动切换阀门组、配套电气与监控联动，升级符合 GB 50038-2005 最新要求。',
    approver: '周处', approvalDate: '2026-05-10',
  },
  {
    id: 'L3', code: 'ZH-2026-003', name: '区政府新增应急电源',
    project: '区政府地下车库人防工程', category: 'add', investment: '￥68 万',
    stage: 'checking', progress: 100, leader: '赵工',
    declareDate: '2026-06-10', deadline: '2026-09-10',
    desc: '新增 120kW 柴油发电机组 + 自动切换 ATS 柜 + 燃油储罐 500L，满足战时 48h 自持。',
    approver: '周处', approvalDate: '2026-06-15',
    notes: '等待验收专家组进场，验收中。',
  },
  {
    id: 'L4', code: 'ZH-2026-004', name: '锦江文体中心监控摄像头升级',
    project: '锦江文体中心地下', category: 'retrofit', investment: '￥42 万',
    stage: 'approved', progress: 5, leader: '陈工',
    declareDate: '2026-08-01', deadline: '2026-11-30',
    desc: '全部 42 路模拟摄像头更换为 4K 网络摄像机，新增出入口 AI 人脸识别。',
    approver: '王处', approvalDate: '2026-08-10',
  },
  {
    id: 'L5', code: 'ZH-2026-005', name: '沙河小学 Q3 日常巡检',
    project: '沙河小学地下人防', category: 'daily', investment: '￥1.2 万',
    stage: 'archived', progress: 100, leader: '孙主任',
    declareDate: '2026-07-01', deadline: '2026-07-15', doneDate: '2026-07-14',
    desc: 'Q3 季度巡检：防护门、通风、照明、排水共 24 项，发现 2 项小问题已当场修复。',
    approver: '孙主任', approvalDate: '2026-07-01', acceptScore: 98,
  },
  {
    id: 'L6', code: 'ZH-2026-006', name: '静安苑 B 栋新增应急广播',
    project: '静安苑 B 栋地下', category: 'add', investment: '￥9.8 万',
    stage: 'in_progress', progress: 40, leader: '王工',
    declareDate: '2026-07-10', deadline: '2026-09-30',
    desc: '新增 24 点位分区广播 + 紧急播音台 + 录音回查。',
    approver: '王处', approvalDate: '2026-07-18',
  },
  {
    id: 'L7', code: 'ZH-2026-007', name: '沙河街道办门禁系统维保',
    project: '沙河街道办地下', category: 'repair', investment: '￥3.6 万',
    stage: 'reviewing', progress: 0, leader: '吴工',
    declareDate: '2026-09-01', deadline: '2026-10-15',
    desc: '8 台门禁读卡器灵敏度下降，3 台需更换主板，同时更新门禁权限系统。',
    notes: '待预算审批（预计 2 日内）。',
  },
  {
    id: 'L8', code: 'ZH-2026-008', name: '锦华路人防工程防水处理',
    project: '锦华路人防工程', category: 'repair', investment: '￥55 万',
    stage: 'declared', progress: 0, leader: '李工',
    declareDate: '2026-09-02', deadline: '2026-12-31',
    desc: '墙体渗漏 6 处 + 地面沉降缝渗水 3 处，采用高压注浆 + 防渗涂层处理。',
  },
  {
    id: 'L9', code: 'ZH-2026-009', name: '静安苑 Q3 日常巡检',
    project: '静安苑小区人防工程', category: 'daily', investment: '￥1.5 万',
    stage: 'in_progress', progress: 50, leader: '张工',
    declareDate: '2026-09-01', deadline: '2026-09-15',
    desc: 'Q3 例行巡检 28 项，已完成 14 项，发现 2 号风机异响（并工单 ZG-2026-0382）。',
  },
  {
    id: 'L10', code: 'ZH-2026-010', name: '锦江文体中心照明 LED 改造',
    project: '锦江文体中心地下', category: 'retrofit', investment: '￥28 万',
    stage: 'archived', progress: 100, leader: '陈工',
    declareDate: '2026-04-10', deadline: '2026-06-20', doneDate: '2026-06-15',
    desc: '320 盏荧光灯替换为 150lm/W LED，月节电约 4500 kWh。',
    approver: '周处', approvalDate: '2026-04-15', acceptScore: 94,
  },
  {
    id: 'L11', code: 'ZH-2026-011', name: '区政府防空警报器检修',
    project: '区政府屋顶警报器', category: 'repair', investment: '￥2.4 万',
    stage: 'checking', progress: 100, leader: '王工',
    declareDate: '2026-08-20', deadline: '2026-09-10',
    desc: '2 台电声警报器电机轴承更换 + 自检试鸣，已完成。',
    approver: '王处', approvalDate: '2026-08-22',
    notes: '等待验收。',
  },
  {
    id: 'L12', code: 'ZH-2026-012', name: '沙河公园新增应急照明疏散指示',
    project: '沙河公园地下掩体', category: 'add', investment: '￥15 万',
    stage: 'reviewing', progress: 0, leader: '李工',
    declareDate: '2026-09-03', deadline: '2026-11-30',
    desc: '新增 68 套蓄光型 + 60 套持续照明型疏散指示。',
  },
];

/** 审批流程节点（用于详情） */
export interface ApprovalNode {
  stage: string;
  actor: string;
  role: string;
  time: string;
  opinion: string;
  passed: boolean;
}

/** 取某项目的审批流 */
export function getApprovalFlow(p: LedgerProject): ApprovalNode[] {
  const flow: ApprovalNode[] = [
    { stage: '项目申报', actor: p.leader, role: '项目负责人', time: p.declareDate + ' 09:00', opinion: '按年度计划申报，请审批。', passed: true },
  ];
  const stepNow = STAGE_LABELS[p.stage].step;
  if (stepNow >= 2) {
    flow.push({ stage: '科室审核', actor: '综合科', role: '经办', time: p.declareDate + ' 14:30', opinion: '材料齐备，初审通过。', passed: true });
  }
  if (stepNow >= 3 && p.approver && p.approvalDate) {
    flow.push({ stage: '领导审批', actor: p.approver, role: '分管领导', time: p.approvalDate + ' 10:00', opinion: '同意实施。', passed: true });
  }
  if (stepNow >= 4) {
    flow.push({ stage: '下达实施', actor: '指挥中心', role: '调度', time: p.approvalDate ? `${p.approvalDate} 14:00` : '待', opinion: '已下达，开始实施。', passed: true });
  }
  if (stepNow >= 5) {
    flow.push({ stage: '实施完成', actor: p.leader, role: '项目负责人', time: p.doneDate ?? p.deadline, opinion: '全部工程量完成，申请验收。', passed: true });
    flow.push({ stage: '验收中', actor: '专家组', role: '验收组', time: p.doneDate ? `${p.doneDate} 次日` : '进行中', opinion: p.acceptScore ? `评分 ${p.acceptScore} 分` : '验收进行中...', passed: !!p.acceptScore });
  }
  if (stepNow >= 6 && p.acceptScore !== undefined) {
    flow.push({ stage: '归档', actor: '档案室', role: '档案员', time: p.doneDate ?? '', opinion: `验收得分 ${p.acceptScore}，归档完成。`, passed: true });
  }
  return flow;
}

/** 验收维度 */
export const ACCEPT_DIMS = [
  { key: 'quality', label: '工程质量', weight: 35 },
  { key: 'safety', label: '安全规范', weight: 20 },
  { key: 'schedule', label: '按期完成', weight: 15 },
  { key: 'budget', label: '预算控制', weight: 15 },
  { key: 'doc', label: '资料完备', weight: 15 },
];

/** 取某项目验收维度得分（无验收返回空） */
export function getAcceptDims(p: LedgerProject): Record<string, number> | null {
  if (p.acceptScore === undefined) return null;
  const jitter = (p.id.charCodeAt(1) ?? 0) % 5;
  return {
    quality: Math.min(100, p.acceptScore + 2 - (jitter % 3)),
    safety: Math.min(100, p.acceptScore - 1 + (jitter % 2)),
    schedule: Math.min(100, p.acceptScore - 3 + jitter),
    budget: Math.min(100, p.acceptScore + 1),
    doc: Math.min(100, p.acceptScore - 2 + (jitter % 3)),
  };
}
