// ============================================================
// 工程孪生体 · 子页面数据
//  档案资料 / 监测情况 / 预警记录 / 转换预案 / 履历时间轴
//  与 DigitalTwin 主场景数据(twin.ts)配合使用
// ============================================================

/* ---------------- 档案资料 ---------------- */

export type ArchiveCategory = '规划审批' | '设计施工' | '竣工验收' | '运维维保' | '权属资料';

export interface ArchiveDoc {
  id: string;
  name: string;
  category: ArchiveCategory;
  code: string;
  size: string;
  date: string;
  owner: string;
  status: '归档' | '在用' | '待补';
}

export const ARCHIVE_CATS: Array<'全部' | ArchiveCategory> = [
  '全部',
  '规划审批',
  '设计施工',
  '竣工验收',
  '运维维保',
  '权属资料',
];

export const ARCHIVE_DOCS: ArchiveDoc[] = [
  // 规划审批
  { id: 'A-001', name: '人防工程选址意见书', category: '规划审批', code: 'GH-2020-0112', size: '1.2 MB', date: '2020-03-12', owner: '成都市人防办', status: '在用' },
  { id: 'A-002', name: '建设用地规划许可证', category: '规划审批', code: 'GH-2020-0237', size: '2.8 MB', date: '2020-05-08', owner: '市自然资源局', status: '在用' },
  { id: 'A-003', name: '人防工程修建计划批复', category: '规划审批', code: 'GH-2020-0319', size: '0.9 MB', date: '2020-06-20', owner: '市发改委', status: '在用' },
  // 设计施工
  { id: 'B-001', name: '初步设计说明书', category: '设计施工', code: 'SJ-2020-0542', size: '8.6 MB', date: '2020-09-15', owner: '中国建科设计院', status: '归档' },
  { id: 'B-002', name: '施工图设计蓝图(全套)', category: '设计施工', code: 'SJ-2021-0018', size: '156 MB', date: '2021-01-22', owner: '中国建科设计院', status: '在用' },
  { id: 'B-003', name: '防护密闭门深化图', category: '设计施工', code: 'SJ-2021-0076', size: '24.3 MB', date: '2021-03-10', owner: '天和防护设备厂', status: '在用' },
  { id: 'B-004', name: '施工组织设计审批表', category: '设计施工', code: 'SG-2021-0120', size: '3.1 MB', date: '2021-04-02', owner: '中建三局', status: '归档' },
  // 竣工验收
  { id: 'C-001', name: '竣工验收备案表', category: '竣工验收', code: 'YS-2022-0065', size: '4.6 MB', date: '2022-06-15', owner: '市住建局', status: '在用' },
  { id: 'C-002', name: '工程结算审核报告', category: '竣工验收', code: 'JS-2022-0088', size: '6.2 MB', date: '2022-07-02', owner: '市审计中心', status: '归档' },
  { id: 'C-003', name: '竣工验收会议纪要', category: '竣工验收', code: 'HY-2022-0071', size: '1.1 MB', date: '2022-06-12', owner: '建设单位', status: '归档' },
  // 运维维保
  { id: 'D-001', name: '人防工程使用维护手册', category: '运维维保', code: 'WH-2022-0102', size: '18.7 MB', date: '2022-08-01', owner: '万科物业', status: '在用' },
  { id: 'D-002', name: '2026年年度维保计划', category: '运维维保', code: 'WH-2026-0001', size: '0.8 MB', date: '2026-01-05', owner: '物联维保公司', status: '在用' },
  { id: 'D-003', name: '防护设备检测报告(2026Q2)', category: '运维维保', code: 'JC-2026-0230', size: '5.3 MB', date: '2026-07-10', owner: '省人防检测站', status: '待补' },
  // 权属资料
  { id: 'E-001', name: '不动产登记证(地下空间)', category: '权属资料', code: 'QS-2022-0451', size: '1.4 MB', date: '2022-09-20', owner: '市不动产登记中心', status: '在用' },
  { id: 'E-002', name: '人防工程产权移交协议', category: '权属资料', code: 'QS-2022-0460', size: '2.2 MB', date: '2022-10-11', owner: '区国动办', status: '在用' },
];

/* ---------------- 监测情况 ---------------- */

