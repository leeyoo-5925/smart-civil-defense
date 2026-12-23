// ============================================================
// 工程实景（3DGS 高斯泼溅）Mock 数据
// ============================================================

export type RealityRoomId = 'corridor' | 'filtration' | 'convert';
export type HotspotKind = 'door' | 'fan' | 'valve' | 'component' | 'camera' | 'device';
export type HotspotStatus = 'normal' | 'warning' | 'error' | 'offline';

/** 实景点位（坐标按视口百分比归一化） */
export interface RealityHotspot {
  id: string;
  name: string;
  kind: HotspotKind;
  x: number;
  y: number;
  status: HotspotStatus;
  code: string;
  detail: string;
  lastCheck: string;
  workorder?: string;
}

/** 实景空间 */
export interface RealityRoom {
  id: RealityRoomId;
  name: string;
  floor: string;
  image: string;       // 相对 public 的路径
  area: string;
  clearHeight: string;
  scannedAt: string;
  points: string;      // 高斯点数
  desc: string;
  hotspots: RealityHotspot[];
}

export const REALITY_ROOMS: RealityRoom[] = [
  {
    id: 'corridor',
    name: '主通道',
    floor: 'B1 地下一层',
    image: 'reality/corridor.jpg',
    area: '1,260 ㎡',
    clearHeight: '3.2 m',
    scannedAt: '2026-11-18 14:20',
    points: '2.41M',
    desc: '连接各防护单元的主通道，两侧布置应急照明、警报与监控设备，尽头为防护密闭门。',
    hotspots: [
      {
        id: 'h-c1', name: '防护密闭门 FM-102', kind: 'door', x: 50, y: 44, status: 'normal',
        code: 'FM-102', detail: '钢结构双扇防护密闭门，闭锁机构灵活，密封胶条无老化，实测启闭力 118 N。',
        lastCheck: '2026-11-16 10:20',
      },
      {
        id: 'h-c2', name: '战时进风机 FAN-01', kind: 'fan', x: 71, y: 37, status: 'warning',
        code: 'FAN-01', detail: '振动值 112%，高于阈值 90%，AI 判断为轴承磨损早期征兆，建议 7 日内专项检修。',
        lastCheck: '2026-11-15 09:40', workorder: 'ZG-2026-0383',
      },
      {
        id: 'h-c3', name: '应急照明箱 EL-B1-07', kind: 'device', x: 26, y: 62, status: 'normal',
        code: 'EL-B1-07', detail: '双回路供电，蓄电池组容量 92%，应急照明持续供电时间 ≥ 90 min。',
        lastCheck: '2026-11-12 16:05',
      },
      {
        id: 'h-c4', name: '人员出入口摄像机 CAM-B1-03', kind: 'camera', x: 15, y: 40, status: 'normal',
        code: 'CAM-B1-03', detail: 'GB28181 接入，码流稳定 4 Mbps，录像存储 30 天。',
        lastCheck: '2026-11-18 08:00',
      },
      {
        id: 'h-c5', name: '手摇警报器 ALM-B1-02', kind: 'device', x: 83, y: 58, status: 'normal',
        code: 'ALM-B1-02', detail: '手摇机构转动顺畅，音响覆盖半径 280 m，季度试鸣正常。',
        lastCheck: '2026-10-28 14:30',
      },
      {
        id: 'h-c6', name: '防爆波活门 VLV-B1-04', kind: 'valve', x: 62, y: 66, status: 'normal',
        code: 'VLV-B1-04', detail: '悬板启闭灵活，胶垫完好，无锈蚀卡阻。',
        lastCheck: '2026-11-10 11:15',
      },
    ],
  },
  {
    id: 'filtration',
    name: '滤毒通风机房',
    floor: 'B1 地下一层',
    image: 'reality/filtration.jpg',
    area: '186 ㎡',
    clearHeight: '4.1 m',
    scannedAt: '2026-11-18 15:05',
    points: '1.86M',
    desc: '战时滤毒通风核心机房，布置过滤吸收器、滤毒风机、超压排气活门与毒剂报警探头。',
    hotspots: [
      {
        id: 'h-f1', name: '过滤吸收器 RFP-1000', kind: 'component', x: 36, y: 56, status: 'normal',
        code: 'RFP-1000', detail: '两台并联运行，累计运行 620 h，滤毒性能检测合格，有效期至 2028-06。',
        lastCheck: '2026-11-14 10:10',
      },
      {
        id: 'h-f2', name: '滤毒通风机 FAN-F02', kind: 'fan', x: 63, y: 40, status: 'warning',
        code: 'FAN-F02', detail: '出口风压 1,180 Pa，略低于设计值 1,250 Pa；皮带张紧度下降，建议调整。',
        lastCheck: '2026-11-14 10:25', workorder: 'ZG-2026-0386',
      },
      {
        id: 'h-f3', name: '防护密闭门 FM-201', kind: 'door', x: 13, y: 46, status: 'normal',
        code: 'FM-201', detail: '门扇启闭正常，密闭胶条压紧量均匀，闭锁到位。',
        lastCheck: '2026-11-09 09:30',
      },
      {
        id: 'h-f4', name: '毒剂报警探头', kind: 'device', x: 83, y: 30, status: 'normal',
        code: 'GAS-F01', detail: '自检通过，标定有效期至 2027-03，与通风系统联动正常。',
        lastCheck: '2026-11-08 15:45',
      },
      {
        id: 'h-f5', name: '超压排气活门', kind: 'valve', x: 72, y: 71, status: 'normal',
        code: 'PSV-F02', detail: '启动压力 52 Pa，关闭严密，无漏气声。',
        lastCheck: '2026-11-01 10:00',
      },
      {
        id: 'h-f6', name: '洗消淋浴装置', kind: 'device', x: 21, y: 73, status: 'normal',
        code: 'DX-F01', detail: '热水机组运行正常，喷淋均匀，排水通畅。',
        lastCheck: '2026-10-26 14:20',
      },
    ],
  },
  {
    id: 'convert',
    name: '平战转换段',
    floor: 'B2 地下二层',
    image: 'reality/convert.jpg',
    area: '420 ㎡',
    clearHeight: '3.6 m',
    scannedAt: '2026-11-19 09:40',
    points: '2.08M',
    desc: '战时封堵转换节点，包含封堵框、封堵板、密闭肋与预埋吊环，是转换准备度核验的重点区域。',
    hotspots: [
      {
        id: 'h-v1', name: '封堵框 K-01', kind: 'component', x: 38, y: 44, status: 'warning',
        code: 'K-01', detail: '封堵框密封面存在轻微锈蚀，面积约 0.03 ㎡，需除锈并补涂防锈漆后复核。',
        lastCheck: '2026-11-17 16:10', workorder: 'ZG-2026-0391',
      },
      {
        id: 'h-v2', name: '封堵板堆场', kind: 'component', x: 73, y: 68, status: 'normal',
        code: 'FB-01', detail: '封堵板 12 块齐全，编号清晰，立放于专用支架，无变形。',
        lastCheck: '2026-11-17 16:20',
      },
      {
        id: 'h-v3', name: '预埋吊环', kind: 'component', x: 58, y: 58, status: 'normal',
        code: 'HL-01', detail: '吊环 8 处，螺纹完好，承载试验合格。',
        lastCheck: '2026-11-17 16:25',
      },
      {
        id: 'h-v4', name: '密闭肋', kind: 'component', x: 52, y: 31, status: 'normal',
        code: 'MR-01', detail: '密闭肋焊缝饱满，无裂缝与渗水痕迹。',
        lastCheck: '2026-11-17 16:30',
      },
      {
        id: 'h-v5', name: '转换工具柜', kind: 'device', x: 22, y: 71, status: 'normal',
        code: 'TL-01', detail: '扳手、千斤顶、密封膏等 18 项工具齐全，台账与实物一致。',
        lastCheck: '2026-11-16 11:00',
      },
      {
        id: 'h-v6', name: '封堵作业照明', kind: 'device', x: 85, y: 40, status: 'offline',
        code: 'EL-B2-05', detail: '照明回路通讯中断，最后一次上报 2026-11-19 08:12，已通知机电班组。',
        lastCheck: '2026-11-19 08:12',
      },
    ],
  },
];

