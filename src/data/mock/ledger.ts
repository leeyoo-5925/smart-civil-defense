// ============================================================
// 工程台账（P-03）Mock 数据
// 由驾驶舱大屏 MAP_POINTS 派生（自动同步），另补充在建/停用等工程
// ============================================================
import { MAP_POINTS, type MapPoint } from './dashboard';

// 生命周期 5 态（FR-A-02 生命周期状态机）
export type LifecycleStage = '在建' | '竣工备案' | '在用' | '停用' | '拆除报废';
export const LIFECYCLE_STAGES: LifecycleStage[] = [
  '在建',
  '竣工备案',
  '在用',
  '停用',
  '拆除报废',
];

export const PROJECT_TYPES = [
  '人员掩蔽工程',
  '指挥工程',
  '物资储备工程',
  '医疗救护工程',
  '防空专业队',
];

export interface LedgerRow {
  code: string;          // 工程编号 RF-510104-xxx
  name: string;
  projectType: string;
  level: string;
  district: string;
  capacity: string;
  manager: string;
  phone: string;
  lastCheck: string;
  statusText: string;
  runStatus: MapPoint['status'];   // 运行状态：正常/预警/异常/离线
  lifecycle: LifecycleStage;        // 生命周期阶段
  health: number;                   // 健康指数 0-100
  onlineDevices: number;            // 传感器在线
  totalDevices: number;             // 传感器总数
  alertTime: string | null;         // 最近预警时间
}

// 运行状态语义
const RUN_TEXT: Record<MapPoint['status'], string> = {
  success: '正常',
  warning: '预警',
  error: '异常',
  info: '离线',
};

const runBadge: Record<MapPoint['status'], string> = {
  success: 'monitor-badge success',
  warning: 'monitor-badge warning',
  error: 'monitor-badge error',
  info: 'monitor-badge info',
};

const healthOf = (s: MapPoint['status']): number =>
  s === 'success' ? 88 + Math.floor(Math.random() * 9)
    : s === 'warning' ? 68 + Math.floor(Math.random() * 9)
      : s === 'error' ? 48 + Math.floor(Math.random() * 9)
        : 60 + Math.floor(Math.random() * 12);

const totalDev = (c: number): number => Math.max(c * 2, 8);
const onlineOf = (s: MapPoint['status'], t: number): number =>
  s === 'error' ? Math.round(t * 0.6)
    : s === 'warning' ? Math.round(t * 0.85)
      : t;

const alertOf = (s: MapPoint['status'], idx: number): string | null =>
  s === 'error' || s === 'warning'
    ? `${['2026-09-03', '2026-09-02', '2026-09-01'][idx % 3]} ${String(8 + (idx % 8)).padStart(2, '0')}:${String((idx * 7) % 60).padStart(2, '0')}`
    : null;

function fromMap(p: MapPoint, idx: number): LedgerRow {
  const t = totalDev(p.count);
  return {
    code: `RF-510104-${String(101 + idx).padStart(3, '0')}`,
    name: p.name,
    projectType: p.projectType,
    level: p.level,
    district: p.district,
    capacity: p.capacity,
    manager: p.manager,
    phone: p.phone,
    lastCheck: p.lastCheck,
    statusText: p.statusText,
    runStatus: p.status,
    lifecycle: '在用',
    health: healthOf(p.status),
    onlineDevices: onlineOf(p.status, t),
    totalDevices: t,
    alertTime: alertOf(p.status, idx),
  };
}

/** 台账主数据 = 地图派生 + 补充在建/停用/拆除工程 */
export const LEDGER_ROWS: LedgerRow[] = [
  ...MAP_POINTS.map(fromMap),
  // —— 补充：在建 / 停用 / 拆除报废 ——
  { code: 'RF-510104-161', name: '沙河·锦城国际A区（在建）', projectType: '人员掩蔽工程', level: '4级', district: '锦江区·沙河街道', capacity: '1,800人', manager: '建设·监理', phone: '028****8899', lastCheck: '—', statusText: '主体施工，防护门安装中', runStatus: 'info', lifecycle: '在建', health: 40, onlineDevices: 0, totalDevices: 6, alertTime: null },
  { code: 'RF-510104-162', name: '塔子山东延线人防段（在建）', projectType: '防空专业队', level: '3级', district: '锦江区·沙河街道', capacity: '900人', manager: '施工·项目部', phone: '028****8877', lastCheck: '—', statusText: '结构贯通，设备未调试', runStatus: 'info', lifecycle: '在建', health: 32, onlineDevices: 0, totalDevices: 4, alertTime: null },
  { code: 'RF-510104-045', name: '东大街人防疏散干道（停用）', projectType: '人员掩蔽工程', level: '4级', district: '锦江区·沙河街道', capacity: '600人', manager: '物业·朱', phone: '135****5511', lastCheck: '2026-06-12', statusText: '通风系统检修封停', runStatus: 'error', lifecycle: '停用', health: 22, onlineDevices: 2, totalDevices: 9, alertTime: '2026-09-02 09:12' },
  { code: 'RF-510104-038', name: '水碾河旧人防仓（拆除报废）', projectType: '物资储备工程', level: '4级', district: '锦江区·沙河街道', capacity: '300人', manager: '—', phone: '—', lastCheck: '—', statusText: '已拆除，档案归档', runStatus: 'error', lifecycle: '拆除报废', health: 0, onlineDevices: 0, totalDevices: 0, alertTime: null },
];

export { RUN_TEXT, runBadge };