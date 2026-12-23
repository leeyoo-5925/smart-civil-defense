// ============================================================
// 态势融合 Mock 数据（P-25）
// ============================================================

/** 5 大域摘要 */
export interface DomainSummary {
  key: string;
  label: string;
  icon: string;        // icon tag
  color: string;
  metrics: { label: string; value: string | number; trend?: 'up' | 'down' | 'flat'; delta?: string }[];
}

export const DOMAIN_SUMMARIES: DomainSummary[] = [
  {
    key: 'engineer', label: '工程监管', icon: 'Building', color: 'var(--zhfr-primary)',
    metrics: [
      { label: '工程在线率', value: '98.6%', trend: 'up', delta: '+0.3%' },
      { label: '今日巡检', value: '14 / 16', trend: 'down', delta: '-2' },
    ],
  },
  {
    key: 'alert', label: '预警工单', icon: 'AlertTriangle', color: 'var(--zhfr-state-error)',
    metrics: [
      { label: '实时告警', value: '3', trend: 'flat' },
      { label: '处置超时', value: '1', trend: 'up', delta: '+1' },
    ],
  },
  {
    key: 'plan', label: '预案匹配', icon: 'FileSearch', color: '#8b5cf6',
    metrics: [
      { label: '已匹配预案', value: '2', trend: 'flat' },
      { label: '匹配命中率', value: '86%', trend: 'up', delta: '+4%' },
    ],
  },
  {
    key: 'convert', label: '平战转换', icon: 'ShieldAlert', color: 'var(--zhfr-state-warning)',
    metrics: [
      { label: '当前阶段', value: '平时', trend: 'flat' },
      { label: '转换准备度', value: '92%', trend: 'up', delta: '+1%' },
    ],
  },
  {
    key: 'public', label: '公众服务', icon: 'Users', color: '#10b981',
    metrics: [
      { label: '在线用户', value: '1,248', trend: 'up', delta: '+86' },
      { label: '避难可达人数', value: '6,600', trend: 'flat' },
    ],
  },
];

/** 多源接入通道状态 */
export interface DataChannel {
  id: string;
  name: string;
  domain: string;
  status: 'online' | 'offline' | 'degraded';
  latency: number;    // ms
  tps: string;        // 消息吞吐
  lastPacket: string; // 最近消息时间
  provider: string;   // 协议/来源
}

export const CHANNEL_STATUS: Record<string, { label: string; color: string; cls: string }> = {
  online:   { label: '在线',   color: '#10b981', cls: 'ch-online' },
  offline:  { label: '离线',   color: '#ef4444', cls: 'ch-offline' },
  degraded: { label: '降级',   color: '#f59e0b', cls: 'ch-degraded' },
};

export const DATA_CHANNELS: DataChannel[] = [
  { id: 'ch1', name: '物联监测网关', domain: '工程监管', status: 'online', latency: 86, tps: '214/s', lastPacket: '2 秒前', provider: 'Modbus TCP / MQTT' },
  { id: 'ch2', name: '视频监控集群', domain: '工程监管', status: 'online', latency: 120, tps: '48/s', lastPacket: '1 秒前', provider: 'RTSP / GB28181' },
  { id: 'ch3', name: '区域警报站', domain: '平战转换', status: 'online', latency: 45, tps: '0.2/s', lastPacket: '31 秒前', provider: '专网无线' },
  { id: 'ch4', name: '工单系统接入', domain: '预警工单', status: 'online', latency: 32, tps: '1.8/s', lastPacket: '8 秒前', provider: 'REST API' },
  { id: 'ch5', name: '预案知识库', domain: '预案管理', status: 'online', latency: 18, tps: '0.4/s', lastPacket: '12 秒前', provider: 'Neo4j' },
  { id: 'ch6', name: '人防公众平台', domain: '公众服务', status: 'online', latency: 58, tps: '36/s', lastPacket: '1 秒前', provider: 'HTTP' },
  { id: 'ch7', name: '区 GIS 平台', domain: '工程监管', status: 'degraded', latency: 420, tps: '2/s', lastPacket: '15 秒前', provider: 'WFS' },
  { id: 'ch8', name: '短信通知通道', domain: '公众服务', status: 'offline', latency: 0, tps: '0', lastPacket: '22 分钟前', provider: 'SMTP' },
];

