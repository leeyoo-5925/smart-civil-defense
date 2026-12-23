// ============================================================
// 实时监测页 Mock 数据
// ============================================================

export interface KpiItem {
  key: string;
  label: string;
  value: number;
  unit: string;
  icon: 'thermometer' | 'droplets' | 'wind' | 'users' | 'cloud-fog' | 'sun';
  status: 'success' | 'warning' | 'info' | 'error';
  statusText: string;
}

export const MONITOR_KPIS: KpiItem[] = [
  { key: 'temp', label: '温度', value: 24.5, unit: '°C', icon: 'thermometer', status: 'success', statusText: '正常' },
  { key: 'humid', label: '湿度', value: 61.0, unit: '%', icon: 'droplets', status: 'warning', statusText: '偏高' },
  { key: 'co2', label: 'CO2', value: 420, unit: 'ppm', icon: 'wind', status: 'info', statusText: '优' },
  { key: 'density', label: '人员密度', value: 0.18, unit: '人/m²', icon: 'users', status: 'success', statusText: '正常' },
  { key: 'pm', label: 'PM2.5', value: 35, unit: 'µg/m³', icon: 'cloud-fog', status: 'info', statusText: '良' },
  { key: 'lux', label: '照度', value: 280, unit: 'lx', icon: 'sun', status: 'success', statusText: '正常' },
];

/** 监测对象工程档案（规格 P-06 顶部工程名） */
export const MONITOR_PROFILE = {
  name: '沙河街道人防掩蔽工程',
  code: 'RF-510104-015',
  address: '锦江区沙河街道 · 秀水街 88 号',
};

/** 平战双模监测（规格 P-06 顶部模式切换，FR-A-04） */
export type MonitorMode = '平时运维' | '战时防护';
export const MONITOR_MODES: MonitorMode[] = ['平时运维', '战时防护'];

/** 接入通道状态条（规格 P-06 三协议通道 + 数据速率，FR-A-01） */
export interface ProtocolChannel {
  key: string;
  name: string;
  protocol: string;
  online: boolean;
  rate: string;
  points: string;
}
export const PROTOCOLS: ProtocolChannel[] = [
  { key: 'modbus', name: 'Modbus TCP', protocol: 'Modbus TCP', online: true, rate: '1.2 万点/s', points: '传感器 42 项' },
  { key: 'opcua', name: 'OPC UA', protocol: 'OPC UA', online: true, rate: '0.8 万点/s', points: '系统 18 项' },
  { key: 'mqtt', name: 'MQTT', protocol: 'MQTT', online: false, rate: '—', points: '网关 5 路' },
];

/** 趋势时间范围（规格 P-06 1h/24h/7d 切换） */
export const TREND_RANGES = ['1h', '24h', '7d'] as const;
export type TrendRange = typeof TREND_RANGES[number];
/** 趋势图数据（温湿度，每 3 小时一个点，共 8 点） */
export const TREND_TEMP = [18, 20, 19, 22, 21, 24, 23, 25];
export const TREND_HUMID = [55, 52, 60, 58, 50, 62, 61, 48];
export const TREND_LABELS = ['00', '03', '06', '09', '12', '15', '18', '21'];
export const TREND_RANGE_LABEL: Record<TrendRange, string[]> = {
  '1h': ['-63', '-54', '-45', '-36', '-27', '-18', '-9', '现在'],
  '24h': TREND_LABELS,
  '7d': ['07-27', '07-28', '07-29', '07-30', '07-31', '09-01', '09-02', '09-03'],
};

export interface AlertItem {
  id: number;
  time: string;
  level: 'error' | 'warning' | 'info';
  levelText: string;
  text: string;
}

/** 预警 feed */
export const ALERT_FEED: AlertItem[] = [
  { id: 1, time: '08:09:12', level: 'error', levelText: '告警', text: '地下储藏库A区 CO₂ 浓度超限' },
  { id: 2, time: '08:07:45', level: 'warning', levelText: '预警', text: '隧道口节点07 湿度持续偏高' },
  { id: 3, time: '08:04:20', level: 'error', levelText: '告警', text: '商业地下掩体 门禁控制器离线' },
  { id: 4, time: '07:58:06', level: 'warning', levelText: '预警', text: '地铁1号人防工享 照明回路电流异常' },
  { id: 5, time: '07:52:33', level: 'info', levelText: '提示', text: '柴油发电机 定期巡检提醒' },
  { id: 6, time: '07:48:11', level: 'info', levelText: '提示', text: '消防水箱 液位接近阈值' },
];

export interface DeviceItem {
  id: string;
  name: string;
  subtitle: string;
  icon: 'fan' | 'droplet' | 'zap' | 'lightbulb' | 'flame' | 'door-open' | 'battery-charging' | 'waves';
  status: 'success' | 'warning' | 'error' | 'info';
  statusText: string;
  borderColor: string;
  /** 接入协议类型（FR-A-01 多协议物联） */
  protocol: 'Modbus TCP' | 'OPC UA' | 'MQTT';
  /** 所属分区 */
  zone: string;
  /** 最新值 */
  value: string;
  /** 测量单位 */
  unit: string;
  /** 更新时间 */
  updated: string;
}