export interface SensorGroup {
  label: string;
  total: number;
  online: number;
  alarms: number;
  color: string;
}

export const SENSOR_GROUPS: SensorGroup[] = [
  { label: '传感器总数', total: 436, online: 421, alarms: 1, color: 'var(--zhfr-primary)' },
  { label: '环境监测',    total: 128, online: 126, alarms: 0, color: 'var(--zhfr-state-success)' },
  { label: '设备状态',    total: 198, online: 187, alarms: 3, color: 'var(--zhfr-state-warning)' },
  { label: '安防监测',    total: 110, online: 108, alarms: 2, color: 'var(--zhfr-state-info)' },
];

export interface TrendPoint { t: string; v: number }

export interface MonitorMetric {
  id: string;
  name: string;
  unit: string;
  cur: string;
  color: string;
  range: string;
  data: TrendPoint[];
}

/** 24 小时监测趋势 */
const METRIC_DATA: Record<string, number[]> = {
  temp: [24.1, 24.2, 24.3, 24.2, 24.4, 24.6, 24.5, 24.3, 24.1, 23.9, 23.8, 23.7, 23.9, 24.2, 24.5, 24.7, 24.6, 24.4, 24.2, 24.0, 23.8, 23.9, 24.1, 24.3],
  humi: [58, 59, 59, 60, 61, 62, 62, 61, 60, 59, 58, 57, 56, 57, 58, 59, 60, 61, 61, 60, 59, 58, 57, 58],
  co2:  [420, 435, 445, 452, 468, 480, 495, 502, 510, 498, 486, 472, 460, 452, 465, 480, 492, 505, 498, 490, 478, 466, 455, 448],
  air:  [3.2, 3.1, 3.3, 3.2, 3.4, 3.3, 3.2, 3.1, 3.0, 3.1, 3.2, 3.3, 3.4, 3.3, 3.2, 3.1, 3.0, 3.2, 3.3, 3.4, 3.3, 3.2, 3.1, 3.0],
};

const METRIC_TIME = ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];

const toTrend = (arr: number[]): TrendPoint[] => arr.map((v, i) => ({ t: METRIC_TIME[i], v }));

export const MONITOR_METRICS: MonitorMetric[] = [
  { id: 'temp', name: '环境温度', unit: '°C', cur: '24.3°C',  color: '#00d4ff', range: '20 ~ 28', data: toTrend(METRIC_DATA.temp) },
  { id: 'humi', name: '相对湿度', unit: '%',   cur: '58%',     color: '#10b981', range: '40 ~ 70', data: toTrend(METRIC_DATA.humi) },
  { id: 'co2',  name: '二氧化碳', unit: 'ppm', cur: '448ppm',  color: '#f59e0b', range: '350 ~ 800', data: toTrend(METRIC_DATA.co2) },
  { id: 'air',  name: '送风风速', unit: 'm/s', cur: '3.0 m/s', color: '#a78bfa', range: '1.5 ~ 5.0', data: toTrend(METRIC_DATA.air) },
];

export type PointStatus = 'success' | 'warning' | 'error' | 'info';

export interface MonitorPoint {
  id: string;
  name: string;
  type: string;
  zone: string;
  value: string;
  unit: string;
  status: PointStatus;
}

export const MONITOR_POINTS: MonitorPoint[] = [
  { id: 'P-0101', name: '第一防护单元·闷热区', type: '温湿度', zone: '第一防护单元', value: '24.3', unit: '°C', status: 'success' },
  { id: 'P-0102', name: '滤毒室',                type: 'CO₂',   zone: '滤毒系统',    value: '448',  unit: 'ppm', status: 'success' },
  { id: 'P-0103', name: '风道总回风',            type: '风速',   zone: '通风系统',    value: '3.0',  unit: 'm/s', status: 'success' },
  { id: 'P-0104', name: '污水提升间',            type: '液位',   zone: '给排水系统',  value: '78',   unit: '%',   status: 'warning' },
  { id: 'P-0105', name: '发电机房',              type: '温度',   zone: '电气系统',    value: '31.5', unit: '°C', status: 'error' },
  { id: 'P-0106', name: '人防门状态',            type: '开关量', zone: '防护区段',    value: '关闭', unit: '',     status: 'success' },
  { id: 'P-0107', name: '喇叭集控箱',            type: '通信',   zone: '通信系统',    value: '在线', unit: '',     status: 'info' },
  { id: 'P-0108', name: '防火喷淋管网',          type: '压力',   zone: '消防系统',    value: '0.8',  unit: 'MPa', status: 'success' },
];

