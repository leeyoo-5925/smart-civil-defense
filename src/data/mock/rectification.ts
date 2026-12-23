// ============================================================
// 整改闭环管理（P-11）Mock 数据
// 工程名复用台账 LEDGER_ROWS，保持跨页一致
// ============================================================
import { LEDGER_ROWS } from './ledger';

export type RectStatus = 'pending_dispatch' | 'processing' | 'urging' | 'pending_accept' | 'closed';

export const RECT_STATUS_LIST: { value: RectStatus; label: string }[] = [
  { value: 'pending_dispatch', label: '待派发' },
  { value: 'processing', label: '整改中' },
  { value: 'urging', label: '督办中' },
  { value: 'pending_accept', label: '待验收' },
  { value: 'closed', label: '已闭环' },
];

export const RECT_ORDER: RectStatus[] = [
  'pending_dispatch',
  'processing',
  'urging',
  'pending_accept',
  'closed',
];

export type RectSource = '巡检' | '预警' | '评估';

export interface RectStep {
  op: string;       // 操作类型
  who: string;      // 操作人
  time: string;     // 时间
  note?: string;    // 意见
}

export interface RectOrder {
  id: string;
  code: string;
  source: RectSource;
  summary: string;   // 问题摘要
  project: string;   // 工程名称
  owner: string;     // 整改负责人
  auditor: string;   // 验收人
  deadline: string;  // 期限
  status: RectStatus;
  overDue: boolean;  // 超期标记
  createdAt: string;
  photo: string;     // 问题照片（缩略描述）
  advice: string;    // 整改建议
  flow: RectStep[];  // 流转记录
}

const R = (p: (typeof LEDGER_ROWS)[number]) => p.name;