export const ROOM_MAP = REALITY_ROOMS.reduce((acc, room) => {
  acc[room.id] = room;
  return acc;
}, {} as Record<RealityRoomId, RealityRoom>);

/** 左侧分区树 */
export const REALITY_TREE: { floor: string; rooms: RealityRoomId[] }[] = [
  { floor: 'B1 地下一层', rooms: ['corridor', 'filtration'] },
  { floor: 'B2 地下二层', rooms: ['convert'] },
];

export const HOTSPOT_KIND_META: Record<HotspotKind, { label: string }> = {
  door: { label: '防护门' },
  fan: { label: '通风设备' },
  valve: { label: '阀门' },
  component: { label: '转换构件' },
  camera: { label: '视频监控' },
  device: { label: '机电设备' },
};

export const HOTSPOT_STATUS_META: Record<HotspotStatus, { label: string; color: string; cls: string }> = {
  normal: { label: '正常', color: '#10b981', cls: 'hs-normal' },
  warning: { label: '预警', color: '#f59e0b', cls: 'hs-warning' },
  error: { label: '告警', color: '#ef4444', cls: 'hs-error' },
  offline: { label: '离线', color: '#64748b', cls: 'hs-offline' },
};

/** 设备台账 */
export interface RealityDevice {
  id: string;
  name: string;
  code: string;
  room: RealityRoomId;
  hotspotId: string;
  status: HotspotStatus;
  lastCheck: string;
  nextCheck: string;
  metric: string;
}

