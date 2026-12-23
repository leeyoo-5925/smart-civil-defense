// ============================================================
// 工程孪生体详情页 Mock 数据
// ============================================================

export interface TwinNode {
  id: string;
  label: string;
  /** 图标类型 */
  icon: 'folder' | 'box' | 'wind' | 'droplets' | 'zap' | 'flame' | 'shield';
  children?: TwinNode[];
}

export interface TwinMetric {
  label: string;
  value: string;
}

export interface TwinDevice {
  id: string;
  name: string;
  system: string;
  sub: string;
  status: 'success' | 'warning' | 'error' | 'info';
  metrics: TwinMetric[];
}

/** 工程层级树 */
export const TWIN_TREE: TwinNode[] = [
  {
    id: 'root',
    label: '地下人防掩蔽工程',
    icon: 'shield',
    children: [
      {
        id: 'sector',
        label: '防护区段',
        icon: 'folder',
        children: [
          { id: 'unit1', label: '第一防护单元', icon: 'box' },
          { id: 'unit2', label: '第二防护单元', icon: 'box' },
        ],
      },
      { id: 'vent', label: '通风系统', icon: 'wind' },
      { id: 'drain', label: '给排水系统', icon: 'droplets' },
      { id: 'power', label: '电气系统', icon: 'zap' },
      { id: 'fire', label: '消防系统', icon: 'flame' },
    ],
  },
];

/** 设备字典（按系统 id 关联） */
export const DEVICES: Record<string, TwinDevice[]> = {
  vent: [
    {
      id: 'DUCT-047',
      name: '通风管道',
      system: '通风系统',
      sub: '排风子系统',
      status: 'success',
      metrics: [
        { label: '风速', value: '3.2 m/s' },
        { label: '温度', value: '24.6 °C' },
        { label: '湿度', value: '58 %' },
        { label: '运行时长', value: '1,286 h' },
      ],
    },
    {
      id: 'FAN-012',
      name: '离心风机',
      system: '通风系统',
      sub: '送风子系统',
      status: 'warning',
      metrics: [
        { label: '转速', value: '1450 r/min' },
        { label: '风量', value: '24,000 m³/h' },
        { label: '噪音', value: '72 dB' },
        { label: '运行时长', value: '3,401 h' },
      ],
    },
  ],
  drain: [
    {
      id: 'PMP-032',
      name: '给排水泵',
      system: '给排水系统',
      sub: '污水提升泵',
      status: 'success',
      metrics: [
        { label: '扬程', value: '18 m' },
        { label: '流量', value: '36 m³/h' },
        { label: '功率', value: '5.5 kW' },
        { label: '运行时长', value: '986 h' },
      ],
    },
    {
      id: 'VAL-108',
      name: '电动闸阀',
      system: '给排水系统',
      sub: '主管道阀门',
      status: 'error',
      metrics: [
        { label: '开度', value: '0 %' },
        { label: '状态', value: '故障' },
        { label: '扭矩', value: '—' },
        { label: '运行时长', value: '2,110 h' },
      ],
    },
  ],
  power: [
    {
      id: 'ELC-108',
      name: '低压配电柜',
      system: '电气系统',
      sub: '主配电柜',
      status: 'success',
      metrics: [
        { label: '电压', value: '380 V' },
        { label: '电流', value: '126 A' },
        { label: '功率因数', value: '0.96' },
        { label: '负载率', value: '62 %' },
      ],
    },
  ],
  fire: [
    {
      id: 'FIR-021',
      name: '消防喷淋泵',
      system: '消防系统',
      sub: '喷淋泵组',
      status: 'success',
      metrics: [
        { label: '压力', value: '0.8 MPa' },
        { label: '流量', value: '30 L/s' },
        { label: '水池液位', value: '78 %' },
        { label: '运行时长', value: '56 h' },
      ],
    },
    {
      id: 'SMO-009',
      name: '感烟探测器',
      system: '消防系统',
      sub: 'B区报警点',
      status: 'info',
      metrics: [
        { label: '烟雾浓度', value: '0.2 %' },
        { label: '温度', value: '23.1 °C' },
        { label: '巡检', value: '正常' },
        { label: '更换周期', value: '剩余 8 月' },
      ],
    },
  ],
  unit1: [
    {
      id: 'SEC-001',
      name: '防护密闭门',
      system: '防护区段',
      sub: '第一防护单元',
      status: 'success',
      metrics: [
        { label: '开合状态', value: '关闭' },
        { label: '密封等级', value: '甲级' },
        { label: '抗压强度', value: '0.15 MPa' },
        { label: '维保周期', value: '剩余 30 天' },
      ],
    },
  ],
  unit2: [
    {
      id: 'SEC-002',
      name: '防护密闭门',
      system: '防护区段',
      sub: '第二防护单元',
      status: 'info',
      metrics: [
        { label: '开合状态', value: '关闭' },
        { label: '密封等级', value: '甲级' },
        { label: '抗压强度', value: '0.15 MPa' },
        { label: '维保周期', value: '剩余 12 天' },
      ],
    },
  ],
};

/** 工程基础信息 */
export const BASIC_INFO = [
  { label: '工程名称', value: '地下人防掩蔽工程' },
  { label: '工程编码', value: 'RF2024-001', mono: true },
  { label: '位置', value: '成都市武侯区地下负二层' },
  { label: '面积', value: '12,000 m²' },
  { label: '竣工时间', value: '2022-06-15' },
  { label: '掩蔽容量', value: '5,000 人' },
];

/** 监测概况 */
export const MONITOR_SUMMARY = [
  { label: '正常监测点', value: 421, color: 'var(--zhfr-primary)' },
  { label: '注意监测点', value: 12, color: 'var(--zhfr-state-warning)' },
  { label: '预警监测点', value: 3, color: 'var(--zhfr-state-error)' },
  { label: '告警监测点', value: 1, color: 'var(--zhfr-state-error)' },
];

/** 视图 Tab */
export const TWIN_TABS = ['基础信息', '档案资料', '监测概况', '预警记录', '转换预案', '整改情况', '履历时间轴'];