/** 跨域事件流（态势核心链路） */
export type EventLevel = 'info' | 'warn' | 'error' | 'critical';
export type EventKind = 'monitor' | 'alert' | 'workorder' | 'plan' | 'ai' | 'convert' | 'public';

export interface EventItem {
  id: string;
  kind: EventKind;
  level: EventLevel;
  time: string;      // HH:mm:ss
  title: string;
  detail: string;
  relatedDomain: string;
  relatedTo?: string[];  // 关联事件 id
  isActive?: boolean;    // 是否进行中
}

export const EVENT_KIND_META: Record<EventKind, { label: string; color: string }> = {
  monitor: { label: '监测数据', color: '#00d4ff' },
  alert:   { label: '预警信号', color: '#ef4444' },
  workorder: { label: '工单', color: '#f59e0b' },
  plan:    { label: '预案匹配', color: '#8b5cf6' },
  ai:      { label: 'AI 处置建议', color: '#ec4899' },
  convert: { label: '转换流程', color: '#14b8a6' },
  public:  { label: '公众广播', color: '#10b981' },
};

export const EVENT_LEVEL_META: Record<EventLevel, { label: string; color: string }> = {
  info:     { label: '提示', color: '#00d4ff' },
  warn:     { label: '警告', color: '#f59e0b' },
  error:    { label: '告警', color: '#ef4444' },
  critical: { label: '严重', color: '#dc2626' },
};

// 按时间倒序的一条完整联动链（模拟）
export const FUSE_EVENTS: EventItem[] = [
  { id: 'e8', kind: 'ai', level: 'info', time: '15:39:18', title: 'AI：已生成处置建议 V-2026-231', detail: '基于相似案例推演：建议启动疏散专项预案 + 调派机电班组，预计 18 min 完成处置。', relatedDomain: '能力支撑', relatedTo: ['e7', 'e5'] },
  { id: 'e7', kind: 'plan', level: 'warn', time: '15:39:10', title: '预案匹配成功：疏散专项预案 (YA-002)', detail: '与当前事件特征向量相似度 0.92，推荐等级 A。', relatedDomain: '预案管理', relatedTo: ['e6', 'e5'] },
  { id: 'e6', kind: 'workorder', level: 'warn', time: '15:39:02', title: '工单派发成功 ZG-2026-0383', detail: '派发至 机电班组（张工），SLA 24 min，当前未签收。', relatedDomain: '预警工单', relatedTo: ['e5'] },
  { id: 'e5', kind: 'alert', level: 'error', time: '15:38:58', title: '风机异常告警：静安苑 2 号风机', detail: '振动超限 126%，温度 78℃，连续 30s。建议立即检修。', relatedDomain: '工程监管', relatedTo: ['e4'], isActive: true },
  { id: 'e4', kind: 'monitor', level: 'warn', time: '15:38:40', title: '监测异常：振动上升', detail: '静安苑 - 通风系统 FAN-02 振动值 112% > 阈值 90%。', relatedDomain: '工程监管' },
  { id: 'e3', kind: 'convert', level: 'info', time: '15:37:05', title: '准备度更新：静安苑', detail: '通风在线率 96%、防护门密封检测完成，转换准备度 92%。', relatedDomain: '平战转换' },
  { id: 'e2', kind: 'public', level: 'info', time: '15:36:48', title: '避难受众推送 86 人次', detail: '向静安苑周边用户推送「附近避难场所更新」通知，送达率 100%。', relatedDomain: '公众服务' },
  { id: 'e1', kind: 'monitor', level: 'info', time: '15:36:15', title: '防护门状态巡检完成', detail: '静安苑 8 扇防护门状态检测：全部正常。', relatedDomain: '工程监管' },
  { id: 'e0', kind: 'ai', level: 'warn', time: '15:35:52', title: 'AI：短期风险识别', detail: '近 7 日 2 号风机振频上升 15%，建议列入维修计划（置信度 0.83）。', relatedDomain: '能力支撑' },
];

