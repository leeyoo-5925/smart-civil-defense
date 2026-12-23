// ============================================================
// 移动巡检页 Mock 数据
// ============================================================

export type TaskStatus = 'pending' | 'normal' | 'abnormal';

export interface InspectionTask {
  id: string;
  title: string;
  desc: string;
  status: TaskStatus;
  current?: boolean;
  /** P-09 任务元信息：类型（日常/专项）、负责人、截止时间、检查表 */
  type?: '日常' | '专项';
  owner?: string;
  deadline?: string;
  template?: string;
}

export const TASKS: InspectionTask[] = [
  { id: 't1', title: '入口风机房', desc: '风机运行状态检查', status: 'pending', current: true, type: '日常', owner: '李强', deadline: '今日 17:30', template: '机电设备检查表' },
  { id: 't2', title: '消防栓 1 号点位', desc: '消火栓压力检测', status: 'normal', type: '日常', owner: '李强', deadline: '今日 17:30', template: '消防设施检查表' },
  { id: 't3', title: '管线井 A3', desc: '管道密封性检查', status: 'normal', type: '专项', owner: '王磊', deadline: '今日 18:00', template: '管道渗漏专项检查' },
  { id: 't4', title: '管线井 A3（复检）', desc: '管道密封性复查 · 渗漏水痕迹', status: 'abnormal', type: '专项', owner: '王磊', deadline: '今日 18:00', template: '管道渗漏专项检查' },
  { id: 't5', title: '出口排风口', desc: '通风设备检查', status: 'pending', type: '日常', owner: '赵涛', deadline: '今日 18:30', template: '机电设备检查表' },
  { id: 't6', title: '配电室', desc: '电力运行检查', status: 'pending', type: '专项', owner: '赵涛', deadline: '今日 19:00', template: '电力安全检查表' },
];

export const PROGRESS = {
  checked: 3,
  total: 10,
  normal: 2,
  abnormal: 1,
  percent: 30,
};

export interface MapPoint {
  x: number;
  y: number;
  label: string;
  type: 'start' | 'current' | 'end';
}

export const ROUTE_PATH = {
  d: 'M 60 280 C 180 240, 240 160, 360 200',
  total: 'M 60 280 C 180 240, 240 160, 360 200 S 540 120, 660 160',
  points: [
    { x: 60, y: 280, label: '起点', type: 'start' as const },
    { x: 360, y: 200, label: '当前位置', type: 'current' as const },
    { x: 660, y: 160, label: '终点', type: 'end' as const },
  ],
};

// ============================================================
// 巡检路线真实坐标（东段管线巡检，沿成都地下管线路径）
// ============================================================
export interface RoutePoint {
  key: string;
  name: string;
  lat: number;
  lng: number;
  type: 'start' | 'waypoint' | 'current' | 'end';
  desc: string;
}

/** 巡检路线完整路径（用于 Polyline 绘制） */
export const ROUTE_POINTS: RoutePoint[] = [
  { key: 'r0', name: '起点：入口风机房', lat: 30.6720, lng: 104.0280, type: 'start', desc: '城西人防工事入口' },
  { key: 'r1', name: '消防栓 1 号点位', lat: 30.6680, lng: 104.0400, type: 'waypoint', desc: '消火栓压力检测点' },
  { key: 'r2', name: '管线井 A2', lat: 30.6620, lng: 104.0530, type: 'waypoint', desc: '管道密封性检查点' },
  { key: 'r3', name: '管线井 A3（当前位置）', lat: 30.6560, lng: 104.0680, type: 'current', desc: '正在进行复检 · 渗漏水痕迹' },
  { key: 'r4', name: '管线井 A4', lat: 30.6500, lng: 104.0820, type: 'waypoint', desc: '管道接口检查点' },
  { key: 'r5', name: '出口排风口', lat: 30.6440, lng: 104.0950, type: 'end', desc: '通风设备终点检查' },
];

/** 已完成进度点（当前位置之前的点） */
export const COMPLETED_POINTS: [number, number][] = ROUTE_POINTS
  .filter((p) => p.type !== 'end' && p.type !== 'waypoint')
  .map((p) => [p.lat, p.lng]);

/** 路线统计（巡检轨迹概览） */
export const ROUTE_STATS = {
  distance: '2.8 km',   // 巡检里程
  donePoints: 3,        // 已检点位
  totalPoints: 6,       // 路线总点位
  eta: '25 min',        // 预计剩余耗时
};

/** 巡检项检查表（Checklist） */
export interface CheckItem {
  key: string;
  label: string;
  /** 默认是否已完成（用于历史任务回显） */
  done?: boolean;
}

/** 按任务模板配置检查项；兜底用 DEFAULT_CHECKLIST */
export const DEFAULT_CHECKLIST: CheckItem[] = [
  { key: 'd1', label: '外观及结构完整性检查' },
  { key: 'd2', label: '运行状态 / 仪表读数记录' },
  { key: 'd3', label: '渗漏水、锈蚀、异味排查' },
  { key: 'd4', label: '安全防护与标识检查' },
];

export const TASK_CHECKLISTS: Record<string, CheckItem[]> = {
  t1: [
    { key: 'a1', label: '风机启动 / 停止响应正常' },
    { key: 'a2', label: '运行电流在额定范围内' },
    { key: 'a3', label: '皮带张紧度与润滑状态' },
  ],
  t2: [
    { key: 'b1', label: '消火栓压力 ≥ 0.2 MPa' },
    { key: 'b2', label: '栓口、水带接口密封无泄漏' },
    { key: 'b3', label: '标识完好、通道畅通' },
  ],
  t3: [
    { key: 'c1', label: '井盖、井壁结构完好' },
    { key: 'c2', label: '接口处无渗漏水痕迹' },
  ],
  t4: [
    { key: 'e1', label: '渗漏水点复查（复检记录）', done: true },
    { key: 'e2', label: '接口密封加固情况核验' },
  ],
  t5: [
    { key: 'f1', label: '通风设备运行正常' },
    { key: 'f2', label: '风量、噪音符合标准' },
  ],
  t6: [
    { key: 'g1', label: '配电柜仪表读数正常' },
    { key: 'g2', label: '无过热、异味、异响' },
    { key: 'g3', label: '安全接地与绝缘检查' },
  ],
};

/** 当前位置坐标 */
export const CURRENT_POSITION: [number, number] = [30.6560, 104.0680];

/** 地图中心：巡检路线中段 */
export const INSPECTION_MAP_CENTER: [number, number] = [30.6580, 104.0620];
export const INSPECTION_MAP_ZOOM = 13;

export interface PhotoItem {
  id: number;
  time: string;
}

export const PHOTOS: PhotoItem[] = [
  { id: 1, time: '09:12' },
  { id: 2, time: '09:18' },
  { id: 3, time: '09:25' },
  { id: 4, time: '09:31' },
  { id: 5, time: '09:40' },
];