/* ---------------- 预警记录 ---------------- */

export type AlertLevel = '红' | '橙' | '黄' | '蓝';

export interface AlertRecord {
  id: string;
  time: string;
  level: AlertLevel;
  device: string;
  zone: string;
  content: string;
  handle: '未处理' | '处理中' | '已处理';
}

export const ALERT_LEVELS: { label: AlertLevel; color: string }[] = [
  { label: '红', color: '#ef4444' },
  { label: '橙', color: '#f59e0b' },
  { label: '黄', color: '#eab308' },
  { label: '蓝', color: '#00d4ff' },
];

export const ALERT_RECORDS: AlertRecord[] = [
  { id: 'AL-20260828-001', time: '2026-08-28 09:41', level: '红', device: '滤毒通风机 FAN-012', zone: '滤毒系统', content: '设备转速异常，滤毒工况风量不足', handle: '未处理' },
  { id: 'AL-20260828-002', time: '2026-08-28 07:15', level: '橙', device: '发电机房温度监测', zone: '电气系统', content: '机房温度超过 31°C 告警阈值', handle: '处理中' },
  { id: 'AL-20260828-003', time: '2026-08-27 22:30', level: '黄', device: '污水提升间液位', zone: '给排水系统', content: '集水坑液位偏高，需关注提升泵', handle: '处理中' },
  { id: 'AL-20260828-004', time: '2026-08-27 18:05', level: '蓝', device: '电动闸阀 VAL-108', zone: '给排水系统', content: '主管道阀门无开度反馈信号', handle: '已处理' },
  { id: 'AL-20260827-005', time: '2026-08-27 14:20', level: '橙', device: '风道总回风速监测', zone: '通风系统', content: '瞬时风速低于下限报警', handle: '已处理' },
  { id: 'AL-20260826-006', time: '2026-08-26 11:48', level: '黄', device: '感烟探测器 SMO-009', zone: '消防系统', content: 'B 区探测器瞬时烟雾浓度波动', handle: '已处理' },
  { id: 'AL-20260825-007', time: '2026-08-25 16:32', level: '红', device: '防护密闭门 SEC-002', zone: '防护区段', content: '第二防护单元密闭门行程未到位', handle: '已处理' },
  { id: 'AL-20260824-008', time: '2026-08-24 10:10', level: '蓝', device: '喇叭集控箱', zone: '通信系统', content: '通信链路重连成功，恢复正常', handle: '已处理' },
];

/* ---------------- 转换预案 ---------------- */

export interface ConvertStep {
  no: string;
  name: string;
  owner: string;
  duration: string;
  desc: string;
  status: '未启动' | '进行中' | '已完成';
}

export const CONVERT_STEPS: ConvertStep[] = [
  { no: '01', name: '接收疏散指令', owner: '指挥中心', duration: '实时', desc: '接指挥部应急疏散指令，确认转换响应等级', status: '已完成' },
  { no: '02', name: '启动平战转换', owner: '值班员',   duration: '5 min', desc: '发布转换指令，各岗位进入战备状态', status: '进行中' },
  { no: '03', name: '封闭防护区段', owner: '防护岗',   duration: '10 min', desc: '关闭并闭锁防护密闭门、防爆波活门', status: '未启动' },
  { no: '04', name: '滤毒通风启动', owner: '机电岗',   duration: '8 min', desc: '切换进风口为滤毒工况，风机投运', status: '未启动' },
  { no: '05', name: '电力保障切换', owner: '机电岗',   duration: '5 min', desc: '市电切换至应急/独立电源，检查备用发电', status: '未启动' },
  { no: '06', name: '组织人员掩蔽', owner: '疏导员',   duration: '15 min', desc: '按掩蔽计划组织人员有序进入各防护单元', status: '未启动' },
  { no: '07', name: '战时物资保障', owner: '物资岗',   duration: '10 min', desc: '发放应急物资，登记掩蔽人员信息', status: '未启动' },
  { no: '08', name: '转入战时值守', owner: '全岗位',   duration: '即时', desc: '各岗位进入定时报告制度，保持通联', status: '未启动' },
];

