// ============================================================
// 综合监管一张图 Mock 数据
// ============================================================

import { MAP_POINTS, type MapPoint } from './dashboard';

export interface KpiCard {
  label: string;
  value: string;
  icon: string;
  accent?: boolean;
  danger?: boolean;
}

export interface DistrictRank {
  name: string;
  count: number;
  rate: number;
}

export const TOP_KPIS: KpiCard[] = [
  { label: '工程总数', value: '1,246', icon: 'building-2' },
  { label: '掩蔽总人数', value: '897,201', icon: 'users' },
  { label: '预警总数', value: '37', icon: 'alert-triangle', accent: true, danger: true },
  { label: '演练覆盖率', value: '92.4%', icon: 'activity' },
];

export const DISTRICT_RANKS: DistrictRank[] = [
  { name: '锦江区·沙河街道', count: 48, rate: 92 },
];

export const LEGEND_ITEMS = [
  { label: '正常工程', color: '#10b981' },
  { label: '预警工程', color: '#f59e0b' },
  { label: '异常工程', color: '#ef4444' },
  { label: '重点监管', color: '#00d4ff' },
];

export const FILTER_OPTIONS = {
  regions: ['锦江区·沙河街道'],
  types: ['掩蔽工程', '防空专业队', '指挥工程', '疏散基地'],
  levels: ['★★★★★', '★★★★☆', '★★★☆☆', '★★☆☆☆', '★☆☆☆☆'],
  alertLevels: [
    { label: '红色', color: '#ef4444' },
    { label: '橙色', color: '#f59e0b' },
    { label: '黄色', color: '#eab308' },
    { label: '蓝色', color: '#00d4ff' },
  ],
  healthStatus: ['正常', '异常', '预警', '离线'],
};

// 地图中心点（锦江区 · 沙河街道）
export const SUP_MAP_CENTER: [number, number] = [30.655, 104.102];
export const SUP_MAP_ZOOM = 14;

export type SupPointStatus = 'success' | 'warning' | 'error' | 'info';

export interface SupMapPoint {
  key: string;
  name: string;
  lat: number;
  lng: number;
  status: SupPointStatus;
  detail: string;
  count: number;
  // 工程扩展信息
  district: string;
  projectType: string;
  level: string;
  capacity: string;
  manager: string;
  phone: string;
  lastCheck: string;
  statusText: string;
  issues: number;        // 待整改问题数
  onlineDevices: number; // 在线设备数
  totalDevices: number;  // 设备总数
}

/** 点位数据与驾驶舱大屏保持一致（由 MAP_POINTS 派生，自动同步） */
const supTotal = (p: MapPoint): number => Math.max(p.count * 2, 8);
const supOnline = (p: MapPoint): number =>
  p.status === 'error'
    ? Math.round(supTotal(p) * 0.6)
    : p.status === 'warning'
      ? Math.round(supTotal(p) * 0.85)
      : supTotal(p);
const supIssue = (p: MapPoint): number =>
  p.status === 'error' ? 3 : p.status === 'warning' ? 2 : 0;

export const SUP_MAP_POINTS: SupMapPoint[] = MAP_POINTS.map((p, i) => ({
  key: `sp-${String(i + 1).padStart(3, '0')}`,
  name: p.name,
  lat: p.lat,
  lng: p.lng,
  status: p.status as SupPointStatus,
  detail: p.projectType,
  count: p.count,
  district: p.district,
  projectType: p.projectType,
  level: p.level,
  capacity: p.capacity,
  manager: p.manager,
  phone: p.phone,
  lastCheck: p.lastCheck,
  statusText: p.statusText,
  issues: supIssue(p),
  onlineDevices: supOnline(p),
  totalDevices: supTotal(p),
}));
