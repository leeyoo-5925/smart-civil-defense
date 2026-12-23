// ============================================================
// 驾驶舱大屏 mock 数据（与设计稿数值对齐）
// ============================================================

export interface Kpi {
  label: string;
  value: number;
  unit?: string;
  color: string;
  icon: 'alert-triangle' | 'clipboard-list' | 'check-circle-2' | 'activity';
}

export const KPIS: Kpi[] = [
  { label: '今日新增预警', value: 12, color: '#ef4444', icon: 'alert-triangle' },
  { label: '待处置工单', value: 4, color: '#f59e0b', icon: 'clipboard-list' },
  { label: '已闭环事件', value: 8, color: '#10b981', icon: 'check-circle-2' },
  { label: '设备在线率', value: 94, unit: '%', color: '#00d4ff', icon: 'activity' },
];

export interface SliceItem {
  label: string;
  value: number; // 百分比
  color: string;
}

/** 工程类型分布 */
export const ENGINEERING_TYPES: SliceItem[] = [
  { label: '人员掩蔽', value: 42, color: '#00d4ff' },
  { label: '物资储备', value: 28, color: '#00a8cc' },
  { label: '医疗救护', value: 15, color: '#10b981' },
  { label: '其他工程', value: 15, color: '#f59e0b' },
];

/** 防护等级统计 */
export const PROTECTION_LEVELS: SliceItem[] = [
  { label: '一级', value: 30, color: '#00d4ff' },
  { label: '二级', value: 45, color: '#00a8cc' },
  { label: '三级', value: 25, color: '#10b981' },
];

/** 各区工程数量 */
export const DISTRICT_COUNTS: { label: string; value: number }[] = [
  { label: '锦江', value: 8 },
  { label: '青羊', value: 10 },
  { label: '金牛', value: 11 },
  { label: '武侯', value: 11 },
  { label: '成华', value: 9 },
];

export type AlertLevel = 'high' | 'warning' | 'normal' | 'info';

export interface AlertItem {
  id: number;
  level: AlertLevel;
  levelText: string;
  time: string;
  district: string;
  type: string;
  /** 关联地图点位索引，用于点击联动定位 */
  mapKey: string;
}

export const INITIAL_ALERTS: AlertItem[] = [
  { id: 1, level: 'high', levelText: '最高预警', time: '2026-08-20 14:28', district: '锦江区·沙河街道', type: '人防异常', mapKey: 'pj-009' },
  { id: 2, level: 'warning', levelText: '较重预警', time: '2026-08-20 14:21', district: '锦江区·沙河街道', type: '门禁异常', mapKey: 'pj-002' },
  { id: 3, level: 'normal', levelText: '', time: '2026-08-20 14:15', district: '锦江区·沙河街道', type: '通风故障', mapKey: 'pj-009' },
  { id: 4, level: 'normal', levelText: '', time: '2026-08-20 14:15', district: '锦江区·沙河街道', type: '电力波动', mapKey: 'pj-012' },
  { id: 5, level: 'warning', levelText: '较重预警', time: '2026-08-20 14:08', district: '锦江区·沙河街道', type: '闸机报警', mapKey: 'pj-020' },
];

/** 实时预警滚动新增池 */
export const ALERT_POOL: Omit<AlertItem, 'id' | 'time' | 'mapKey'>[] = [
  { level: 'normal', levelText: '', district: '锦江区·沙河街道', type: '门禁异常' },
  { level: 'normal', levelText: '', district: '锦江区·沙河街道', type: '水位报警' },
  { level: 'high', levelText: '最高预警', district: '锦江区·沙河街道', type: '通风故障' },
  { level: 'normal', levelText: '', district: '锦江区·沙河街道', type: '燃气泄漏预警' },
  { level: 'info', levelText: '一般提醒', district: '锦江区·沙河街道', type: '巡检超时' },
];

export const RANK_TOP5: { name: string; score: number }[] = [
  { name: '锦江区', score: 98 },
  { name: '青羊区', score: 96 },
  { name: '金牛区', score: 91 },
  { name: '武侯区', score: 89 },
  { name: '成华区', score: 87 },
];