/** AI 处置建议 */
export interface AiSuggestion {
  id: string;
  scenario: string;        // 场景（当前事件）
  action: string;          // 建议动作
  steps: string[];         // 分步
  confidence: number;      // 0-100
  similarCases: number;    // 相似案例数
  estimatedDuration: string;
  impact: 'low' | 'medium' | 'high';
}

export const AI_SUGGESTIONS: AiSuggestion[] = [
  {
    id: 'ai-231',
    scenario: '静安苑 2 号风机 振动超限告警 → 联动',
    action: '推荐启动《疏散专项预案》，同步派发工单',
    steps: [
      '1. 机电班组 10 分钟内抵达现场，手动关停 2 号风机并切入备用线路',
      '2. 切断 2 号风机区域防火阀，启动相邻区域补偿送风',
      '3. 通风参数通过监测系统实时回传，AI 持续评估是否升级',
      '4. 20 分钟后未恢复（或温度＞85℃），自动升级至「转换准备」',
    ],
    confidence: 89,
    similarCases: 42,
    estimatedDuration: '18 分钟',
    impact: 'medium',
  },
  {
    id: 'ai-230',
    scenario: '短期风险（AI 预测型）',
    action: '安排 Q3 日常巡检追加 2 号风机专项检查',
    steps: [
      '1. 下次巡检项目增加振动频谱检测 / 电机温度曲线',
      '2. 若轴承磨损：追加转换台账「维修养护」申报',
      '3. 维护窗口前保持 60% 负载运行',
    ],
    confidence: 83,
    similarCases: 11,
    estimatedDuration: '7 天',
    impact: 'low',
  },
];

/** 关键指标阈值对比 */
export interface ThresholdMetric {
  key: string;
  label: string;
  value: number;        // 当前值百分比 0-100+
  warnAt: number;       // 警告阈值
  errorAt: number;      // 严重阈值
  unit: string;
  domain: string;
}

export const THRESHOLD_METRICS: ThresholdMetric[] = [
  { key: 't1', label: '通风在线率', value: 96, warnAt: 80, errorAt: 60, unit: '%', domain: '工程监管' },
  { key: 't2', label: '防护门完好率', value: 99, warnAt: 90, errorAt: 75, unit: '%', domain: '工程监管' },
  { key: 't3', label: '工单处置时效', value: 72, warnAt: 60, errorAt: 40, unit: '达标率%', domain: '预警工单' },
  { key: 't4', label: '转换准备度', value: 92, warnAt: 80, errorAt: 60, unit: '%', domain: '平战转换' },
  { key: 't5', label: '预案匹配命中率', value: 86, warnAt: 70, errorAt: 50, unit: '%', domain: '预案管理' },
  { key: 't6', label: '公众通知送达率', value: 98, warnAt: 90, errorAt: 75, unit: '%', domain: '公众服务' },
  { key: 't7', label: '物联通道在线率', value: 87, warnAt: 85, errorAt: 70, unit: '%', domain: '数据接入' },
];

/** 模式 */
export type FusionMode = 'peacetime' | 'war';

export const FUSION_MODES: Record<FusionMode, { label: string; color: string; desc: string }> = {
  peacetime: { label: '平时融合', color: 'var(--zhfr-primary)', desc: '全量日常运维数据，低敏优先' },
  war:      { label: '战时融合', color: 'var(--zhfr-state-error)', desc: '强化告警/转换/避难受众，延迟敏感' },
};