export const DEVICES: RealityDevice[] = [
  { id: 'd1', name: '防护密闭门 FM-102', code: 'FM-102', room: 'corridor', hotspotId: 'h-c1', status: 'normal', lastCheck: '2026-11-16', nextCheck: '2026-12-16', metric: '启闭力 118 N' },
  { id: 'd2', name: '战时进风机 FAN-01', code: 'FAN-01', room: 'corridor', hotspotId: 'h-c2', status: 'warning', lastCheck: '2026-11-15', nextCheck: '2026-11-25', metric: '振动 112%' },
  { id: 'd3', name: '应急照明箱 EL-B1-07', code: 'EL-B1-07', room: 'corridor', hotspotId: 'h-c3', status: 'normal', lastCheck: '2026-11-12', nextCheck: '2026-12-12', metric: '电池容量 92%' },
  { id: 'd4', name: '防爆波活门 VLV-B1-04', code: 'VLV-B1-04', room: 'corridor', hotspotId: 'h-c6', status: 'normal', lastCheck: '2026-11-10', nextCheck: '2026-12-10', metric: '启动压力 48 Pa' },
  { id: 'd5', name: '过滤吸收器 RFP-1000', code: 'RFP-1000', room: 'filtration', hotspotId: 'h-f1', status: 'normal', lastCheck: '2026-11-14', nextCheck: '2026-12-14', metric: '累计 620 h' },
  { id: 'd6', name: '滤毒通风机 FAN-F02', code: 'FAN-F02', room: 'filtration', hotspotId: 'h-f2', status: 'warning', lastCheck: '2026-11-14', nextCheck: '2026-11-24', metric: '风压 1,180 Pa' },
  { id: 'd7', name: '毒剂报警探头 GAS-F01', code: 'GAS-F01', room: 'filtration', hotspotId: 'h-f4', status: 'normal', lastCheck: '2026-11-08', nextCheck: '2027-03-08', metric: '自检通过' },
  { id: 'd8', name: '封堵框 K-01', code: 'K-01', room: 'convert', hotspotId: 'h-v1', status: 'warning', lastCheck: '2026-11-17', nextCheck: '2026-11-27', metric: '锈蚀 0.03 ㎡' },
  { id: 'd9', name: '转换工具柜 TL-01', code: 'TL-01', room: 'convert', hotspotId: 'h-v5', status: 'normal', lastCheck: '2026-11-16', nextCheck: '2026-12-16', metric: '工具 18/18' },
  { id: 'd10', name: '封堵作业照明 EL-B2-05', code: 'EL-B2-05', room: 'convert', hotspotId: 'h-v6', status: 'offline', lastCheck: '2026-11-19', nextCheck: '2026-11-20', metric: '通讯中断' },
];