export const RECT_ORDERS: RectOrder[] = [
  {
    id: 'r1', code: 'RFG-2026-015', source: '预警', summary: '滤毒通风机故障，需检修更换',
    project: R(LEDGER_ROWS[8]), owner: '李强', auditor: '张明', deadline: '2026-09-05', status: 'processing', overDue: false, createdAt: '2026-09-01 09:20',
    photo: '滤毒通风机区 · 故障部位特写',
    advice: '更换滤毒通风机并复核进排风压差，检修完成后开展 48h 试运行，记录振动与噪声数据。',
    flow: [
      { op: '生成整改单', who: '系统', time: '2026-09-01 09:20', note: '由预警 AL-202408-003 自动生成' },
      { op: '派发整改', who: '张明', time: '2026-09-01 10:05', note: '派发至责任人李强' },
      { op: '开始整改', who: '李强', time: '2026-09-01 14:30' },
    ],
  },
  {
    id: 'r2', code: 'RFG-2026-014', source: '巡检', summary: '闸机联动报警，门禁控制器需更换',
    project: R(LEDGER_ROWS[40]), owner: '王磊', auditor: '李强', deadline: '2026-09-03', status: 'urging', overDue: true, createdAt: '2026-08-29 17:00',
    photo: '闸机通道 · 控制箱接线状态',
    advice: '更换门禁控制器并校准联动通信模块信号，现场多卡开锁验证，确保断电常开逻辑生效。',
    flow: [
      { op: '生成整改单', who: '系统', time: '2026-08-29 17:00', note: '由巡检异常自动提交' },
      { op: '派发整改', who: '刘伟', time: '2026-08-30 09:00' },
      { op: '开始整改', who: '王磊', time: '2026-08-30 11:20' },
      { op: '督办', who: '刘伟', time: '2026-09-02 15:40', note: '临近期限，出具督办通知' },
    ],
  },
  {
    id: 'r3', code: 'RFG-2026-013', source: '评估', summary: '管道渗漏水痕迹，需复检并封堵',
    project: R(LEDGER_ROWS[34]), owner: '赵涛', auditor: '王芳', deadline: '2026-09-02', status: 'pending_accept', overDue: false, createdAt: '2026-08-27 10:12',
    photo: '管线井A3 · 渗漏水处',
    advice: '对渗漏水点开仓复检，确认管路密封后封堵，做 24h 保压观察并留存影像记录。',
    flow: [
      { op: '生成整改单', who: '系统', time: '2026-08-27 10:12', note: '由专项评估触发' },
      { op: '派发整改', who: '张明', time: '2026-08-27 14:30' },
      { op: '开始整改', who: '赵涛', time: '2026-08-28 09:15' },
      { op: '提交整改', who: '赵涛', time: '2026-09-01 16:20', note: '封堵完成，申请验收' },
    ],
  },
  {
    id: 'r4', code: 'RFG-2026-012', source: '巡检', summary: '水泵房报警待核，液位计偏移',
    project: R(LEDGER_ROWS[15]), owner: '孙伟', auditor: '李强', deadline: '2026-08-30', status: 'closed', overDue: false, createdAt: '2026-08-24 09:00',
    photo: '水泵房 · 液位计调节',
    advice: '校核液位计零点并紧固密封，复核泵组联动启动逻辑，补充水位越限保护测试。',
    flow: [
      { op: '生成整改单', who: '系统', time: '2026-08-24 09:00' },
      { op: '派发整改', who: '刘伟', time: '2026-08-24 11:00' },
      { op: '开始整改', who: '孙伟', time: '2026-08-24 15:00' },
      { op: '提交整改', who: '孙伟', time: '2026-08-28 10:30' },
      { op: '验收通过', who: '李强', time: '2026-08-29 14:00', note: '液位恢复正常，闭环' },
    ],
  },
  {
    id: 'r5', code: 'RFG-2026-011', source: '预警', summary: '供电不稳定，备用电源需自查',
    project: R(LEDGER_ROWS[11]), owner: '陈静', auditor: '张明', deadline: '2026-09-01', status: 'closed', overDue: true, createdAt: '2026-08-26 13:00',
    photo: '配电室 · 电源切换单元',
    advice: '切换备用电源带载测试，确认双回路自动投切时序正常，出具切换记录与负载曲线。',
    flow: [
      { op: '生成整改单', who: '系统', time: '2026-08-26 13:00' },
      { op: '派发整改', who: '张明', time: '2026-08-26 15:30' },
      { op: '开始整改', who: '陈静', time: '2026-08-27 09:00' },
      { op: '督办', who: '张明', time: '2026-08-31 10:00', note: '超期预警' },
      { op: '提交整改', who: '陈静', time: '2026-09-01 09:30' },
      { op: '验收通过', who: '张明', time: '2026-09-02 09:00' },
    ],
  },
  {
    id: 'r6', code: 'RFG-2026-010', source: '评估', summary: '通风机异响，轴承需润滑调校',
    project: R(LEDGER_ROWS[22]), owner: '吴敏', auditor: '王芳', deadline: '2026-08-28', status: 'closed', overDue: false, createdAt: '2026-08-22 16:00',
    photo: '通风机房 · 轴承部位',
    advice: '清洗轴承并加注润滑脂，调整皮带张紧与对中，复测振动与噪声值直至达标。',
    flow: [
      { op: '生成整改单', who: '系统', time: '2026-08-22 16:00' },
      { op: '派发整改', who: '刘伟', time: '2026-08-23 09:20' },
      { op: '开始整改', who: '吴敏', time: '2026-08-23 13:00' },
      { op: '提交整改', who: '吴敏', time: '2026-08-26 15:00' },
      { op: '验收通过', who: '王芳', time: '2026-08-27 11:00' },
    ],
  },
];

export const RECT_SOURCES: RectSource[] = ['巡检', '预警', '评估'];

export const RECT_STATUS_BADGE: Record<RectStatus, string> = {
  pending_dispatch: 'monitor-badge error',
  processing: 'monitor-badge info',
  urging: 'monitor-badge warning',
  pending_accept: 'monitor-badge warning',
  closed: 'monitor-badge success',
};