export const DEVICES: DeviceItem[] = [
  { id: 'd1', name: '通风机组A', subtitle: '运行时长 1,240 h', icon: 'fan', status: 'success', statusText: '在线', borderColor: 'var(--zhfr-primary)', protocol: 'Modbus TCP', zone: '隧道口', value: '3.2', unit: 'm/s', updated: '08:12:31' },
  { id: 'd2', name: '排水泵B', subtitle: '运行时长 3,680 h', icon: 'droplet', status: 'success', statusText: '在线', borderColor: 'var(--zhfr-primary)', protocol: 'Modbus TCP', zone: '储藏库A区', value: '36', unit: 'L/s', updated: '08:12:29' },
  { id: 'd3', name: '柴油发电机', subtitle: '油位偏低 12%', icon: 'zap', status: 'warning', statusText: '告警', borderColor: 'var(--zhfr-state-warning)', protocol: 'OPC UA', zone: '发电机房', value: '12', unit: '%', updated: '08:11:05' },
  { id: 'd4', name: '照明回路1', subtitle: '负载率 68%', icon: 'lightbulb', status: 'success', statusText: '在线', borderColor: 'var(--zhfr-primary)', protocol: 'Modbus TCP', zone: '地下掩体', value: '68', unit: '%', updated: '08:12:27' },
  { id: 'd5', name: '烟感探测器', subtitle: '自检正常 24h 前', icon: 'flame', status: 'success', statusText: '在线', borderColor: 'var(--zhfr-primary)', protocol: 'MQTT', zone: '消防/门禁', value: '正常', unit: '—', updated: '08:10:18' },
  { id: 'd6', name: '门禁控制器', subtitle: '离线 6 min', icon: 'door-open', status: 'error', statusText: '离线', borderColor: 'var(--zhfr-state-error)', protocol: 'MQTT', zone: '消防/门禁', value: '—', unit: '—', updated: '08:05:52' },
  { id: 'd7', name: 'UPS电源', subtitle: '电量 92%', icon: 'battery-charging', status: 'success', statusText: '在线', borderColor: 'var(--zhfr-primary)', protocol: 'OPC UA', zone: '地下掩体', value: '92', unit: '%', updated: '08:12:30' },
  { id: 'd8', name: '消防水箱', subtitle: '液位 78%', icon: 'waves', status: 'info', statusText: '提示', borderColor: 'var(--zhfr-primary)', protocol: 'Modbus TCP', zone: '消防/门禁', value: '78', unit: '%', updated: '08:12:26' },
];

/** 系统分区状态（点位在线 / 告警概览） */
export interface MonitorZone {
  key: string;
  name: string;
  points: number;   // 总点位
  online: number;   // 在线点位
  alerts: number;   // 当前告警
}

export const MONITOR_ZONES: MonitorZone[] = [
  { key: 'tunnel', name: '隧道口', points: 12, online: 11, alerts: 1 },
  { key: 'store', name: '储藏库A区', points: 18, online: 16, alerts: 2 },
  { key: 'shelter', name: '地下掩体', points: 24, online: 24, alerts: 0 },
  { key: 'gear', name: '发电机房', points: 6, online: 5, alerts: 1 },
  { key: 'secure', name: '消防/门禁', points: 14, online: 13, alerts: 2 },
];

/** 设备阈值（平战双模，FR-A-04）：键为设备 id */
export interface DeviceThreshold {
  key: string;    // 参数名
  unit: string;   // 单位
  peace: string;  // 平时运维 达标区间
  war: string;    // 战时防护 达标区间
}

export const DEVICE_THRESHOLDS: Record<string, DeviceThreshold> = {
  d1: { key: '风速', unit: 'm/s', peace: '2.5 ~ 5.0', war: '1.5 ~ 6.5' },
  d2: { key: '流量', unit: 'L/s', peace: '25 ~ 45', war: '30 ~ 50' },
  d3: { key: '油位', unit: '%', peace: '20 ~ 100', war: '15 ~ 100' },
  d4: { key: '负载率', unit: '%', peace: '40 ~ 85', war: '30 ~ 95' },
  d5: { key: '探测器', unit: '状态', peace: '自检正常', war: '双回路校验' },
  d6: { key: '在线状态', unit: '—', peace: '在线', war: '在线/冗余' },
  d7: { key: '电量', unit: '%', peace: '60 ~ 100', war: '80 ~ 100' },
  d8: { key: '液位', unit: '%', peace: '50 ~ 90', war: '60 ~ 90' },
};

export const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  thermometer: () => null,
  droplets: () => null,
  wind: () => null,
  users: () => null,
  'cloud-fog': () => null,
  sun: () => null,
  fan: () => null,
  droplet: () => null,
  zap: () => null,
  lightbulb: () => null,
  flame: () => null,
  'door-open': () => null,
  'battery-charging': () => null,
  waves: () => null,
};
