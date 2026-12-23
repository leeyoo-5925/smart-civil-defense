import { useEffect, useState } from 'react';
import {
  Filter,
  Table as TableIcon,
  FileText,
  Clock,
  Zap,
  Users,
  User,
  Check,
  ChevronRight,
  Send,
  ShieldCheck,
  AlertTriangle,
  Download,
  Plus,
  X,
  Loader2,
} from 'lucide-react';
import {
  INITIAL_ALERTS,
  LEVEL_LABEL,
  LEVEL_COLOR,
  STATUS_LABEL,
  RECENT_ALERTS,
  STATUS_OPTIONS,
  ZONES,
  TIMELINE,
  STEP_FLOW,
  STAFF,
  ALERT_CURVE,
  DEVICE_INFO,
  NEW_ALERT_POOL,
  TODAY,
  PUSH_LABEL,
  STATUS_FLOW,
  ACTION_LOG,
  type AlertRow,
  type AlertLevel,
  type WorkStatus,
  type TimelineItem,
} from '@/data/mock/workorder';
import { useToastStore } from '@/store/toastStore';

export default function WorkOrder() {
  const [alerts, setAlerts] = useState<AlertRow[]>(INITIAL_ALERTS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ALERTS[0].id);
  const [levelFilter, setLevelFilter] = useState<AlertLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<WorkStatus | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('全部区域');
  const [keyword, setKeyword] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // 顶部 KPI 联动筛选（null=全部）
  const [activeKpi, setActiveKpi] = useState<null | 'today' | 'unhandled' | 'red'>(null);
  // 动态处置时间轴（随操作追加记录）
  const [timeline, setTimeline] = useState<TimelineItem[]>(TIMELINE);
  // 新建工单表单
  const [newType, setNewType] = useState('');
  const [newLevel, setNewLevel] = useState<AlertLevel>('blue');
  const [newZone, setNewZone] = useState(ZONES[0]);
  const [newDesc, setNewDesc] = useState('');
  const push = useToastStore((s) => s.push);

  // 模拟实时新预警（P-07：订阅 alert → toast + 表格自动插入首行）
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAlerts((prev) => {
        const seed = NEW_ALERT_POOL[Math.floor(Math.random() * NEW_ALERT_POOL.length)];
        const hh = String(new Date().getHours()).padStart(2, '0');
        const mm = String(new Date().getMinutes()).padStart(2, '0');
        const newAlert: AlertRow = {
          id: `l-${Date.now()}`,
          code: `AL-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${String(prev.length + 1).padStart(3, '0')}`,
          level: seed.level,
          type: seed.type,
          zone: seed.zone,
          time: `${TODAY} ${hh}:${mm}`,
          status: 'pending_dispatch',
          confidence: 90 + Math.floor(Math.random() * 9),
          metric: seed.metric,
          push: 'pending',
        };
        push(`${seed.level === 'red' ? '红色' : seed.level === 'orange' ? '橙色' : '蓝色'}预警：${seed.type}`, seed.level === 'red' ? 'error' : seed.level === 'orange' ? 'warn' : 'info');
        return [newAlert, ...prev].slice(0, 40);
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [push]);

  /** KPI 统计（P-07 顶部：今日新增/未处置/红色未处置/平均响应时长） */
  const kpiToday = alerts.filter((a) => a.time.startsWith(TODAY)).length;
  const kpiUnhandled = alerts.filter((a) => a.status !== 'closed').length;
  const kpiRedUnhandled = alerts.filter((a) => a.level === 'red' && a.status !== 'closed').length;
  const kpiRespond = (0.6 + (alerts.length % 5) * 0.1).toFixed(1);

  const filtered = alerts.filter((a) => {
    if (levelFilter !== 'all' && a.level !== levelFilter) return false;
    if (activeKpi === 'today' && !a.time.startsWith(TODAY)) return false;
    if (activeKpi === 'unhandled' && a.status === 'closed') return false;
    if (activeKpi === 'red' && !(a.level === 'red' && a.status !== 'closed')) return false;
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (zoneFilter !== '全部区域' && a.zone !== zoneFilter) return false;
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      return a.code.toLowerCase().includes(kw) || a.type.toLowerCase().includes(kw);
    }
    return true;
  });

  const selected = alerts.find((a) => a.id === selectedId) ?? alerts[0];

  const renderLevelBadge = (level: AlertLevel) => (
    <span
      className="monitor-badge"
      style={{
        background: `${LEVEL_COLOR[level]}26`,
        color: LEVEL_COLOR[level],
        borderColor: `${LEVEL_COLOR[level]}55`,
      }}
    >
      {LEVEL_LABEL[level]}
    </span>
  );

  /** 追加处置动态时间轴记录 */
  const appendLog = (title: string, desc: string) => {
    const now = new Date();
    const p = (n: number) => String(n).padStart(2, '0');
    const ts = `${TODAY} ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
    setTimeline((prev) => [
      ...prev.map((t) => (t.state === 'current' ? { ...t, state: 'completed' as const } : t)),
      { time: ts, title, desc, state: 'current' },
    ]);
  };

  /** 状态机流转：派发签收 / 处置反馈 / 验收闭环 */
  const transitionSelected = (label: string, next: WorkStatus, log: string) => {
    if (!selected) return;
    setAlerts((prev) => prev.map((a) => (a.id === selected.id ? { ...a, status: next } : a)));
    appendLog(label, log);
    push(`${label}成功：${selected.code} → ${STATUS_LABEL[next]}`, 'success');
  };

  /** 升级告警（提升级别为红色） */
  const escalateSelected = () => {
    if (!selected) return;
    setAlerts((prev) => prev.map((a) => (a.id === selected.id ? { ...a, level: 'red' } : a)));
    appendLog('升级告警', ACTION_LOG['升级告警']);
    push(`已将 ${selected.code} 升级为红色告警`, 'warn');
  };

  /** 标记误报（关闭工单） */
  const markFalse = () => {
    if (!selected) return;
    setAlerts((prev) => prev.map((a) => (a.id === selected.id ? { ...a, status: 'closed' } : a)));
    appendLog('标记误报', ACTION_LOG['标记误报']);
    push(`已将 ${selected.code} 判定为误报并关闭`, 'info');
  };

  const handleNewWorkOrder = () => {
    if (!newType.trim()) {
      push('请输入告警类型', 'warn');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      const newId = `A${String(alerts.length + 1).padStart(3, '0')}`;
      const newAlert: AlertRow = {
        id: newId,
        code: `AL${new Date().getFullYear()}${String(alerts.length + 1).padStart(4, '0')}`,
        level: newLevel,
        type: newType,
        zone: newZone,
        time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
        status: 'pending_accept',
        confidence: 95,
      };
      setAlerts((prev) => [newAlert, ...prev]);
      setSelectedId(newId);
      setSubmitting(false);
      setShowNewModal(false);
      setNewType('');
      setNewDesc('');
      setNewLevel('blue');
      setNewZone(ZONES[0]);
      push(`工单 ${newAlert.code} 已创建`, 'success');
    }, 1000);
  };

  const handleExport = () => {
    push('正在导出预警列表...', 'info');
    setTimeout(() => {
      push(`已导出 ${filtered.length} 条预警记录`, 'success');
    }, 800);
  };

  return (
    <div className="wo-shell">
      {/* 顶部 KPI 统计条（P-07：今日新增/未处置/红色未处置/平均响应时长，点击联动筛选） */}
      <section className="wo-kpi-row">
        {([
          { key: 'today' as const, label: '今日新增', value: kpiToday, unit: '条', cls: '' },
          { key: 'unhandled' as const, label: '未处置', value: kpiUnhandled, unit: '条', cls: '' },
          { key: 'red' as const, label: '红色未处置', value: kpiRedUnhandled, unit: '条', cls: ' red' },
          { key: null, label: '平均响应时长', value: kpiRespond, unit: 'min', cls: '' },
        ]).map((k) => {
          const isActive = activeKpi === k.key;
          const canFilter = k.key !== null;
          return (
            <button
              key={k.label}
              type="button"
              className={`wo-kpi${k.cls}`}
              onClick={() => {
                if (!canFilter) {
                  setActiveKpi(null);
                  push('已显示全部告警', 'info');
                  return;
                }
                setActiveKpi(isActive ? null : k.key);
                push(isActive ? '已显示全部告警' : `已筛选「${k.label}」`, 'info');
              }}
              style={{
                textAlign: 'left', cursor: canFilter ? 'pointer' : 'default',
                animation: isActive ? 'none' : undefined,
                ...(isActive
                  ? { borderColor: 'var(--zhfr-primary)', boxShadow: '0 0 0 1px rgba(0,212,255,0.4)' }
                  : {}),
              }}
            >
              <div className="lbl">{k.label}</div>
              <div className="val">{k.value}<span className="unit">{k.unit}</span></div>
            </button>
          );
        })}
      </section>

      {/* 左侧：筛选 + 最近告警 */}
      <aside className="wo-side">
        <div className="wo-panel">
          <div className="wo-panel-title">
            <span className="left">
              <span className="bar" />
              <Filter className="w-4 h-4" />
              预警分级
            </span>
            <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)' }}>{filtered.length} 条</span>
          </div>

          <div className="wo-level-grid">
            {(['red', 'orange', 'blue'] as AlertLevel[]).map((lv) => {
              const count = alerts.filter((a) => a.level === lv).length;
              const active = levelFilter === lv;
              return (
                <button
                  key={lv}
                  className={`wo-level-btn ${lv}`}
                  style={active ? { borderColor: LEVEL_COLOR[lv], background: `${LEVEL_COLOR[lv]}15` } : {}}
                  onClick={() => setLevelFilter(active ? 'all' : lv)}
                >
                  <span className="count">{count}</span>
                  <span className="lbl">{LEVEL_LABEL[lv]}</span>
                </button>
              );
            })}
          </div>

          <div className="wo-field">
            <label>工单状态</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as WorkStatus | 'all')}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="wo-field">
            <label>防护区域</label>
            <select value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)}>
              {ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          </div>

          <div className="wo-field">
            <label>搜索</label>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="告警编号 / 类型"
            />
          </div>
        </div>

        <div className="wo-panel">
          <div className="wo-panel-title">
            <span className="left">
              <span className="bar" />
              最近告警
            </span>
          </div>
          <div className="wo-recent-list">
            {RECENT_ALERTS.map((r, i) => (
              <div
                key={i}
                className={`wo-recent-item ${r.level}`}
                onClick={() => {
                  push(`查看：${r.title}`, 'info');
                }}
              >
                <div className="top">
                  {renderLevelBadge(r.level)}
                  <span className="mono" style={{ fontFamily: 'var(--zhfr-font-mono)', color: 'var(--zhfr-muted-foreground)', fontSize: 11 }}>
                    {r.time}
                  </span>
                </div>
                <div className="title">{r.title}</div>
                <div className="sub">{r.location}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* 中部：表格 + 详情 */}
      <section className="flex flex-col gap-4 min-w-0">
        <div className="wo-panel">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TableIcon className="w-4 h-4 text-primary" style={{ color: 'var(--zhfr-primary)' }} />
              <span className="font-semibold text-sm">预警数据</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="wo-action" style={{ width: 'auto', height: 32, padding: '0 12px' }} onClick={handleExport}>
                <Download className="w-3.5 h-3.5" /> 导出
              </button>
              <button className="wo-action primary" style={{ width: 'auto', height: 32, padding: '0 12px' }} onClick={() => setShowNewModal(true)}>
                <Plus className="w-3.5 h-3.5" /> 新建工单
              </button>
            </div>
          </div>
          <div className="wo-table-wrap">
            <table className="wo-table">
              <thead>
                <tr>
                  <th>告警编号</th>
                  <th>告警级别</th>
                  <th>告警类型</th>
                  <th>触发指标</th>
                  <th>防护区域</th>
                  <th>触发时间</th>
                  <th>当前状态</th>
                  <th>推送</th>
                  <th>AI置信度</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    className={a.id === selectedId ? 'active' : ''}
                    onClick={() => setSelectedId(a.id)}
                  >
                    <td className="mono">{a.code}</td>
                    <td>{renderLevelBadge(a.level)}</td>
                    <td>{a.type}</td>
                    <td>
                      <span className="mono" style={{ fontFamily: 'var(--zhfr-font-mono)', color: 'var(--zhfr-foreground)', fontSize: 12 }}>
                        {a.metric ?? '—'}
                      </span>
                    </td>
                    <td>{a.zone}</td>
                    <td className="mono">{a.time}</td>
                    <td>
                      <span className={`monitor-badge ${a.status === 'closed' ? 'success' : a.status === 'processing' ? 'info' : a.status === 'pending_sign' || a.status === 'pending_accept' ? 'warning' : 'error'}`}>
                        {STATUS_LABEL[a.status]}
                      </span>
                    </td>
                    <td>
                      <span
                        className="mono"
                        style={{
                          fontFamily: 'var(--zhfr-font-mono)', fontSize: 11,
                          color: a.push === 'pending' ? 'var(--zhfr-state-error)' : 'var(--zhfr-state-success)',
                        }}
                      >
                        {a.push ? PUSH_LABEL[a.push] : '—'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--zhfr-primary)', fontWeight: 600, fontFamily: 'var(--zhfr-font-mono)' }}>
                      {a.confidence}%
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', color: 'var(--zhfr-muted-foreground)', padding: '24px' }}>
                      无匹配告警
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="wo-panel">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" style={{ color: 'var(--zhfr-primary)' }} />
              <span className="font-semibold text-sm">
                告警详情 — {selected?.type}
              </span>
            </div>
            <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)', fontFamily: 'var(--zhfr-font-mono)' }}>
              工单号：WO-{selected?.code.slice(3) ?? ''}
            </span>
          </div>

          {/* 参数曲线 + 设备信息 */}
          <div className="wo-detail-grid">
            <div className="wo-sub-card">
              <h3>触发参数曲线</h3>
              <div className="relative w-full" style={{ height: 140 }}>
                <svg viewBox="0 0 560 160" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
                  {/* 阈值线 */}
                  <line
                    x1="0" y1={ALERT_CURVE.thresholdY}
                    x2="560" y2={ALERT_CURVE.thresholdY}
                    stroke="var(--zhfr-state-error)" strokeWidth="1" strokeDasharray="4 4" opacity="0.8"
                  />
                  <text x="460" y={ALERT_CURVE.thresholdY - 8} fill="var(--zhfr-state-error)" fontSize="10">
                    阈值 50ppm
                  </text>
                  {/* 曲线 */}
                  <polyline
                    fill="none"
                    stroke="var(--zhfr-primary)"
                    strokeWidth="2"
                    points={ALERT_CURVE.points.map((p) => `${p.x},${p.y}`).join(' ')}
                  />
                  {/* 触发点 */}
                  <circle
                    cx={ALERT_CURVE.points[ALERT_CURVE.triggerIndex].x}
                    cy={ALERT_CURVE.points[ALERT_CURVE.triggerIndex].y}
                    r="5"
                    fill="var(--zhfr-background)"
                    stroke="var(--zhfr-state-error)"
                    strokeWidth="2"
                  />
                  <text x="380" y="50" fill="var(--zhfr-primary)" fontSize="10">
                    触发点 50ppm
                  </text>
                  {/* X 轴刻度 */}
                  {[20, 260, 480].map((x, i) => (
                    <text key={i} x={x} y="152" fill="var(--zhfr-muted-foreground)" fontSize="10">
                      {['14:20', '16:50', '17:03'][i]}
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            <div className="wo-sub-card">
              <h3>关联设备信息</h3>
              <div className="wo-device-grid">
                <div>
                  <p className="lbl">设备ID</p>
                  <p className="val mono">{DEVICE_INFO.id}</p>
                </div>
                <div>
                  <p className="lbl">设备状态</p>
                  <p className="val flex items-center gap-1" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span
                      style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: 'var(--zhfr-state-success)', display: 'inline-block',
                      }}
                    />
                    在线
                  </p>
                </div>
                <div>
                  <p className="lbl">安装位置</p>
                  <p className="val">{DEVICE_INFO.location}</p>
                </div>
                <div>
                  <p className="lbl">最近维护</p>
                  <p className="val">{DEVICE_INFO.lastMaintain}</p>
                </div>
              </div>
            </div>
          </div>

          {/* AI 风险归因 */}
          <div className="wo-sub-card wo-ai-card" style={{ marginTop: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--zhfr-foreground)' }}>
              AI 风险归因
            </h3>
            <p>
              烟雾浓度超过阈值 <span style={{ color: 'var(--zhfr-primary)', fontWeight: 700, fontFamily: 'var(--zhfr-font-mono)' }}>87%</span>，判定为火灾风险触发，已排除误报。建议立即派发处置工单并通知现场值守人员核实。
            </p>
          </div>

          {/* 处置流程步骤条 */}
          <div className="wo-sub-card" style={{ marginTop: 12 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--zhfr-foreground)' }}>
              处置流程
            </h3>
            <div className="wo-step-flow">
              {STEP_FLOW.map((step, i) => {
                const st = selected.status;
                const idx = ['pending_dispatch', 'pending_sign', 'processing', 'pending_accept', 'closed'].indexOf(st);
                const state = i < idx ? 'done' : i === idx ? 'current' : 'todo';
                return (
                  <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span className={`wo-step ${state}`}>
                      {state === 'done' && <Check className="w-3 h-3" />}
                      {step.label}
                    </span>
                    {i < STEP_FLOW.length - 1 && <ChevronRight className="w-4 h-4 wo-step-arrow" />}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 右侧：时间轴 + 操作 + 人员 */}
      <aside className="wo-side">
        <div className="wo-panel">
          <div className="wo-panel-title">
            <span className="left">
              <span className="bar" />
              <Clock className="w-4 h-4" />
              处置时间轴
            </span>
          </div>
          <div className="wo-timeline">
            {timeline.map((t, i) => (
              <div key={i} className={`wo-timeline-item ${t.state}`}>
                <p className="title">{t.title}</p>
                <p className="time">{t.time}</p>
                {t.desc && t.desc !== '—' && <p className="desc">{t.desc}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="wo-panel">
          <div className="wo-panel-title">
            <span className="left">
              <span className="bar" />
              <Zap className="w-4 h-4" />
              处置操作
            </span>
            <span className="text-xs" style={{ color: 'var(--zhfr-muted-foreground)', fontFamily: 'var(--zhfr-font-mono)' }}>
              当前：{STATUS_LABEL[selected?.status ?? 'pending_dispatch']}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {STATUS_FLOW.map((f) => {
              const enabled = !!selected && f.from.includes(selected.status);
              return (
                <button
                  key={f.label}
                  className={`wo-action ${enabled ? 'primary' : ''}`}
                  disabled={!enabled}
                  style={{ opacity: enabled ? 1 : 0.4, cursor: enabled ? 'pointer' : 'not-allowed' }}
                  onClick={() => {
                    const fl = STATUS_FLOW.find((x) => x.label === f.label)!;
                    transitionSelected(f.label, fl.next, ACTION_LOG[f.label]);
                  }}
                >
                  <Send className="w-4 h-4" /> {f.label}
                </button>
              );
            })}
            <button className="wo-action danger" onClick={escalateSelected} style={{ opacity: 1, cursor: 'pointer' }}>
              <AlertTriangle className="w-4 h-4" /> 升级告警
            </button>
            <button className="wo-action" onClick={markFalse} style={{ cursor: 'pointer' }}>
              <ShieldCheck className="w-4 h-4" /> 标记误报
            </button>
          </div>
        </div>

        <div className="wo-panel">
          <div className="wo-panel-title">
            <span className="left">
              <span className="bar" />
              <Users className="w-4 h-4" />
              处置人员
            </span>
          </div>
          <div className="wo-staff-list">
            {STAFF.map((s, i) => (
              <div key={i} className={`wo-staff ${s.status === 'standby' ? 'standby' : ''}`}>
                <div className="avatar">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="name">{s.name}</p>
                  <p className="role">{s.role} · {s.status === 'active' ? '待签收' : s.status === 'standby' ? '待命' : '离线'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* 新建工单弹窗 */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={() => !submitting && setShowNewModal(false)}
        >
          <div
            className="rounded-xl border bg-card shadow-2xl"
            style={{
              width: 480,
              maxWidth: '90vw',
              borderColor: 'var(--zhfr-border)',
              background: 'var(--zhfr-card)',
              animation: 'page-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" style={{ color: 'var(--zhfr-primary)' }} />
                <span className="text-base font-semibold">新建工单</span>
              </div>
              <button
                onClick={() => !submitting && setShowNewModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
                style={{ color: 'var(--zhfr-muted-foreground)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="p-5 flex flex-col gap-4">
              <div className="wo-field">
                <label>告警类型 *</label>
                <input
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  placeholder="如：烟雾报警、温湿度异常..."
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="wo-field">
                  <label>告警级别</label>
                  <div className="flex gap-2">
                    {(['red', 'orange', 'blue'] as AlertLevel[]).map((lv) => (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setNewLevel(lv)}
                        className="px-3 py-1.5 rounded-md text-xs border transition-all"
                        style={newLevel === lv ? {
                          borderColor: LEVEL_COLOR[lv],
                          background: `${LEVEL_COLOR[lv]}15`,
                          color: LEVEL_COLOR[lv],
                        } : {
                          borderColor: 'var(--zhfr-border)',
                          background: 'var(--zhfr-input)',
                          color: 'var(--zhfr-muted-foreground)',
                        }}
                      >
                        {LEVEL_LABEL[lv]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="wo-field">
                  <label>防护区域</label>
                  <select value={newZone} onChange={(e) => setNewZone(e.target.value)}>
                    {ZONES.map((z) => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="wo-field">
                <label>描述</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="请输入工单描述..."
                />
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
              <button
                className="wo-action"
                style={{ width: 'auto', height: 36, padding: '0 16px' }}
                onClick={() => !submitting && setShowNewModal(false)}
                disabled={submitting}
              >
                取消
              </button>
              <button
                className="wo-action primary"
                style={{ width: 'auto', height: 36, padding: '0 16px' }}
                onClick={handleNewWorkOrder}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    创建中...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    创建工单
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
