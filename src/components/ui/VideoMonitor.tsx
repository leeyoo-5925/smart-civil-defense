import { useState, useEffect, useCallback } from 'react';
import {
  Camera,
  Maximize2,
  Volume2,
  VolumeX,
  AlertCircle,
  Activity,
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Download,
  Radio,
  MapPin,
  Clock,
  Monitor,
  Bell,
} from 'lucide-react';
import Panel from './Panel';
import { useToastStore } from '@/store/toastStore';

export interface VideoChannel {
  id: string;
  name: string;
  location: string;
  status: 'online' | 'offline' | 'alert';
  resolution?: string;
  /** 画面类型：普通/热成像/门禁 */
  type?: 'normal' | 'thermal' | 'access';
}

export const DEFAULT_CHANNELS: VideoChannel[] = [
  { id: 'cam-01', name: '1# 主入口', location: '主楼·一层大厅', status: 'online', resolution: '1080P', type: 'normal' },
  { id: 'cam-02', name: '2# 人员通道', location: '主楼·二层走廊', status: 'alert', resolution: '1080P', type: 'access' },
  { id: 'cam-03', name: '3# 物资储备区', location: '地下层·A区', status: 'online', resolution: '720P', type: 'thermal' },
  { id: 'cam-04', name: '4# 防空门', location: '东侧·战备门', status: 'online', resolution: '1080P', type: 'normal' },
  { id: 'cam-05', name: '5# 设备机房', location: '地下层·设备间', status: 'online', resolution: '1080P', type: 'normal' },
  { id: 'cam-06', name: '6# 外围警戒', location: '大楼·周界', status: 'offline', resolution: '-', type: 'normal' },
];

const STATUS_LABEL: Record<VideoChannel['status'], string> = {
  online: '在线',
  offline: '离线',
  alert: '告警',
};

const STATUS_COLOR: Record<VideoChannel['status'], string> = {
  online: '#10b981',
  offline: '#829aa1',
  alert: '#ef4444',
};

const TYPE_LABEL: Record<string, string> = {
  normal: '普通监控',
  thermal: '热成像',
  access: '门禁监控',
};

/** 模拟告警记录 */
const ALERT_LOG: Record<string, { time: string; level: 'info' | 'warning' | 'critical'; message: string }[]> = {
  'cam-01': [
    { time: '12:08:32', level: 'info', message: '人员正常通行' },
    { time: '11:45:10', level: 'info', message: '物资搬运进入' },
    { time: '10:20:05', level: 'warning', message: '人员逗留超 3 分钟' },
  ],
  'cam-02': [
    { time: '12:24:45', level: 'critical', message: '未授权人员尝试通行' },
    { time: '12:10:20', level: 'warning', message: '门禁刷卡异常' },
    { time: '11:50:00', level: 'info', message: '人员正常通行' },
  ],
  'cam-03': [
    { time: '12:15:00', level: 'info', message: '温湿度正常 (22°C/45%)' },
    { time: '11:30:00', level: 'warning', message: '温度偏高 (28°C)' },
  ],
  'cam-04': [
    { time: '12:20:00', level: 'info', message: '防空门状态正常' },
    { time: '09:00:00', level: 'info', message: '例行巡检完成' },
  ],
  'cam-05': [
    { time: '12:22:00', level: 'info', message: '设备运行正常' },
    { time: '08:30:00', level: 'info', message: '日常开机检查通过' },
  ],
  'cam-06': [],
};

const LEVEL_COLOR: Record<string, string> = {
  info: '#00d4ff',
  warning: '#f59e0b',
  critical: '#ef4444',
};