/** 巡检记录 */
export interface RealityInspection {
  id: string;
  date: string;
  inspector: string;
  room: RealityRoomId;
  result: 'pass' | 'issue';
  note: string;
}

export const INSPECTIONS: RealityInspection[] = [
  { id: 'i1', date: '2026-11-19 09:12', inspector: '李强', room: 'convert', result: 'issue', note: '封堵作业照明失联，已报修。' },
  { id: 'i2', date: '2026-11-18 16:40', inspector: '王敏', room: 'filtration', result: 'issue', note: '滤毒风机皮带张紧度不足。' },
  { id: 'i3', date: '2026-11-18 14:35', inspector: '王敏', room: 'corridor', result: 'pass', note: '通道设备与门体状态正常。' },
  { id: 'i4', date: '2026-11-17 16:10', inspector: '陈立', room: 'convert', result: 'issue', note: '封堵框密封面轻微锈蚀。' },
  { id: 'i5', date: '2026-11-16 10:20', inspector: '陈立', room: 'corridor', result: 'pass', note: '密闭门启闭力抽测合格。' },
];

/** 平战转换构件 */
export interface ConvertComponent {
  id: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  readiness: number;
  lastCheck: string;
}

export const CONVERT_COMPONENTS: ConvertComponent[] = [
  { id: 'c1', name: '封堵框', spec: 'K-01 / 6.0×3.2 m', qty: 4, unit: '套', readiness: 86, lastCheck: '2026-11-17' },
  { id: 'c2', name: '封堵板', spec: 'FB-01 / 钢板复合', qty: 12, unit: '块', readiness: 100, lastCheck: '2026-11-17' },
  { id: 'c3', name: '预埋吊环', spec: 'HL-01 / M24', qty: 8, unit: '处', readiness: 100, lastCheck: '2026-11-17' },
  { id: 'c4', name: '密闭肋', spec: 'MR-01', qty: 6, unit: '道', readiness: 100, lastCheck: '2026-11-17' },
  { id: 'c5', name: '转换工具', spec: 'TL-01 标准套件', qty: 18, unit: '件', readiness: 100, lastCheck: '2026-11-16' },
];

/** 视角预设 */
export interface ViewPreset {
  id: string;
  label: string;
  room: RealityRoomId;
  scale: number;
  x: number;
  y: number;
}

export const VIEW_PRESETS: ViewPreset[] = [
  { id: 'entry', label: '通道入口', room: 'corridor', scale: 1.08, x: 0, y: 0 },
  { id: 'main', label: '主通道纵深', room: 'corridor', scale: 1.62, x: 0, y: -18 },
  { id: 'filter', label: '滤毒机房', room: 'filtration', scale: 1.25, x: 10, y: 0 },
  { id: 'convert', label: '转换节点', room: 'convert', scale: 1.42, x: -6, y: 6 },
];

/** 实景版本（时间轴） */
export interface RealityVersion {
  id: string;
  label: string;
  date: string;
  points: string;
}

export const VERSIONS: RealityVersion[] = [
  { id: 'v1', label: 'V1 · 初扫', date: '2026-06-12', points: '2.02M' },
  { id: 'v2', label: 'V2 · 复扫', date: '2026-09-06', points: '2.24M' },
  { id: 'v3', label: 'V3 · 最新', date: '2026-11-19', points: '2.41M' },
];