export const CONVERT_INFO = [
  { label: '预案编号', value: 'RF-YA-2024-018' },
  { label: '响应等级', value: 'Ⅰ级(红色)' },
  { label: '转换时限', value: '60 min' },
  { label: '掩蔽容量', value: '5,000 人' },
  { label: '编制单位', value: '沙河街道人防站' },
  { label: '最近演练', value: '2026-06-18' },
];

/* ---------------- 整改情况 ---------------- */

/** 整改建议来源类型 */
export type RectSource = '预警' | '巡检' | '评估' | '演练';

/** 整改优先级/风险等级 */
export type RectPriority = '高' | '中' | '低';

/** 整改执行状态 */
export type RectStatus = '未整改' | '整改中' | '待复查' | '已闭环';

export interface RectAdvice {
  id: string;
  date: string;
  source: RectSource;
  title: string;
  content: string;
  owner: string;
  deadline: string;
  priority: RectPriority;
  status: RectStatus;
}

export interface RectExec {
  id: string;
  adviceId: string;
  title: string;
  owner: string;
  percent: number;
  action: string;
  updatedAt: string;
  status: RectStatus;
}

export const RECT_SOURCES: { label: RectSource; color: string }[] = [
  { label: '预警', color: '#ef4444' },
  { label: '巡检', color: '#f59e0b' },
  { label: '评估', color: '#10b981' },
  { label: '演练', color: '#a78bfa' },
];

/** 整改整体概况 */
export const RECT_SUMMARY = [
  { label: '整改建议', value: 18, color: 'var(--zhfr-primary)' },
  { label: '整改中',   value: 5,  color: 'var(--zhfr-state-warning)' },
  { label: '待复查',   value: 3,  color: 'var(--zhfr-state-info)' },
  { label: '已闭环',   value: 10, color: 'var(--zhfr-state-success)' },
];

export const RECT_ADVICES: RectAdvice[] = [
  { id: 'Z-001', date: '2026-08-28', source: '预警', title: '滤毒风机转速异常整改', content: '滤毒通风机 FAN-012 转速异常，滤毒工况风量不足，需检查变频器参数并更换故障轴承。', owner: '物联维保公司', deadline: '2026-09-05', priority: '高', status: '整改中' },
  { id: 'Z-002', date: '2026-08-28', source: '巡检', title: '发电机房温度偏高', content: '发电机房温度持续超过 31°C 告警阈值，需加强机房通风散热并排查散热风扇工况。', owner: '机电岗', deadline: '2026-09-03', priority: '中', status: '整改中' },
  { id: 'Z-003', date: '2026-08-27', source: '评估', title: '电动闸阀无开度反馈', content: '主管道电动闸阀 VAL-108 无开度反馈信号，疑为编码器故障，建议更换并重新标定。', owner: '物联维保公司', deadline: '2026-09-08', priority: '高', status: '待复查' },
  { id: 'Z-004', date: '2026-08-26', source: '演练', title: '平战转换未达时限', content: '2026-06 演练中平战转换用时 52 分钟，超预案 60 分钟时限，需优化人员疏散与物资投放流程。', owner: '沙河街道人防站', deadline: '2026-09-30', priority: '中', status: '未整改' },
  { id: 'Z-005', date: '2026-08-25', source: '预警', title: '防护密闭门行程不到位', content: '第二防护单元密闭门 SEC-002 行程未到位，已消除，需复查密封门限位开关灵敏度。', owner: '天和防护设备厂', deadline: '2026-08-30', priority: '高', status: '已闭环' },
  { id: 'Z-006', date: '2026-08-24', source: '评估', title: '消防喷淋管网压力不足', content: '喷淋管网末端压力偏低，建议检查稳压泵与管网渗漏点。', owner: '消防维保队', deadline: '2026-09-10', priority: '中', status: '未整改' },
  { id: 'Z-007', date: '2026-08-20', source: '巡检', title: '污水提升间液位偏高', content: '集水坑液位偏高，提升泵运行频次高，需检查浮球开关与管路淤积。', owner: '机电岗', deadline: '2026-08-28', priority: '低', status: '已闭环' },
  { id: 'Z-008', date: '2026-08-18', source: '评估', title: '档案资料待补', content: '防护设备检测报告（2026Q2）缺失，需联系省人防检测站补齐归档。', owner: '档案管理员', deadline: '2026-09-15', priority: '低', status: '待复查' },
  { id: 'Z-009', date: '2026-08-15', source: '演练', title: '新入职人员掩蔽引导不熟', content: '演练中发现新入职疏导员对掩蔽路线不熟悉，需开展专项培训。', owner: '沙河街道人防站', deadline: '2026-09-20', priority: '低', status: '未整改' },
  { id: 'Z-010', date: '2026-08-10', source: '巡检', title: '感烟探测器灵敏度校核', content: 'B 区探测器 SMO-009 烟雾浓度瞬时波动，已安排灵敏度校核。', owner: '消防维保队', deadline: '2026-08-22', priority: '中', status: '已闭环' },
];

