// ============================================================
// 预警处置工单页 Mock 数据
// ============================================================

export type AlertLevel = 'red' | 'orange' | 'blue';
export type WorkStatus = 'pending_dispatch' | 'pending_sign' | 'processing' | 'pending_accept' | 'closed';

export interface AlertRow {
  id: string;
  code: string;
  level: AlertLevel;
  type: string;
  zone: string;
  time: string;
  status: WorkStatus;
  confidence: number;
  deviceId?: string;
  /** 触发指标（P-07 主表列） */
  metric?: string;
  /** 推送状态：站内 / 短信 / 待推送（P-07） */
  push?: 'site' | 'sms' | 'pending';
}

export const PUSH_LABEL: Record<NonNullable<AlertRow['push']>, string> = {
  site: '站内',
  sms: '站内+短信',
  pending: '待推送',
};

export const LEVEL_LABEL: Record<AlertLevel, string> = {
  red: '红色',
  orange: '橙色',
  blue: '蓝色',
};

export const LEVEL_COLOR: Record<AlertLevel, string> = {
  red: 'var(--zhfr-state-error)',
  orange: 'var(--zhfr-state-warning)',
  blue: 'var(--zhfr-primary)',
};

export const STATUS_LABEL: Record<WorkStatus, string> = {
  pending_dispatch: '待派发',
  pending_sign: '待签收',
  processing: '处置中',
  pending_accept: '待验收',
  closed: '已闭环',
};

export const STATUS_BADGE: Record<WorkStatus, string> = {
  pending_dispatch: 'monitor-badge error',
  pending_sign: 'monitor-badge warning',
  processing: 'monitor-badge info',
  pending_accept: 'monitor-badge warning',
  closed: 'monitor-badge success',
};

/** 今日日期（演示用，作为「今日新增」口径） */
export const TODAY = '2024-05-28';

export const INITIAL_ALERTS: AlertRow[] = [
  { id: '1', code: 'AL-20240528-003', level: 'red', type: '消防烟感异常', zone: '城西人防工事', time: '2024-05-28 17:03', status: 'pending_sign', confidence: 99, deviceId: 'YF-2024-0317', metric: '烟感浓度 87%', push: 'sms' },
  { id: '2', code: 'AL-20240528-002', level: 'orange', type: '出入口门磁触发', zone: '市民广场避难所', time: '2024-05-28 16:12', status: 'processing', confidence: 97, metric: '门磁状态 开启', push: 'site' },
  { id: '3', code: 'AL-20240528-001', level: 'blue', type: '地下车库通风异常', zone: '奥体中心民防点', time: '2024-05-28 14:27', status: 'closed', confidence: 92, metric: 'CO₂ 420ppm', push: 'site' },
  { id: '4', code: 'AL-20240527-015', level: 'red', type: '水位超限报警', zone: '地下通道A段', time: '2024-05-27 09:15', status: 'closed', confidence: 96, metric: '液位 82%', push: 'sms' },
  { id: '5', code: 'AL-20240526-008', level: 'orange', type: '风机运行异常', zone: '城东掩蔽部', time: '2024-05-26 22:40', status: 'closed', confidence: 94, metric: '电流 23.5A', push: 'site' },
  { id: '6', code: 'AL-20240525-003', level: 'blue', type: '温湿度偏离', zone: '物资储备库', time: '2024-05-25 14:10', status: 'closed', confidence: 89, metric: '湿度 76%', push: 'pending' },
];

export const LEVEL_COUNTS: Record<AlertLevel, number> = { red: 2, orange: 2, blue: 2 };

/** 处置状态机流转（操作 → 目标状态） */
export const STATUS_FLOW: { label: string; from: WorkStatus[]; next: WorkStatus }[] = [
  { label: '派发签收', from: ['pending_dispatch', 'pending_sign'], next: 'processing' },
  { label: '处置反馈', from: ['processing'], next: 'pending_accept' },
  { label: '验收闭环', from: ['pending_accept', 'pending_sign', 'processing'], next: 'closed' },
];

