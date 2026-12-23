import { useState, useMemo, useCallback } from 'react';
import {
  Building2,
  AlertTriangle,
  ShieldAlert,
  Users,
  Search,
  FileSearch,
  Activity,
  Bot,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCheck,
  Zap,
  PlayCircle,
  BookmarkCheck,
  Share2,
  Layers,
  Database,
  Dot,
  ChevronRight,
} from 'lucide-react';
import {
  DOMAIN_SUMMARIES,
  DATA_CHANNELS,
  CHANNEL_STATUS,
  FUSE_EVENTS,
  EVENT_KIND_META,
  EVENT_LEVEL_META,
  AI_SUGGESTIONS,
  THRESHOLD_METRICS,
  FUSION_MODES,
} from '@/data/mock/fuse';
import type { EventKind, FusionMode, AiSuggestion } from '@/data/mock/fuse';
import { useToastStore } from '@/store/toastStore';

const DOMAIN_ICONS: Record<string, typeof Building2> = {
  engineer: Building2,
  alert: AlertTriangle,
  plan: FileSearch,
  convert: ShieldAlert,
  public: Users,
};

const TREND_ICONS: Record<string, typeof TrendingUp> = {
  up: TrendingUp,
  down: TrendingDown,
  flat: Minus,
};

export default function Fuse() {
  const push = useToastStore((s) => s.push);
  const [mode, setMode] = useState<FusionMode>('peacetime');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [keyword, setKeyword] = useState('');
  const [eventFilterKind, setEventFilterKind] = useState<EventKind | 'all'>('all');
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<string>(AI_SUGGESTIONS[0].id);

  // 事件过滤
  const filteredEvents = useMemo(() => {
    return FUSE_EVENTS.filter((e) => {
      if (eventFilterKind !== 'all' && e.kind !== eventFilterKind) return false;
      if (keyword && !(e.title + e.detail + e.relatedDomain).toLowerCase().includes(keyword.toLowerCase())) return false;
      return true;
    });
  }, [eventFilterKind, keyword]);

  const selectedSuggestion = AI_SUGGESTIONS.find((a) => a.id === selectedSuggestionId) ?? AI_SUGGESTIONS[0];

  const handleClickDomain = useCallback((key: string) => {
    setSelectedDomain((prev) => (prev === key ? 'all' : key));
    const info = DOMAIN_SUMMARIES.find((d) => d.key === key);
    if (info) push(`融合视图聚焦：${info.label}`, 'info');
  }, [push]);

  const handleAcceptSuggestion = useCallback((s: AiSuggestion) => {
    push(`已采纳 AI 建议「${s.id}」：动作已派发至指挥中心待确认`, 'success');
  }, [push]);

  const impactMap = { low: '低影响', medium: '中影响', high: '高影响' } as const;
  const impactColorMap = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

  // 模式信息
  const modeInfo = FUSION_MODES[mode];

  return (
    <div className="fu-shell">
      {/* ===== 顶部摘要卡 ===== */}
      <section className="fu-domains">
        {DOMAIN_SUMMARIES.map((d) => {
          const Icon = DOMAIN_ICONS[d.key] ?? Building2;
          const selected = selectedDomain === d.key;
          return (
            <div
              key={d.key}
              className={`fu-domain-card ${selected ? 'selected' : ''}`}
              onClick={() => handleClickDomain(d.key)}
              style={selected ? { borderColor: d.color, boxShadow: `0 0 0 1px ${d.color}40` } : {}}
            >
              <div className="fu-domain-head">
                <div className="fu-domain-icon" style={{ background: `${d.color}18`, color: d.color }}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="fu-domain-label">{d.label}</span>
                {selected && <CheckCircle2 className="w-3 h-3" style={{ color: d.color }} />}
              </div>
              <div className="fu-domain-metrics">
                {d.metrics.map((m, i) => {
                  const TIcon = TREND_ICONS[m.trend ?? 'flat'];
                  const trendColor =
                    m.trend === 'up' ? 'var(--zhfr-state-success)' :
                    m.trend === 'down' ? 'var(--zhfr-state-error)' : 'var(--zhfr-muted-foreground)';
                  return (
                    <div key={i} className="fu-domain-metric">
                      <div className="fu-domain-metric-label">{m.label}</div>
                      <div className="fu-domain-metric-val">
                        <span className="fu-domain-metric-value">{m.value}</span>
                        {m.delta && (
                          <span className="fu-domain-metric-delta" style={{ color: trendColor }}>
                            <TIcon className="w-2.5 h-2.5" /> {m.delta}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* 模式切换 */}
        <div className="fu-mode-card" style={{ borderColor: modeInfo.color }}>
          <div className="fu-mode-title" style={{ color: modeInfo.color }}>
            <Layers className="w-3.5 h-3.5" /> 态势模式
          </div>
          <div className="fu-mode-switch">
            {(Object.keys(FUSION_MODES) as FusionMode[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`fu-mode-btn ${mode === k ? 'active' : ''}`}
                onClick={() => {
                  setMode(k);
                  push(`态势模式切换为「${FUSION_MODES[k].label}」`, 'info');
                }}
                style={mode === k ? { background: FUSION_MODES[k].color, borderColor: FUSION_MODES[k].color } : {}}
              >
                {FUSION_MODES[k].label}
              </button>
            ))}
          </div>
          <div className="fu-mode-desc">{modeInfo.desc}</div>
          {mode === 'war' && (
            <div className="fu-mode-warn">
              <AlertTriangle className="w-3 h-3" /> 当前为 **战时融合** 模式，关键事件已进入自动派发流程。
            </div>
          )}
        </div>
      </section>

      {/* ===== 工具栏 ===== */}
      <div className="fu-toolbar">
        <div className="fu-event-kinds">
          <button
            className={`fu-kind-btn ${eventFilterKind === 'all' ? 'active' : ''}`}
            onClick={() => setEventFilterKind('all')}
          >全部事件 ({FUSE_EVENTS.length})</button>
          {(Object.keys(EVENT_KIND_META) as EventKind[]).map((k) => {
            const info = EVENT_KIND_META[k];
            const count = FUSE_EVENTS.filter((e) => e.kind === k).length;
            return (
              <button
                key={k}
                className={`fu-kind-btn ${eventFilterKind === k ? 'active' : ''}`}
                onClick={() => setEventFilterKind(k)}
                style={eventFilterKind === k ? { borderColor: info.color, color: info.color } : {}}
              >
                <Dot className="w-3 h-3" style={{ color: info.color }} />
                {info.label} ({count})
              </button>
            );
          })}
        </div>
        <div className="cr-search">
          <Search className="w-3.5 h-3.5" />
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索事件/告警/建议内容..." />
        </div>
      </div>

      {/* ===== 主体 3 列布局 ===== */}
      <div className="fu-body">
        {/* 左列：多源接入 */}
        <aside className="fu-channels csh-panel">
          <div className="csh-panel-head">
            <span className="csh-panel-title"><span className="bar" /> 多源接入态势</span>
            <span className="fu-channels-summary">
              {DATA_CHANNELS.filter((c) => c.status === 'online').length}/{DATA_CHANNELS.length} 在线
            </span>
          </div>
          <div className="fu-channels-body">
            {DATA_CHANNELS.map((c) => {
              const info = CHANNEL_STATUS[c.status];
              return (
                <div key={c.id} className={`fu-channel ${info.cls}`}>
                  <div className="fu-channel-head">
                    <div className={`fu-channel-dot ${info.cls}`} style={{ background: info.color }} />
                    <span className="fu-channel-name">{c.name}</span>
                    <span style={{ color: info.color, borderColor: info.color, background: `${info.color}12` }} className="pa-status">
                      {info.label}
                    </span>
                  </div>
                  <div className="fu-channel-meta">
                    <span><Database className="w-2.5 h-2.5" /> {c.domain}</span>
                    <span className="pa-sep" />
                    <span><Activity className="w-2.5 h-2.5" /> {c.tps}</span>
                    <span className="pa-sep" />
                    <span><Clock className="w-2.5 h-2.5" /> {c.latency} ms</span>
                  </div>
                  <div className="fu-channel-meta">
                    <span style={{ color: 'var(--zhfr-muted-foreground)' }}>{c.provider}</span>
                    <span style={{ marginLeft: 'auto', fontFamily: 'var(--zhfr-font-mono)', fontSize: 10, color: 'var(--zhfr-muted-foreground)' }}>{c.lastPacket}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* 中列：跨域事件流 */}
        <section className="fu-events csh-panel">
          <div className="csh-panel-head">
            <span className="csh-panel-title"><span className="bar" /> 跨域融合事件流（监测 → 预警 → 工单 → 预案 → AI）</span>
            <span className="fu-channels-summary">
              {filteredEvents.length} 条 · 进行中 {filteredEvents.filter((e) => e.isActive).length}
            </span>
          </div>
          <div className="fu-events-body">
            {filteredEvents.length === 0 && <div className="cr-empty">无匹配事件</div>}
            <div className="fu-events-timeline">
              {filteredEvents.map((e, idx) => {
                const kindInfo = EVENT_KIND_META[e.kind];
                const lvlInfo = EVENT_LEVEL_META[e.level];
                const showConnector = idx < filteredEvents.length - 1;
                const relatedLabel = e.relatedTo && e.relatedTo.length > 0;
                return (
                  <div key={e.id} className={`fu-event ${e.isActive ? 'active' : ''}`} style={{ borderLeftColor: kindInfo.color }}>
                    <div className="fu-event-head">
                      <span className="fu-event-time">{e.time}</span>
                      <span className="fu-event-kind" style={{ color: kindInfo.color, borderColor: kindInfo.color }}>{kindInfo.label}</span>
                      <span className="fu-event-level" style={{ color: lvlInfo.color, borderColor: lvlInfo.color }}>
                        {e.isActive && <Zap className="w-2.5 h-2.5" />} {lvlInfo.label}
                      </span>
                      <span className="fu-event-domain">{e.relatedDomain}</span>
                    </div>
                    <div className="fu-event-title">{e.title}</div>
                    <div className="fu-event-detail">{e.detail}</div>
                    {relatedLabel && (
                      <div className="fu-event-related">
                        <Share2 className="w-2.5 h-2.5" />
                        <span>关联事件：</span>
                        {e.relatedTo!.map((rid) => {
                          const r = FUSE_EVENTS.find((x) => x.id === rid);
                          if (!r) return null;
                          const rInfo = EVENT_KIND_META[r.kind];
                          return (
                            <span key={rid} className="fu-event-rel-chip" style={{ color: rInfo.color, borderColor: `${rInfo.color}50` }}>
                              {rInfo.label} · {r.title.slice(0, 16)}{r.title.length > 16 ? '…' : ''}
                              <ChevronRight className="w-2.5 h-2.5" />
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {showConnector && <div className="fu-event-line" style={{ background: kindInfo.color + '50' }} />}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 右列：AI建议 + 指标阈值 */}
        <aside className="fu-right-col">
          {/* AI建议 */}
          <div className="csh-panel fu-ai">
            <div className="csh-panel-head">
              <span className="csh-panel-title"><span className="bar" /> AI 融合处置建议</span>
              <span className="fu-bot-tag"><Bot className="w-3 h-3" /> AI v3</span>
            </div>

            <div className="fu-ai-choices">
              {AI_SUGGESTIONS.map((a, i) => (
                <button
                  key={a.id}
                  className={`fu-ai-choice ${selectedSuggestionId === a.id ? 'active' : ''}`}
                  onClick={() => setSelectedSuggestionId(a.id)}
                >
                  <span className="fu-ai-choice-idx">{String(i + 1).padStart(2, '0')}</span>
                  <div className="fu-ai-choice-body">
                    <div className="fu-ai-choice-title">{a.scenario}</div>
                    <div className="fu-ai-choice-sub">置信度 {a.confidence}% · {a.similarCases} 案例</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="fu-ai-detail">
              <div className="fu-ai-scenario">{selectedSuggestion.scenario}</div>
              <div className="fu-ai-action">
                <Bot className="w-3.5 h-3.5" /> {selectedSuggestion.action}
              </div>
              <div className="fu-ai-meta">
                <div className="fu-ai-meta-item">
                  <span className="fu-ai-meta-label">置信度</span>
                  <div className="fu-confidence-bar">
                    <div className="fu-confidence-fill" style={{
                      width: `${selectedSuggestion.confidence}%`,
                      background: selectedSuggestion.confidence >= 90 ? '#10b981' : selectedSuggestion.confidence >= 70 ? '#00d4ff' : '#f59e0b',
                    }} />
                  </div>
                  <span className="fu-ai-mono">{selectedSuggestion.confidence}%</span>
                </div>
                <div className="fu-ai-meta-item">
                  <span className="fu-ai-meta-label">预计耗时</span>
                  <span className="fu-ai-mono">{selectedSuggestion.estimatedDuration}</span>
                </div>
                <div className="fu-ai-meta-item">
                  <span className="fu-ai-meta-label">影响范围</span>
                  <span style={{ color: impactColorMap[selectedSuggestion.impact] }}>{impactMap[selectedSuggestion.impact]}</span>
                </div>
                <div className="fu-ai-meta-item">
                  <span className="fu-ai-meta-label">相似案例</span>
                  <span className="fu-ai-mono">{selectedSuggestion.similarCases} 件</span>
                </div>
              </div>
              <div className="fu-ai-steps">
                <div className="fu-ai-steps-title">分步处置建议</div>
                <ol>
                  {selectedSuggestion.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="fu-ai-ops">
                <button className="pa-action-btn" onClick={() => handleAcceptSuggestion(selectedSuggestion)}>
                  <CheckCheck className="w-3.5 h-3.5" /> 采纳并派发
                </button>
                <button className="pa-action-btn" onClick={() => push('已保存为候选方案', 'info')}>
                  <BookmarkCheck className="w-3.5 h-3.5" /> 保存候选
                </button>
                <button className="pa-action-btn" onClick={() => push('已请求 AI 重新推演（演示）', 'info')}>
                  <PlayCircle className="w-3.5 h-3.5" /> 重新推演
                </button>
              </div>
            </div>
          </div>

          {/* 指标阈值对比 */}
          <div className="csh-panel fu-kpi">
            <div className="csh-panel-head">
              <span className="csh-panel-title"><span className="bar" /> 关键指标阈值对比</span>
              <span className="pa-kpi-sub">按 {modeInfo.label} 阈值</span>
            </div>
            <div className="fu-kpi-body">
              {THRESHOLD_METRICS.map((t) => {
                const actualState = t.value < t.warnAt ? 'warn' : t.value < t.errorAt ? 'error' : t.value > 100 ? 'warn' : 'ok';
                const barColor = actualState === 'ok' ? '#10b981' : actualState === 'warn' ? '#f59e0b' : '#ef4444';
                const displayValue = Math.min(110, Math.max(0, t.value));
                return (
                  <div key={t.key} className="fu-kpi-item">
                    <div className="fu-kpi-head">
                      <div className="fu-kpi-label">
                        <span className="fu-kpi-name">{t.label}</span>
                        <span className="fu-kpi-domain">{t.domain}</span>
                      </div>
                      <span className={`fu-kpi-value ${actualState}`}>{t.value}{t.unit}</span>
                    </div>
                    <div className="fu-kpi-bar-wrap">
                      {/* 阈值线 */}
                      <div className="fu-kpi-thresh warn" style={{ left: `${t.warnAt}%` }} title={`警告阈值 ${t.warnAt}${t.unit}`} />
                      <div className="fu-kpi-thresh error" style={{ left: `${t.errorAt}%` }} title={`严重阈值 ${t.errorAt}${t.unit}`} />
                      <div className="fu-kpi-bar">
                        <div className="fu-kpi-fill" style={{
                          width: `${displayValue}%`,
                          background: `linear-gradient(90deg, ${barColor}, ${barColor}cc)`,
                        }} />
                      </div>
                    </div>
                    <div className="fu-kpi-thresh-labels">
                      <span>0</span>
                      <span className="warn-th">警告 {t.warnAt}</span>
                      <span className="err-th">严重 {t.errorAt}</span>
                      <span>100</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}