export const TREND30 = {
  labels: ['一', '三', '五', '日', '二', '四', '六'],
  data: [12, 15, 22, 28, 17, 20, 26],
};

/** 工单处置率 */
export const WORK_ORDER = [
  { label: '日常巡检', value: 87 },
  { label: '隐患整改', value: 92 },
];

/** 系统运行状态 */
export const SYSTEM_STATUS = [
  { name: '数据中心', status: '正常', ok: true },
  { name: '视频会商', status: '正常', ok: true },
  { name: '指挥调度', status: '繁忙', ok: false },
];

export const DEVICE_ONLINE = 94;
export const DRILL_COVERAGE = 72;

/** 滚动数据带 */
export const TICKER_ITEMS: { icon: string; color: string; text: string }[] = [
  { icon: 'radio', color: '#00d4ff', text: '实时监控: 全市238处人防工程在线' },
  { icon: 'alert-circle', color: '#f59e0b', text: '预警: 天府新区通风系统异常正在处置' },
  { icon: 'shield-check', color: '#10b981', text: '安全: 锦江区完成月度巡检' },
  { icon: 'users', color: '#00d4ff', text: '值班: 指挥中心3人在岗' },
  { icon: 'server', color: '#00d4ff', text: '系统: 数据同步正常 延迟 12ms' },
];

// ============================================================
// 地图点位（单个人防工程）
// ============================================================
export type PointStatus = 'success' | 'warning' | 'error' | 'info';

export interface MapPoint {
  key: string;
  name: string;           // 工程名称（非区名）
  lat: number;
  lng: number;
  status: PointStatus;
  count: number;          // 可容纳人数（单位：百人）
  detail: string;
  // 工程扩展信息（悬停面板显示）
  district: string;       // 所属行政区
  projectType: string;    // 工程类型
  level: string;         // 防护等级
  capacity: string;       // 容纳人数
  manager: string;       // 负责人
  phone: string;         // 联系电话
  lastCheck: string;     // 最近巡检
  statusText: string;    // 状态描述
}