/** 模拟视频画面占位（纯 CSS，可替换为真实流） */
function VideoFrame({ channel, large = false }: { channel: VideoChannel; large?: boolean }) {
  const muted = channel.type === 'thermal';
  return (
    <div className="relative w-full h-full overflow-hidden rounded-md"
      style={{
        background:
          channel.type === 'thermal'
            ? 'radial-gradient(circle at 50% 55%, rgba(239,68,68,0.55) 0%, rgba(120,20,20,0.4) 30%, rgba(20,5,5,0.95) 70%)'
            : channel.type === 'access'
              ? 'radial-gradient(ellipse at 50% 40%, rgba(0,120,180,0.35) 0%, rgba(5,18,35,0.95) 75%)'
              : 'radial-gradient(ellipse at 50% 45%, rgba(30,90,140,0.35) 0%, rgba(8,18,32,0.95) 75%)',
      }}
    >
      {/* 扫描线 */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
        }}
      />
      {/* 底部蒙版 */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%)' }}
      />

      {channel.status === 'offline' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2"
          style={{ background: 'rgba(5,10,20,0.9)' }}
        >
          <Camera className={large ? 'w-12 h-12' : 'w-7 h-7'} style={{ color: '#829aa1' }} />
          <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>设备离线</span>
          <span className="text-[10px]" style={{ color: '#5c7280' }}>最后心跳 05:12 前</span>
        </div>
      ) : (
        <>
          <svg viewBox="0 0 120 70" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={`grad-${channel.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={channel.type === 'thermal' ? 'rgba(255,80,80,0.35)' : 'rgba(140,200,240,0.25)'} />
                <stop offset="100%" stopColor="rgba(10,20,35,0)" />
              </linearGradient>
            </defs>
            <rect x="0" y="45" width="120" height="25" fill="rgba(0,0,0,0.35)" />
            <rect x="15" y="22" width="38" height="30" rx="2" fill={`url(#grad-${channel.id})`} stroke="rgba(0,212,255,0.35)" strokeWidth="0.6" />
            <rect x="65" y="28" width="40" height="24" rx="2" fill={`url(#grad-${channel.id})`} stroke="rgba(0,212,255,0.25)" strokeWidth="0.6" />
            {channel.status === 'alert' ? (
              <g>
                <circle cx="40" cy="40" r="10" fill="none" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="2 2">
                  <animate attributeName="r" values="8;12;8" dur="1.2s" repeatCount="indefinite" />
                </circle>
                <text x="40" y="43" textAnchor="middle" fontSize="7" fill="#ef4444">告警</text>
              </g>
            ) : channel.status === 'online' ? (
              <g>
                <circle cx="80" cy="45" r="3" fill="#00d4ff" opacity="0.85">
                  <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" />
                </circle>
              </g>
            ) : null}
          </svg>

          {/* 左上角 LIVE */}
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1.5">
            <span className="flex items-center gap-1 rounded px-1.5 py-[1px] text-[10px] font-semibold"
              style={{ background: 'rgba(239,68,68,0.85)', color: '#fff' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white/90 animate-pulse" />
              LIVE
            </span>
            {channel.resolution && channel.resolution !== '-' && (
              <span className="rounded px-1.5 py-[1px] text-[10px]" style={{ background: 'rgba(0,0,0,0.55)', color: '#cfd8e0' }}>
                {channel.resolution}
              </span>
            )}
          </div>

          {/* 右上角状态 */}
          <div className="absolute top-1.5 right-1.5 flex items-center gap-1 rounded px-1.5 py-[1px] text-[10px]"
            style={{ background: 'rgba(0,0,0,0.55)', color: STATUS_COLOR[channel.status] }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_COLOR[channel.status] }} />
            {STATUS_LABEL[channel.status]}
          </div>

          {/* 底部信息条 */}
          {!large && (
            <div className="absolute inset-x-0 bottom-0 px-2 py-1 flex items-center justify-between text-[10px]"
              style={{ background: 'rgba(0,0,0,0.55)' }}
            >
              <span className="text-foreground truncate">{channel.name}</span>
              <span className="flex items-center gap-1 text-muted-foreground">
                {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                {new Date().toLocaleTimeString('zh-CN', { hour12: false })}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** 单个视频格子按钮 */
function VideoTile({ channel, onClick, muted }: { channel: VideoChannel; onClick?: () => void; muted: boolean }) {
  return (
    <button
      onClick={onClick}
      className="group relative w-full aspect-video rounded-md overflow-hidden border border-border hover:border-primary transition-colors focus:outline-none"
      style={{ boxShadow: channel.status === 'alert' ? '0 0 0 1px rgba(239,68,68,0.5) inset' : undefined }}
    >
      <VideoFrame channel={channel} />
      <span className="absolute top-1.5 right-1.5 hidden group-hover:flex items-center gap-1" style={{ display: 'none' }}>
        <Maximize2 className="w-3.5 h-3.5" />
      </span>
      <span className="absolute bottom-1.5 right-1.5" aria-hidden>
        {muted ? <VolumeX className="w-3 h-3 text-muted-foreground" /> : <Volume2 className="w-3 h-3 text-muted-foreground" />}
      </span>
    </button>
  );
}

// ============================================================
// 视频详情模态框
// ============================================================
function VideoDetailModal({
  channel,
  onClose,
  onSwitch,
}: {
  channel: VideoChannel;
  onClose: () => void;
  onSwitch: (id: string) => void;
}) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(channel.type === 'thermal');
  const push = useToastStore((s) => s.push);

  const alertLog = ALERT_LOG[channel.id] || [];

  // ESC 关闭
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleScreenshot = useCallback(() => {
    push(`${channel.name} 画面已截图保存`, 'success');
  }, [channel.name, push]);

  const handleDownload = useCallback(() => {
    push(`${channel.name} 录像片段下载已开始`, 'info');
  }, [channel.name, push]);

  // 切换上一个/下一个
  const switchChannel = useCallback(
    (dir: 'prev' | 'next') => {
      const idx = DEFAULT_CHANNELS.findIndex((c) => c.id === channel.id);
      if (idx === -1) return;
      const next = dir === 'prev' ? (idx - 1 + DEFAULT_CHANNELS.length) % DEFAULT_CHANNELS.length : (idx + 1) % DEFAULT_CHANNELS.length;
      onSwitch(DEFAULT_CHANNELS[next].id);
    },
    [channel.id, onSwitch],
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-[920px] max-w-[95vw] max-h-[92vh] rounded-xl border border-border bg-card overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
      >
        {/* 模态框顶栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Monitor className="w-5 h-5" style={{ color: 'var(--zhfr-primary)' }} />
              <span className="text-base font-semibold text-foreground">{channel.name}</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded border" style={{ borderColor: STATUS_COLOR[channel.status], color: STATUS_COLOR[channel.status] }}>
              {STATUS_LABEL[channel.status]}
            </span>
            <span className="text-xs text-muted-foreground">{TYPE_LABEL[channel.type || 'normal']}</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* 主体区域 */}
        <div className="flex flex-1 min-h-0">
          {/* 左侧：大画面 + 控制 */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* 视频画面 */}
            <div className="relative flex-1 min-h-[360px] bg-black">
              <VideoFrame channel={channel} large />
              {/* 大画面叠加信息 */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <span className="flex items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold"
                  style={{ background: 'rgba(239,68,68,0.85)', color: '#fff' }}
                >
                  <span className="w-2 h-2 rounded-full bg-white/90 animate-pulse" />
                  LIVE
                </span>
                {channel.resolution && channel.resolution !== '-' && (
                  <span className="rounded px-2 py-0.5 text-xs" style={{ background: 'rgba(0,0,0,0.6)', color: '#cfd8e0' }}>
                    {channel.resolution} · 30fps
                  </span>
                )}
              </div>
              {/* 大画面时间戳 */}
              <div className="absolute top-3 right-3 rounded px-2 py-1 text-xs font-mono"
                style={{ background: 'rgba(0,0,0,0.6)', color: '#cfd8e0' }}
              >
                {new Date().toLocaleString('zh-CN', { hour12: false })}
              </div>
              {/* 告警闪烁框 */}
              {channel.status === 'alert' && (
                <div className="absolute inset-0 pointer-events-none border-2 border-red-500/50 rounded animate-pulse" />
              )}
            </div>

            {/* 播放控制栏 */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-t border-border bg-background/50">
              <button
                onClick={() => switchChannel('prev')}
                className="p-1.5 rounded hover:bg-muted transition-colors"
                title="上一个"
              >
                <SkipBack className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={() => setPlaying(!playing)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                style={{ background: playing ? 'rgba(0,212,170,0.15)' : undefined }}
                title={playing ? '暂停' : '播放'}
              >
                {playing ? <Pause className="w-5 h-5 text-primary" /> : <Play className="w-5 h-5 text-primary" />}
              </button>
              <button
                onClick={() => switchChannel('next')}
                className="p-1.5 rounded hover:bg-muted transition-colors"
                title="下一个"
              >
                <SkipForward className="w-4 h-4 text-muted-foreground" />
              </button>

              <div className="flex-1 mx-3">
                {/* 模拟进度条 */}
                <div className="relative h-1 rounded-full bg-muted">
                  <div className="absolute h-1 rounded-full" style={{ width: '85%', background: 'var(--zhfr-primary)' }} />
                  <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-primary bg-background"
                    style={{ left: 'calc(85% - 6px)' }}
                  />
                </div>
              </div>

              <span className="text-xs font-mono text-muted-foreground">42:18 / 50:00</span>

              <button
                onClick={() => setMuted(!muted)}
                className="p-1.5 rounded hover:bg-muted transition-colors"
                title={muted ? '取消静音' : '静音'}
              >
                {muted ? <VolumeX className="w-4 h-4 text-muted-foreground" /> : <Volume2 className="w-4 h-4 text-muted-foreground" />}
              </button>
              <button
                onClick={handleScreenshot}
                className="p-1.5 rounded hover:bg-muted transition-colors"
                title="截图"
              >
                <Download className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={handleDownload}
                className="px-2.5 py-1.5 rounded text-xs border border-border hover:border-primary hover:text-primary transition-colors"
              >
                下载录像
              </button>
            </div>
          </div>

          {/* 右侧：信息面板 */}
          <div className="w-[280px] border-l border-border flex flex-col overflow-y-auto">
            {/* 摄像头信息 */}
            <div className="p-4 border-b border-border">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Radio className="w-4 h-4 text-primary" />
                设备信息
              </h3>
              <dl className="flex flex-col gap-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">设备编号</dt>
                  <dd className="font-mono text-foreground">{channel.id.toUpperCase()}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">设备名称</dt>
                  <dd className="text-foreground">{channel.name}</dd>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <dt className="text-muted-foreground shrink-0">安装位置</dt>
                  <dd className="flex items-center gap-1 text-foreground text-right">
                    <MapPin className="w-3 h-3 text-primary shrink-0" />
                    {channel.location}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">画面类型</dt>
                  <dd className="text-foreground">{TYPE_LABEL[channel.type || 'normal']}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">分辨率</dt>
                  <dd className="font-mono text-foreground">{channel.resolution || '-'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">运行状态</dt>
                  <dd className="flex items-center gap-1.5" style={{ color: STATUS_COLOR[channel.status] }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_COLOR[channel.status] }} />
                    {STATUS_LABEL[channel.status]}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">码流</dt>
                  <dd className="font-mono text-foreground">H.265 · 4Mbps</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">存储</dt>
                  <dd className="font-mono text-foreground">30天循环</dd>
                </div>
              </dl>
            </div>

            {/* 告警记录 */}
            <div className="p-4 border-b border-border">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                告警记录
                {alertLog.length > 0 && (
                  <span className="text-xs font-normal text-muted-foreground">· {alertLog.length} 条</span>
                )}
              </h3>
              {alertLog.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-3">暂无告警记录</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {alertLog.map((log, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-muted">
                      <span className="w-2 h-2 rounded-full mt-1 shrink-0" style={{ background: LEVEL_COLOR[log.level] }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-foreground">{log.message}</div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {log.time}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* 通道列表 */}
            <div className="p-4 flex-1">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Camera className="w-4 h-4 text-primary" />
                通道切换
              </h3>
              <ul className="flex flex-col gap-1">
                {DEFAULT_CHANNELS.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => onSwitch(c.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                        c.id === channel.id
                          ? 'bg-primary/10 text-primary border border-primary/30'
                          : 'hover:bg-muted border border-transparent'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: STATUS_COLOR[c.status] }} />
                      <span className="flex-1 text-left truncate">{c.name}</span>
                      <span className="text-[10px] text-muted-foreground">{STATUS_LABEL[c.status]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface VideoMonitorProps {
  channels?: VideoChannel[];
  /** 显示列数：2x3 或 3x2 */
  cols?: 2 | 3;
  title?: string;
  className?: string;
}

export default function VideoMonitor({
  channels = DEFAULT_CHANNELS,
  cols = 2,
  title = '视频监控',
  className,
}: VideoMonitorProps) {
  const push = useToastStore((s) => s.push);
  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const muted = (id: string) => !!mutedMap[id];
  const toggleMute = (id: string) =>
    setMutedMap((m) => ({ ...m, [id]: !m[id] }));

  const onlineCount = channels.filter((c) => c.status !== 'offline').length;
  const alertCount = channels.filter((c) => c.status === 'alert').length;

  const gridClass = cols === 2 ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-3 gap-2';

  const selectedChannel = selectedId ? channels.find((c) => c.id === selectedId) : null;

  return (
    <div className={className}>
      <Panel
        title={
          <span className="flex items-center gap-2">
            <Camera className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
            {title}
            <span className="ml-2 text-xs font-normal" style={{ color: 'var(--zhfr-muted-foreground)' }}>
              · 在线 {onlineCount}/{channels.length}
            </span>
            {alertCount > 0 && (
              <span className="ml-1 text-xs font-normal flex items-center gap-1" style={{ color: '#ef4444' }}>
                · 告警 {alertCount}
                <AlertCircle className="w-3 h-3" />
              </span>
            )}
          </span>
        }
        bodyClassName="p-2"
      >
        <div className={gridClass}>
          {channels.map((c) => (
            <div key={c.id} className="relative">
              <VideoTile
                channel={c}
                muted={muted(c.id)}
                onClick={() => setSelectedId(c.id)}
              />
              {/* 左下角静音开关 */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMute(c.id);
                }}
                className="absolute bottom-1 left-1 w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/40"
                aria-label="切换声音"
              >
                {muted(c.id) ? <VolumeX className="w-2.5 h-2.5 text-muted-foreground" /> : <Volume2 className="w-2.5 h-2.5 text-muted-foreground" />}
              </button>
            </div>
          ))}
        </div>

        {/* 底部快捷操作 */}
        <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>
          <div className="flex items-center gap-2">
            <Activity className="w-3 h-3" />
            <span>{onlineCount} 路在线 · {channels.length - onlineCount} 路离线</span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => push('开启全屏巡航', 'info')}
              className="px-2 py-0.5 rounded border border-border hover:border-primary hover:text-foreground transition-colors"
            >
              巡航
            </button>
            <button
              onClick={() => push('全部静音', 'info')}
              className="px-2 py-0.5 rounded border border-border hover:border-primary hover:text-foreground transition-colors"
            >
              静音
            </button>
            <button
              onClick={() => push('画面已保存', 'success')}
              className="px-2 py-0.5 rounded border border-border hover:border-primary hover:text-foreground transition-colors"
            >
              截图
            </button>
          </div>
        </div>
      </Panel>

      {/* 视频详情模态框 */}
      {selectedChannel && (
        <VideoDetailModal
          channel={selectedChannel}
          onClose={() => setSelectedId(null)}
          onSwitch={(id) => setSelectedId(id)}
        />
      )}
    </div>
  );
}