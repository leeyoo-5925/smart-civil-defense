import { useState, useMemo, useCallback } from 'react';
import {
  ListOrdered,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Search,
  FileText,
  UserCheck,
  CalendarCheck,
  DollarSign,
  FolderKanban,
  Filter,
  Plus,
  XCircle,
  ThumbsUp,
  ArrowRight,
  Star,
  User,
} from 'lucide-react';
import {
  LEDGER_PROJECTS,
  CATEGORY_LABELS,
  STAGE_LABELS,
  STAGE_LIST,
  getApprovalFlow,
  getAcceptDims,
  ACCEPT_DIMS,
} from '@/data/mock/convertLedger';
import type { LedgerProject, LedgerStage } from '@/data/mock/convertLedger';
import { useToastStore } from '@/store/toastStore';

export default function ConvertLedger() {
  const push = useToastStore((s) => s.push);
  const [selectedId, setSelectedId] = useState<string>('L2');
  const [keyword, setKeyword] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<string>('all');

  // 统计
  const stats = useMemo(() => {
    const by: Record<string, number> = {};
    STAGE_LIST.forEach((s) => (by[s] = LEDGER_PROJECTS.filter((p) => p.stage === s).length));
    const totalInvest = LEDGER_PROJECTS.reduce((sum, p) => {
      const m = p.investment.match(/([\d.]+)/);
      return sum + (m ? Number(m[1]) : 0);
    }, 0);
    const done = (by.archived ?? 0) + (by.checking ?? 0) / 2;
    return {
      total: LEDGER_PROJECTS.length,
      byStage: by as Record<LedgerStage, number>,
      investTotal: totalInvest.toFixed(1),
      archived: by.archived ?? 0,
      inProgress: by.in_progress ?? 0,
      overdue: LEDGER_PROJECTS.filter(
        (p) => p.stage !== 'archived' && p.progress < 100 && new Date(p.deadline) < new Date('2026-09-04'),
      ).length,
      avgProgress: Math.round(LEDGER_PROJECTS.reduce((s, p) => s + p.progress, 0) / LEDGER_PROJECTS.length),
      done,
    };
  }, []);

  // 过滤
  const filtered = useMemo(() => {
    return LEDGER_PROJECTS.filter((p) => {
      if (keyword && !(p.name + p.code + p.project + p.leader).toLowerCase().includes(keyword.toLowerCase())) return false;
      if (stageFilter !== 'all' && p.stage !== stageFilter) return false;
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      return true;
    });
  }, [keyword, stageFilter, catFilter]);

  const selected = LEDGER_PROJECTS.find((p) => p.id === selectedId);
  const approvalFlow = selected ? getApprovalFlow(selected) : [];
  const acceptDims = selected ? getAcceptDims(selected) : null;

  const handleSelect = useCallback((p: LedgerProject) => {
    setSelectedId(p.id);
  }, []);

  // 审批推进（演示态：点击审批按钮推进阶段）
  const handleAdvance = useCallback(() => {
    if (!selected) return;
    const curStep = STAGE_LABELS[selected.stage].step;
    if (curStep >= 6) return;
    const nextStage = STAGE_LIST[curStep] ?? STAGE_LIST[curStep - 1];
    push(`项目「${selected.code}」阶段推进：${STAGE_LABELS[selected.stage].label} → ${STAGE_LABELS[nextStage].label}`, 'success');
  }, [selected, push]);

  return (
    <div className="cl-shell">
      {/* ===== 顶部 KPI ===== */}
      <section className="wo-kpi-row">
        {([
          { label: '项目总数', value: stats.total, unit: '项', icon: ListOrdered, color: 'var(--zhfr-primary)', sub: `投资总额 ￥${stats.investTotal} 万` },
          { label: '已归档', value: stats.archived, unit: '项', icon: CheckCircle2, color: 'var(--zhfr-state-success)', sub: `平均进度 ${stats.avgProgress}%` },
          { label: '实施中', value: stats.inProgress, unit: '项', icon: FolderKanban, color: '#8b5cf6' },
          { label: '待审批', value: (stats.byStage.declared ?? 0) + (stats.byStage.reviewing ?? 0), unit: '项', icon: Clock3, color: 'var(--zhfr-state-warning)' },
          { label: '接近逾期', value: stats.overdue, unit: '项', icon: AlertTriangle, color: 'var(--zhfr-state-error)' },
        ]).map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className="pa-kpi">
              <div className="lbl">
                <Icon className="w-3.5 h-3.5" style={{ color: k.color, display: 'inline', marginRight: 4 }} />
                {k.label}
              </div>
              <div className="val">{k.value}<span className="unit">{k.unit}</span></div>
              {'sub' in k && <div className="pa-kpi-sub">{k.sub}</div>}
            </div>
          );
        })}
      </section>

      {/* ===== 生命周期分布条 ===== */}
      <div className="cl-stage-bar">
        {STAGE_LIST.map((st) => {
          const info = STAGE_LABELS[st];
          const count = stats.byStage[st] ?? 0;
          const active = stageFilter === st;
          return (
            <button
              key={st}
              className={`cl-stage-step ${active ? 'active' : ''}`}
              onClick={() => setStageFilter(active ? 'all' : st)}
            >
              <div className="cl-stage-idx" style={{ background: active ? info.color : 'transparent', color: active ? '#fff' : info.color, borderColor: info.color }}>
                {info.step}
              </div>
              <div className="cl-stage-info">
                <div className="cl-stage-label" style={{ color: info.color }}>{info.label}</div>
                <div className="cl-stage-count">{count} 项</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ===== 工具栏 ===== */}
      <div className="cl-toolbar">
        <div className="cr-search">
          <Search className="w-3.5 h-3.5" />
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索编号 / 名称 / 工程 / 负责人" />
        </div>
        <div className="cl-filter-group">
          <span className="cl-filter-label"><Filter className="w-3 h-3" /> 类别</span>
          <button className={`cr-phase-tab ${catFilter === 'all' ? 'active' : ''}`} onClick={() => setCatFilter('all')}>全部</button>
          {Object.entries(CATEGORY_LABELS).map(([k, info]) => {
            const count = LEDGER_PROJECTS.filter((p) => p.category === k).length;
            return (
              <button
                key={k}
                className={`cr-phase-tab ${catFilter === k ? 'active' : ''}`}
                onClick={() => setCatFilter(k)}
                style={catFilter === k ? { borderColor: info.color, color: info.color } : {}}
              >{info.label} ({count})</button>
            );
          })}
        </div>
        <button
          className="pa-action-btn"
          onClick={() => push('已打开新建项目表单（演示）', 'info')}
        >
          <Plus className="w-3.5 h-3.5" /> 新建项目
        </button>
      </div>

      {/* ===== 主体：列表 + 详情 ===== */}
      <div className="cl-body">
        {/* 项目列表 */}
        <div className="cl-list">
          {filtered.length === 0 && <div className="cr-empty">无匹配项目</div>}
          {filtered.map((p) => {
            const stageInfo = STAGE_LABELS[p.stage];
            const catInfo = CATEGORY_LABELS[p.category];
            const isSel = p.id === selectedId;
            return (
              <div key={p.id} className={`cl-card ${isSel ? 'selected' : ''}`} onClick={() => handleSelect(p)}>
                <div className="cl-card-head">
                  <span className="cl-code">{p.code}</span>
                  <span className="cr-badge active" style={{ color: catInfo.color, borderColor: catInfo.color, background: `${catInfo.color}12` }}>{catInfo.label}</span>
                  <span className={`pa-status ${p.stage === 'archived' ? 'open' : p.stage === 'checking' ? 'maintenance' : p.stage === 'reviewing' ? 'maintenance' : p.stage === 'declared' ? 'closed' : ''}`}
                    style={p.stage === 'in_progress' ? { color: stageInfo.color, borderColor: stageInfo.color, background: `${stageInfo.color}12` } : undefined}
                  >
                    {stageInfo.label}
                  </span>
                </div>
                <div className="cl-card-name">{p.name}</div>
                <div className="cl-card-meta">
                  <span>{p.project}</span>
                  <span className="pa-sep" />
                  <span><User className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {p.leader}</span>
                  <span className="pa-sep" />
                  <span><DollarSign className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {p.investment}</span>
                </div>
                <div className="cl-card-progress">
                  <div className="cr-progress" style={{ flex: 1 }}>
                    <div className="cr-progress-fill"
                      style={{
                        width: `${p.progress}%`,
                        background: p.progress === 100 ? 'var(--zhfr-state-success)' : stageInfo.color,
                      }}
                    />
                  </div>
                  <span className="cl-progress-pct">{p.progress}%</span>
                  <span className="cl-deadline" title="完成期限">
                    <CalendarCheck className="w-2.5 h-2.5" /> {p.deadline}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 项目详情 */}
        <div className="cl-detail">
          {selected ? (() => {
            const stageInfo = STAGE_LABELS[selected.stage];
            const catInfo = CATEGORY_LABELS[selected.category];
            const curStep = stageInfo.step;
            return (
              <div className="csh-panel" style={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
                {/* 头部 */}
                <div className="cl-detail-head">
                  <div className="cl-detail-head-left">
                    <div className="cl-detail-toprow">
                      <span className="cl-code-lg">{selected.code}</span>
                      <span className="cr-badge active" style={{ color: catInfo.color, borderColor: catInfo.color, background: `${catInfo.color}12` }}>{catInfo.label}</span>
                      <span className="pa-status" style={{ color: stageInfo.color, borderColor: stageInfo.color, background: `${stageInfo.color}12` }}>{stageInfo.label}</span>
                    </div>
                    <h2 className="cl-detail-name">{selected.name}</h2>
                    <div className="cl-detail-sub">{selected.project} · 负责人 {selected.leader} · 投资 {selected.investment}</div>
                  </div>
                  <div className="cl-detail-head-right">
                    <div className="cl-accept-score">
                      {selected.acceptScore !== undefined ? (
                        <>
                          <div className="cl-score-val">{selected.acceptScore}</div>
                          <div className="cl-score-label">验收得分</div>
                        </>
                      ) : (
                        <>
                          <div className="cl-score-val" style={{ color: stageInfo.color }}>{selected.progress}%</div>
                          <div className="cl-score-label">实施进度</div>
                        </>
                      )}
                    </div>
                    <button
                      className="pa-action-btn"
                      onClick={handleAdvance}
                      disabled={curStep >= 6}
                      style={curStep >= 6 ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                    >
                      <ArrowRight className="w-3.5 h-3.5" /> 推进阶段
                    </button>
                  </div>
                </div>

                {/* 生命周期步骤条 */}
                <div className="cl-stage-timeline">
                  {STAGE_LIST.map((st, idx) => {
                    const info = STAGE_LABELS[st];
                    const reached = info.step <= curStep;
                    const isCurrent = info.step === curStep;
                    return (
                      <div key={st} className={`cl-ts-node ${reached ? 'reached' : ''} ${isCurrent ? 'current' : ''}`}>
                        <div className="cl-ts-dot" style={{ borderColor: info.color, background: reached ? info.color : 'transparent' }} />
                        <div className="cl-ts-label" style={{ color: reached ? info.color : 'var(--zhfr-muted-foreground)' }}>{info.label}</div>
                        {idx < STAGE_LIST.length - 1 && <div className="cl-ts-line" style={{ background: reached ? info.color : 'var(--zhfr-border)' }} />}
                      </div>
                    );
                  })}
                </div>

                {/* 滚动内容区 */}
                <div className="cl-detail-scroll">
                  {/* 项目概况 */}
                  <div className="cl-section">
                    <div className="csh-panel-title"><span className="bar" /> 项目概况</div>
                    <div className="pa-info-grid" style={{ gridTemplateColumns: '1fr 1fr', display: 'grid', gap: '6px 14px' }}>
                      <div className="pa-info-row"><span className="pa-info-label">项目编号</span><span className="pa-info-value">{selected.code}</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">所属工程</span><span className="pa-info-value">{selected.project}</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">投资额</span><span className="pa-info-value">{selected.investment}</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">实施进度</span><span className="pa-info-value">{selected.progress}%</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">申报日期</span><span className="pa-info-value">{selected.declareDate}</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">完成期限</span><span className="pa-info-value">{selected.deadline}</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">审批人</span><span className="pa-info-value">{selected.approver ?? '待审批'}</span></div>
                      <div className="pa-info-row"><span className="pa-info-label">实际完成</span><span className="pa-info-value">{selected.doneDate ?? '—'}</span></div>
                    </div>
                    <div className="cl-desc-block">
                      <FileText className="w-3 h-3" />
                      <span>{selected.desc}</span>
                      {selected.notes && (
                        <span className="cl-desc-note" style={{ marginLeft: 14 }}>
                          <AlertTriangle className="w-3 h-3" /> 备注：{selected.notes}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 审批流程 */}
                  <div className="cl-section">
                    <div className="csh-panel-title"><span className="bar" /> 审批流程</div>
                    <div className="cl-flow-list">
                      {approvalFlow.map((n, i) => (
                        <div key={i} className={`cl-flow-item ${n.passed ? 'ok' : n.time === '进行中' ? 'active' : 'fail'}`}>
                          <div className="cl-flow-icon">
                            {n.passed ? <ThumbsUp className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                          </div>
                          <div className="cl-flow-body">
                            <div className="cl-flow-head">
                              <span className="cl-flow-stage">{n.stage}</span>
                              <span className="cl-flow-time">{n.time}</span>
                            </div>
                            <div className="cl-flow-meta">
                              <UserCheck className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {n.actor}（{n.role}）
                            </div>
                            <div className="cl-flow-opinion">意见：{n.opinion}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 验收维度（若有） */}
                  {acceptDims && (
                    <div className="cl-section">
                      <div className="csh-panel-title"><span className="bar" /> 验收维度评分（5 项加权）</div>
                      <div className="cl-accept-grid">
                        {ACCEPT_DIMS.map((d) => {
                          const score = acceptDims[d.key];
                          return (
                            <div key={d.key} className="cl-accept-item">
                              <div className="cl-accept-head">
                                <span className="cl-accept-label">{d.label}</span>
                                <span className="cl-accept-w">权重 {d.weight}%</span>
                              </div>
                              <div className="cr-progress" style={{ height: 7 }}>
                                <div className="cr-progress-fill"
                                  style={{
                                    width: `${score}%`,
                                    background: score >= 90 ? 'var(--zhfr-state-success)' : score >= 75 ? 'var(--zhfr-primary)' : score >= 60 ? 'var(--zhfr-state-warning)' : 'var(--zhfr-state-error)',
                                  }}
                                />
                              </div>
                              <div className="cl-accept-score-row">
                                <span className="cl-accept-score-val">{score}</span>
                                <span className="cl-accept-stars">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className="w-3 h-3"
                                      style={{
                                        color: i < Math.round(score / 20) ? '#f59e0b' : 'var(--zhfr-border)',
                                        fill: i < Math.round(score / 20) ? '#f59e0b' : 'none',
                                      }}
                                    />
                                  ))}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })() : (
            <div className="csh-idle">选中左侧项目查看详情</div>
          )}
        </div>
      </div>
    </div>
  );
}
