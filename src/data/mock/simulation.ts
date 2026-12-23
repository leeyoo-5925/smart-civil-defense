// ============================================================
// 三维模拟推演页 Mock 数据
// ============================================================

export interface SceneHud {
  label: string;
  active?: boolean;
}

export interface SimStep {
  id: string;
  label: string;
  active?: boolean;
}

export interface SimParam {
  label: string;
  value: string;
}

export interface SimMetric {
  label: string;
  value: string;
}

export const SCENE_HUDS: SceneHud[] = [
  { label: '场景: 掩蔽工程推演', active: true },
  { label: '阶段: 人员疏散中', active: true },
  { label: '时间: T+02:30' },
];

export const SIM_STEPS: SimStep[] = [
  { id: 'pre', label: '战前准备' },
  { id: 'evac', label: '人员疏散', active: true },
  { id: 'seal', label: '口部封堵' },
  { id: 'vent', label: '通风切换' },
  { id: 'standby', label: '待机掩蔽' },
];

export const SIM_PARAMS: SimParam[] = [
  { label: '工程类型', value: '乙类掩蔽' },
  { label: '防护等级', value: '4级' },
  { label: '总容纳人数', value: '1,200 人' },
  { label: '当前在掩', value: '486 人' },
  { label: '剩余容量', value: '714 人' },
  { label: '通风状态', value: '滤毒通风' },
];

export const SIM_METRICS: SimMetric[] = [
  { label: '疏散进度', value: '62%' },
  { label: '剩余时间', value: '18 min' },
  { label: '封堵完成', value: '3/5 口' },
  { label: '设备就绪', value: '94%' },
];

export const EVACUATION_DATA = [30, 45, 55, 62, 68, 72, 75, 78, 80, 82, 84, 85];
export const TIMELINE_PROGRESS = 45;