export const MAP_POINTS: MapPoint[] = [
  // —— 锦江区 · 沙河街道 · 住宅小区 ——
  { key: 'pj-001', name: '万科·金域蓝湾小区人防', lat: 30.655, lng: 104.108, status: 'success', count: 12, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '1,200人', manager: '张明', phone: '138****6601', lastCheck: '2026-08-18', statusText: '地下室设备运行正常' },
  { key: 'pj-002', name: '塔子山·壹号院人防', lat: 30.649, lng: 104.115, status: 'warning', count: 8, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '800人', manager: '李强', phone: '138****6602', lastCheck: '2026-08-15', statusText: '门禁报警触发' },
  { key: 'pj-003', name: '沙河明珠小区人防', lat: 30.651, lng: 104.103, status: 'success', count: 9, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '900人', manager: '王芳', phone: '138****6603', lastCheck: '2026-08-20', statusText: '通风良好，设备在线' },
  { key: 'pj-004', name: '锦东庭园小区人防', lat: 30.658, lng: 104.098, status: 'success', count: 15, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,500人', manager: '刘伟', phone: '139****7701', lastCheck: '2026-08-19', statusText: '各项指标正常' },
  { key: 'pj-005', name: '水碾河小区人防', lat: 30.661, lng: 104.105, status: 'success', count: 7, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '700人', manager: '陈静', phone: '139****7702', lastCheck: '2026-08-17', statusText: '小区地下室完好' },
  { key: 'pj-006', name: '牛王庙安置小区人防', lat: 30.663, lng: 104.110, status: 'info', count: 6, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '600人', manager: '孙伟', phone: '139****7703', lastCheck: '2026-08-10', statusText: '老城区安置点常态防护' },
  { key: 'pj-007', name: '一道红墙小区人防', lat: 30.647, lng: 104.092, status: 'success', count: 8, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '800人', manager: '周磊', phone: '137****8801', lastCheck: '2026-08-20', statusText: '设备巡检完成' },
  { key: 'pj-008', name: '五桂路小区人防', lat: 30.643, lng: 104.108, status: 'success', count: 5, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '500人', manager: '吴敏', phone: '137****8802', lastCheck: '2026-08-16', statusText: '疏散通道畅通' },
  { key: 'pj-009', name: '望江锦园小区人防', lat: 30.668, lng: 104.113, status: 'error', count: 11, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '1,100人', manager: '黄磊', phone: '137****8803', lastCheck: '2026-08-14', statusText: '滤毒通风机故障' },
  { key: 'pj-010', name: '华裕家园小区人防', lat: 30.652, lng: 104.088, status: 'success', count: 10, detail: '防空专业队', district: '锦江区·沙河街道', projectType: '防空专业队', level: '3级', capacity: '1,000人', manager: '杨华', phone: '136****9901', lastCheck: '2026-08-20', statusText: '专业队值守正常' },
  { key: 'pj-011', name: '上东阳光小区人防', lat: 30.666, lng: 104.104, status: 'success', count: 9, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '900人', manager: '马超', phone: '136****9902', lastCheck: '2026-08-18', statusText: '地下室防淹措施完好' },
  { key: 'pj-012', name: '静安苑小区人防', lat: 30.646, lng: 104.100, status: 'warning', count: 6, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '600人', manager: '林晓', phone: '136****9903', lastCheck: '2026-08-19', statusText: '供电不稳定，备用电源自查' },
  { key: 'pj-013', name: '沙河驿锦住宅区人防', lat: 30.654, lng: 104.097, status: 'success', count: 10, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '1,000人', manager: '高峰', phone: '135****1101', lastCheck: '2026-08-13', statusText: '地下车库防护完好' },
  { key: 'pj-014', name: '塔子山·江悦府人防', lat: 30.655, lng: 104.114, status: 'success', count: 13, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,300人', manager: '徐丽', phone: '135****1102', lastCheck: '2026-08-16', statusText: '临江楼宇防护到位' },
  { key: 'pj-015', name: '万寿桥小区人防', lat: 30.656, lng: 104.087, status: 'success', count: 6, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '600人', manager: '韩梅', phone: '135****1103', lastCheck: '2026-08-18', statusText: '防灾通道畅通' },
  { key: 'pj-016', name: '兴隆苑小区人防', lat: 30.648, lng: 104.104, status: 'warning', count: 7, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '700人', manager: '朱斌', phone: '134****2201', lastCheck: '2026-08-14', statusText: '水泵房报警待核' },
  { key: 'pj-017', name: '望平花园小区人防', lat: 30.657, lng: 104.107, status: 'success', count: 9, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '900人', manager: '胡涛', phone: '134****2202', lastCheck: '2026-08-20', statusText: '电源配置正常' },
  { key: 'pj-018', name: '菱窠路东住宅人防', lat: 30.660, lng: 104.093, status: 'success', count: 8, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '800人', manager: '彭雪', phone: '134****2203', lastCheck: '2026-08-11', statusText: '街区防护完善' },
  { key: 'pj-019', name: '锦官新城东院人防', lat: 30.662, lng: 104.092, status: 'success', count: 12, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,200人', manager: '杜军', phone: '133****3301', lastCheck: '2026-08-19', statusText: '门岗值守正常' },
  { key: 'pj-020', name: '东华枫林湾小区人防', lat: 30.645, lng: 104.105, status: 'success', count: 6, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '600人', manager: '田莉', phone: '133****3302', lastCheck: '2026-08-16', statusText: '疏散标识完好' },
  { key: 'pj-021', name: '新南门商城住宅人防', lat: 30.649, lng: 104.091, status: 'success', count: 8, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '800人', manager: '冯刚', phone: '132****4401', lastCheck: '2026-08-12', statusText: '商业楼下设施齐备' },
  { key: 'pj-022', name: '塔子山·朗诗苑人防', lat: 30.660, lng: 104.116, status: 'info', count: 11, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,100人', manager: '何静', phone: '132****4402', lastCheck: '2026-08-10', statusText: '临近塔子山公园重点防护' },
  { key: 'pj-023', name: '水碾河·宏信花园人防', lat: 30.651, lng: 104.106, status: 'warning', count: 5, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '500人', manager: '罗飞', phone: '131****5501', lastCheck: '2026-08-15', statusText: '通风机异响待检' },
  { key: 'pj-024', name: '沙河·金科天宸人防', lat: 30.647, lng: 104.113, status: 'success', count: 14, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,400人', manager: '谢婷', phone: '131****5502', lastCheck: '2026-08-18', statusText: '新交付项目自检通过' },
  { key: 'pj-025', name: '锦丽苑小区人防', lat: 30.658, lng: 104.096, status: 'success', count: 7, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '700人', manager: '方华', phone: '130****6601', lastCheck: '2026-08-20', statusText: '设备运行平稳' },
  { key: 'pj-026', name: '望江·东湖小区人防', lat: 30.664, lng: 104.106, status: 'success', count: 10, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '1,000人', manager: '顾晓', phone: '130****6602', lastCheck: '2026-08-13', statusText: '防汛措施到位' },
  { key: 'pj-027', name: '一环路东四段住宅人防', lat: 30.659, lng: 104.099, status: 'success', count: 6, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '600人', manager: '蔡青', phone: '130****6603', lastCheck: '2026-08-17', statusText: '沿街防护完好' },
  { key: 'pj-028', name: '净居寺小区人防', lat: 30.645, lng: 104.096, status: 'success', count: 5, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '500人', manager: '任强', phone: '129****7701', lastCheck: '2026-08-14', statusText: '通道畅通' },
  { key: 'pj-029', name: '三色路住宅人防', lat: 30.666, lng: 104.098, status: 'success', count: 8, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '800人', manager: '邱婷', phone: '129****7702', lastCheck: '2026-08-19', statusText: '设备正常' },
  { key: 'pj-030', name: '东升小区人防', lat: 30.648, lng: 104.107, status: 'success', count: 6, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '600人', manager: '许文', phone: '129****7703', lastCheck: '2026-08-16', statusText: '安防正常' },
  { key: 'pj-031', name: '蜀都花园人防', lat: 30.656, lng: 104.112, status: 'success', count: 9, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '900人', manager: '岳峰', phone: '128****8801', lastCheck: '2026-08-18', statusText: '地下空间防护完好' },
  { key: 'pj-032', name: '塔子山·摩卡公馆人防', lat: 30.646, lng: 104.111, status: 'info', count: 10, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,000人', manager: '龙江', phone: '128****8802', lastCheck: '2026-08-12', statusText: '高端社区重点值守' },
  { key: 'pj-033', name: '沙河·风华苑人防', lat: 30.663, lng: 104.088, status: 'success', count: 12, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,200人', manager: '潘霞', phone: '128****8803', lastCheck: '2026-08-20', statusText: '滨河物业防护齐全' },
  // —— 锦江区 · 沙河街道 · 写字楼/商务 ——
  { key: 'pj-034', name: '新鸿大厦写字楼人防', lat: 30.664, lng: 104.094, status: 'success', count: 12, detail: '物资储备工程', district: '锦江区·沙河街道', projectType: '物资储备工程', level: '3级', capacity: '1,200人', manager: '高峰', phone: '135****1101', lastCheck: '2026-08-17', statusText: '楼宇地下室物资齐备' },
  { key: 'pj-035', name: '五冶大厦写字楼人防', lat: 30.657, lng: 104.090, status: 'success', count: 14, detail: '指挥工程', district: '锦江区·沙河街道', projectType: '指挥工程', level: '3级', capacity: '1,400人', manager: '徐丽', phone: '135****1102', lastCheck: '2026-08-15', statusText: '应急指挥通联正常' },
  { key: 'pj-036', name: '沙河国际中心人防', lat: 30.654, lng: 104.098, status: 'success', count: 16, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,600人', manager: '韩梅', phone: '135****1103', lastCheck: '2026-08-12', statusText: '大型商业体战备就绪' },
  { key: 'pj-037', name: '龙湖·沙河锦城写字楼人防', lat: 30.650, lng: 104.111, status: 'info', count: 13, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '1,300人', manager: '朱斌', phone: '134****2201', lastCheck: '2026-08-20', statusText: '商务楼宇待巡检' },
  { key: 'pj-038', name: '华置广场写字楼人防', lat: 30.660, lng: 104.101, status: 'success', count: 15, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '3级', capacity: '1,500人', manager: '胡涛', phone: '134****2202', lastCheck: '2026-08-19', statusText: '商业综合体防护完好' },
  { key: 'pj-039', name: '双桥商务大厦人防', lat: 30.644, lng: 104.086, status: 'success', count: 7, detail: '物资储备工程', district: '锦江区·沙河街道', projectType: '物资储备工程', level: '4级', capacity: '700人', manager: '彭雪', phone: '134****2203', lastCheck: '2026-08-18', statusText: '仓储物资盘点完成' },
  { key: 'pj-040', name: '交大·智慧国际写字楼人防', lat: 30.667, lng: 104.095, status: 'success', count: 11, detail: '指挥工程', district: '锦江区·沙河街道', projectType: '指挥工程', level: '3级', capacity: '1,100人', manager: '杜军', phone: '133****3301', lastCheck: '2026-08-17', statusText: '智慧安保指挥在线' },
  { key: 'pj-041', name: '塔子山商务中心人防', lat: 30.648, lng: 104.118, status: 'warning', count: 9, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '900人', manager: '田莉', phone: '133****3302', lastCheck: '2026-08-16', statusText: '闸机联动报警' },
  { key: 'pj-042', name: '沙河科技大厦人防', lat: 30.656, lng: 104.104, status: 'success', count: 10, detail: '物资储备工程', district: '锦江区·沙河街道', projectType: '物资储备工程', level: '3级', capacity: '1,000人', manager: '冯刚', phone: '132****4401', lastCheck: '2026-08-19', statusText: '科创楼宇物资在线' },
  { key: 'pj-043', name: '东大路金融中心人防', lat: 30.653, lng: 104.110, status: 'success', count: 12, detail: '指挥工程', district: '锦江区·沙河街道', projectType: '指挥工程', level: '3级', capacity: '1,200人', manager: '何静', phone: '132****4402', lastCheck: '2026-08-14', statusText: '金融枢纽防护就绪' },
  // —— 锦江区 · 沙河街道 · 其他公共工程 ——
  { key: 'pj-044', name: '沙河社区卫生中心人防', lat: 30.653, lng: 104.106, status: 'success', count: 5, detail: '医疗救护工程', district: '锦江区·沙河街道', projectType: '医疗救护工程', level: '3级', capacity: '500人', manager: '罗飞', phone: '131****5501', lastCheck: '2026-08-20', statusText: '医疗救护准备就绪' },
  { key: 'pj-045', name: '双林路住宅区人防', lat: 30.658, lng: 104.094, status: 'success', count: 8, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '800人', manager: '谢婷', phone: '131****5502', lastCheck: '2026-08-14', statusText: '街区防护措施完好' },
  { key: 'pj-046', name: '东大路商圈防空点', lat: 30.656, lng: 104.112, status: 'success', count: 9, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '900人', manager: '方华', phone: '130****6601', lastCheck: '2026-08-20', statusText: '沿街商业体正常' },
  { key: 'pj-047', name: '沙河苑老年公寓人防', lat: 30.650, lng: 104.096, status: 'info', count: 4, detail: '人员掩蔽工程', district: '锦江区·沙河街道', projectType: '人员掩蔽工程', level: '4级', capacity: '400人', manager: '顾晓', phone: '130****6602', lastCheck: '2026-08-19', statusText: '特殊人群优先保障' },
  { key: 'pj-048', name: '望江综合执法站人防', lat: 30.662, lng: 104.108, status: 'success', count: 6, detail: '防空专业队', district: '锦江区·沙河街道', projectType: '防空专业队', level: '4级', capacity: '600人', manager: '任强', phone: '129****7701', lastCheck: '2026-08-18', statusText: '综合站点备勤正常' },
];

/** 地图中心：锦江区 · 沙河街道 */
export const MAP_CENTER: [number, number] = [30.655, 104.102];
export const MAP_ZOOM = 14;