/** 处置动作 → 时间轴文案 */
export const ACTION_LOG: Record<string, string> = {
  派发签收: '工单已签收，进入处置流程',
  处置反馈: '现场已完成处置，提交验收',
  验收闭环: '验收通过，工单闭环归档',
  升级告警: '告警已升级为红色级别',
  标记误报: '判定为误报，工单关闭',
};

export const RECENT_ALERTS: { level: AlertLevel; time: string; title: string; location: string }[] = [
  { level: 'red', time: '17:03', title: '消防烟感异常', location: '城西人防工事 · B1区烟感#7' },
  { level: 'orange', time: '16:12', title: '出入口门磁触发', location: '市民广场避难所 · 南门' },
  { level: 'blue', time: '14:27', title: '地下车库通风异常', location: '奥体中心民防点 · B2层' },
];

/** 新预警模拟池（实时插入用） */
export const NEW_ALERT_POOL: { level: AlertLevel; type: string; zone: string; metric: string }[] = [
  { level: 'red', type: '消防烟感异常', zone: '城西人防工事', metric: '烟感浓度 91%' },
  { level: 'orange', type: '供水压力骤降', zone: '市民广场避难所', metric: '水压 0.18MPa' },
  { level: 'blue', type: '照度异常', zone: '地下通道A段', metric: '照度 45lx' },
  { level: 'orange', type: '门禁控制器离线', zone: '奥体中心民防点', metric: '心跳超时 210s' },
];

export const ZONES = ['全部区域', '奥体中心民防点', '市民广场避难所', '城西人防工事', '城东掩蔽部', '物资储备库', '地下通道A段'];
export const STATUS_OPTIONS: { key: WorkStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部状态' },
  { key: 'pending_dispatch', label: '待派发' },
  { key: 'pending_sign', label: '待签收' },
  { key: 'processing', label: '处置中' },
  { key: 'pending_accept', label: '待验收' },
  { key: 'closed', label: '已闭环' },
];

export interface TimelineItem {
  time: string;
  title: string;
  desc: string;
  state: 'completed' | 'current' | 'pending';
}

export const TIMELINE: TimelineItem[] = [
  { state: 'completed', time: '2024-05-28 17:03:12', title: '系统生成告警', desc: 'AI 置信度 99%，自动锁定设备 YF-2024-0317' },
  { state: 'completed', time: '2024-05-28 17:03:45', title: '自动派发工单', desc: '派发至城西人防工事值班班组' },
  { state: 'current', time: '2024-05-28 17:04:00', title: '等待签收', desc: '值班员李强尚未签收' },
  { state: 'pending', time: '预计 17:15', title: '现场核实', desc: '—' },
  { state: 'pending', time: '待完成', title: '处置反馈', desc: '—' },
];

export interface StaffMember {
  name: string;
  role: string;
  status: 'active' | 'standby' | 'offline';
}

export const STAFF: StaffMember[] = [
  { name: '李强', role: '值班员', status: 'active' },
  { name: '王磊', role: '技术专员', status: 'standby' },
  { name: '赵涛', role: '班组长', status: 'active' },
];

export const STEP_FLOW: { label: string; state: 'done' | 'current' | 'todo' }[] = [
  { label: '1 待派发', state: 'done' },
  { label: '2 待签收', state: 'current' },
  { label: '3 处置中', state: 'todo' },
  { label: '4 待验收', state: 'todo' },
  { label: '5 已闭环', state: 'todo' },
];

export const ALERT_CURVE = {
  points: [
    { x: 20, y: 130 }, { x: 120, y: 120 }, { x: 220, y: 110 },
    { x: 320, y: 95 }, { x: 420, y: 82 }, { x: 520, y: 60 },
  ],
  thresholdY: 80,
  triggerIndex: 4,
};

export const DEVICE_INFO = {
  id: 'YF-2024-0317',
  status: '在线',
  location: '城西人防工事B1区烟感#7',
  lastMaintain: '2024-04-15',
};