export const RECT_EXECS: RectExec[] = [
  { id: 'X-001', adviceId: 'Z-001', title: '滤毒风机轴承更换', owner: '物联维保公司', percent: 65, action: '变频器参数已核对，故障轴承备件已到货，正在更换中。', updatedAt: '2026-08-29 10:20', status: '整改中' },
  { id: 'X-002', adviceId: 'Z-002', title: '机房通风散热改造', owner: '机电岗', percent: 40, action: '已清洗散热风道，加装辅助轴流风机，待台风道运行验证。', updatedAt: '2026-08-28 16:05', status: '整改中' },
  { id: 'X-003', adviceId: 'Z-003', title: '电动闸阀编码器更换', owner: '物联维保公司', percent: 90, action: '编码器已更换并重新标定，正在做开度-行程一致性验证。', updatedAt: '2026-08-29 09:00', status: '待复查' },
  { id: 'X-004', adviceId: 'Z-005', title: '密闭门限位开关复查', owner: '天和防护设备厂', percent: 100, action: '限位开关灵敏度正常，行程到位，已复核闭锁可靠。', updatedAt: '2026-08-27 17:30', status: '已闭环' },
  { id: 'X-005', adviceId: 'Z-007', title: '提升泵浮球开关更换', owner: '机电岗', percent: 100, action: '更换浮球开关并疏通管路，液位恢复至正常区间。', updatedAt: '2026-08-22 14:45', status: '已闭环' },
];

/* ---------------- 履历时间轴 ---------------- */

export interface TwinEvent {
  id: string;
  date: string;
  phase: string;
  title: string;
  desc: string;
  color: string;
}

export const TWIN_EVENTS: TwinEvent[] = [
  { id: 'EV-01', date: '2020-03', phase: '立项',     title: '项目立项批复', color: '#00d4ff', desc: '经市发改、人防部门批复立项，明确掩蔽容量 5,000 人' },
  { id: 'EV-02', date: '2020-06', phase: '规划',     title: '规划许可办理', color: '#00a8cc', desc: '取得建设用地规划许可及人防工程选址意见' },
  { id: 'EV-03', date: '2021-03', phase: '设计',     title: '施工图设计完成', color: '#f59e0b', desc: '全套施工图经审查合格，防护密闭门深化图定稿' },
  { id: 'EV-04', date: '2021-05', phase: '施工',     title: '主体结构开工', color: '#f59e0b', desc: '地下负二层人防主体结构施工启动' },
  { id: 'EV-05', date: '2021-12', phase: '施工',     title: '防护设备安装', color: '#10b981', desc: '防护密闭门、滤毒通风及给排水设备进场安装' },
  { id: 'EV-06', date: '2022-04', phase: '验收',     title: '人防工程验收', color: '#10b981', desc: '通过市级人防工程质量监督与专项验收' },
  { id: 'EV-07', date: '2022-06', phase: '投用',     title: '投入日常使用', color: '#10b981', desc: '竣工验收备案完成，移交物业纳入日常维护' },
  { id: 'EV-08', date: '2026-06', phase: '演练',     title: '平战转换演练', color: '#a78bfa', desc: '完成全要素平战快速转换实战演练，历时 52 分钟' },
];