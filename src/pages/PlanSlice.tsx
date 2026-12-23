import { useState, useMemo, useCallback } from 'react';
import {
  Scissors,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Clock,
  Loader2,
  Upload,
  Edit3,
  Save,
  X,
  Zap,
  ListChecks,
  Users,
  Package,
  RefreshCw,
  FileText,
} from 'lucide-react';
import {
  SLICE_PLANS,
  SLICE_ITEMS,
  ELEMENT_LABELS,
  ELEMENT_COLORS,
  QA_DIMENSIONS,
} from '@/data/mock/planSlice';
import type { SlicePlan, SliceStatus, SliceItem, ElementType } from '@/data/mock/planSlice';
import { useToastStore } from '@/store/toastStore';

const ELEMENT_ICONS: Record<ElementType, typeof Zap> = {
  trigger: Zap,
  action: ListChecks,
  role: Users,
  resource: Package,
  deadline: Clock,
};

const STATUS_MAP: Record<SliceStatus, { label: string; cls: string }> = {
  pending: { label: '待切片', cls: 'ps-badge pending' },
  slicing: { label: '切片中', cls: 'ps-badge slicing' },
  qa_pending: { label: '待质检', cls: 'ps-badge qa-pending' },
  qa_pass: { label: '质检通过', cls: 'ps-badge qa-pass' },
  qa_fail: { label: '质检不通过', cls: 'ps-badge qa-fail' },
  published: { label: '已发布', cls: 'ps-badge published' },
};

const QA_ICON = {
  pass: { icon: CheckCircle, color: 'var(--zhfr-state-success)' },
  warn: { icon: AlertTriangle, color: 'var(--zhfr-state-warning)' },
  fail: { icon: AlertCircle, color: 'var(--zhfr-state-error)' },
};

const ALL_ELEMENTS: ElementType[] = ['trigger', 'action', 'role', 'resource', 'deadline'];

export default function PlanSlice() {
  const push = useToastStore((s) => s.push);
  const [plans, setPlans] = useState<SlicePlan[]>(SLICE_PLANS);
  const [statusFilter, setStatusFilter] = useState<'all' | SliceStatus>('all');
  const [keyword, setKeyword] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    SLICE_PLANS.find((p) => p.status === 'qa_pending')?.id ?? SLICE_PLANS[0].id,
  );
  const [activeElement, setActiveElement] = useState<ElementType | 'all'>('all');
  const [editMode, setEditMode] = useState(false);
  const [sliceItems, setSliceItems] = useState<SliceItem[]>(SLICE_ITEMS);
  const [editingId, setEditingId] = useState<string | null>(null);

  // KPI
  const kpi = useMemo(() => {
    const pending = plans.filter((p) => p.status === 'pending' || p.status === 'slicing').length;
    const published = plans.filter((p) => p.status === 'published').length;
    const qaPassed = plans.filter((p) => p.status === 'qa_pass' || p.status === 'published').length;
    const totalQa = plans.filter((p) => p.qaScore != null).length;
    const passRate = totalQa > 0 ? Math.round((qaPassed / totalQa) * 100) : 0;
    return { pending, published, passRate };
  }, [plans]);

  // 过滤预案列表
  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (keyword && !p.name.toLowerCase().includes(keyword.toLowerCase())) return false;
      return true;
    });
  }, [plans, statusFilter, keyword]);

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  // 按要素分组切片
  const groupedItems = useMemo(() => {
    const groups: Record<ElementType, SliceItem[]> = {
      trigger: [], action: [], role: [], resource: [], deadline: [],
    };
    sliceItems.forEach((it) => {
      if (activeElement === 'all' || it.type === activeElement) {
        groups[it.type].push(it);
      }
    });
    return groups;
  }, [sliceItems, activeElement]);

  // 每个要素的切片数（不受 activeElement 筛选影响）
  const elementCounts = useMemo(() => {
    const counts: Record<ElementType, number> = { trigger: 0, action: 0, role: 0, resource: 0, deadline: 0 };
    sliceItems.forEach((it) => counts[it.type]++);
    return counts;
  }, [sliceItems]);

  // 质检问题数
  const qaIssueCount = useMemo(() =>
    sliceItems.filter((it) => it.qaStatus !== 'pass').length,
  [sliceItems]);

  // KPI 点击筛选
  const handleKpiClick = useCallback((filter: 'all' | SliceStatus, label: string) => {
    setStatusFilter(filter);
    push(`已筛选「${label}」`, 'info');
  }, [push]);

  // 模拟切片
  const handleStartSlice = useCallback(() => {
    if (!selectedPlan) return;
    setPlans((prev) => prev.map((p) =>
      p.id === selectedPlan.id ? { ...p, status: 'slicing', progress: 15 } : p,
    ));
    push(`「${selectedPlan.name}」开始切片`, 'info');

    let prog = 15;
    const timer = window.setInterval(() => {
      prog += 20 + Math.random() * 10;
      setPlans((prev) => prev.map((p) =>
        p.id === selectedPlan.id ? { ...p, progress: Math.min(100, Math.round(prog)) } : p,
      ));
      if (prog >= 100) {
        window.clearInterval(timer);
        setPlans((prev) => prev.map((p) =>
          p.id === selectedPlan.id
            ? { ...p, status: 'qa_pending', progress: 100, sliceCount: 14, qaScore: 82, qaIssues: 2 }
            : p,
        ));
        push(`「${selectedPlan.name}」切片完成，等待质检`, 'success');
      }
    }, 800);
  }, [selectedPlan, push]);

  // 质检通过 → 发布
  const handlePublish = useCallback(() => {
    if (!selectedPlan) return;
    setPlans((prev) => prev.map((p) =>
      p.id === selectedPlan.id ? { ...p, status: 'published' } : p,
    ));
    push(`「${selectedPlan.name}」已发布装载入四级体系`, 'success');
  }, [selectedPlan, push]);

  // 重新质检
  const handleReqa = useCallback(() => {
    if (!selectedPlan) return;
    push(`「${selectedPlan.name}」重新质检中`, 'info');
    setTimeout(() => {
      push(`质检完成，评分 ${selectedPlan.qaScore ?? 85} 分`, 'success');
    }, 1200);
  }, [selectedPlan, push]);

  // 保存修订
  const handleSaveSlice = useCallback((id: string, content: string) => {
    setSliceItems((prev) => prev.map((it) =>
      it.id === id ? { ...it, content, qaStatus: 'pass' as const, qaNote: undefined } : it,
    ));
    setEditingId(null);
    push('切片内容已修订，质检状态已更新', 'success');
  }, [push]);

  const canSlice = selectedPlan?.status === 'pending';
  const canPublish = selectedPlan?.status === 'qa_pass';
  const showWorkbench = selectedPlan && ['qa_pending', 'qa_pass', 'qa_fail', 'published'].includes(selectedPlan.status);

  return (
    <div className="ps-shell">
      {/* 顶部 KPI */}
      <section className="wo-kpi-row ps-kpi-row">
        {([
          { key: 'pending', label: '待切片', value: kpi.pending, unit: '份', filter: 'pending' as const, icon: Clock, color: 'var(--zhfr-state-warning)' },
          { key: 'published', label: '已发布', value: kpi.published, unit: '份', filter: 'published' as const, icon: CheckCircle, color: 'var(--zhfr-state-success)' },
          { key: 'passRate', label: '质检通过率', value: kpi.passRate, unit: '%', filter: null, icon: Scissors, color: 'var(--zhfr-primary)' },
        ]).map((k) => {
          const isActive = statusFilter === k.filter;
          const Icon = k.icon;
          return (
            <button
              key={k.key}
              type="button"
              className="wo-kpi"
              style={{
                textAlign: 'left',
                cursor: k.filter ? 'pointer' : 'default',
                ...(isActive ? { borderColor: 'var(--zhfr-primary)', boxShadow: '0 0 0 1px rgba(0,212,255,0.4)' } : {}),
              }}
              onClick={() => k.filter && handleKpiClick(k.filter, k.label)}
            >
              <div className="lbl">
                <Icon className="w-3.5 h-3.5" style={{ color: k.color, display: 'inline', marginRight: 4 }} />
                {k.label}
              </div>
              <div className="val">{k.value}<span className="unit">{k.unit}</span></div>
            </button>
          );
        })}
      </section>

      {/* 主体两列 */}
      <div className="ps-body">
        {/* ========== 左列：预案列表 ========== */}
        <aside className="ps-panel ps-files-panel">
          <div className="ps-panel-head">
            <span className="ps-panel-title">
              <span className="bar" />
              预案列表
            </span>
            <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
              {filteredPlans.length} / {plans.length}
            </span>
          </div>

          <div className="ps-filter">
            <div className="ps-filter-tabs">
              {([
                { key: 'all' as const, label: '全部' },
                { key: 'pending' as const, label: '待切片' },
                { key: 'slicing' as const, label: '切片中' },
                { key: 'qa_pending' as const, label: '待质检' },
                { key: 'qa_pass' as const, label: '质检通过' },
                { key: 'qa_fail' as const, label: '不通过' },
                { key: 'published' as const, label: '已发布' },
              ]).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`ps-filter-tab ${statusFilter === f.key ? 'active' : ''}`}
                  onClick={() => setStatusFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="ps-filter-search">
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索预案名..."
              />
            </div>
          </div>

          <ul className="ps-plan-list">
            {filteredPlans.length === 0 && (
              <li className="ps-empty">未找到匹配的预案</li>
            )}
            {filteredPlans.map((plan) => (
              <li
                key={plan.id}
                className={`ps-plan-item ${selectedPlanId === plan.id ? 'selected' : ''}`}
                onClick={() => { setSelectedPlanId(plan.id); setEditMode(false); }}
              >
                <div className="ps-plan-icon">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="ps-plan-body">
                  <div className="ps-plan-name" title={plan.name}>{plan.name}</div>
                  <div className="ps-plan-meta">
                    {plan.sliceCount != null && <span>{plan.sliceCount} 切片</span>}
                    {plan.qaScore != null && <span>质检 {plan.qaScore}分</span>}
                    {plan.qaIssues != null && plan.qaIssues > 0 && (
                      <span style={{ color: 'var(--zhfr-state-warning)' }}>{plan.qaIssues} 问题</span>
                    )}
                    <span>{plan.updateTime}</span>
                  </div>
                  {plan.status === 'slicing' && plan.progress != null && (
                    <div className="ps-plan-progress">
                      <div className="ps-plan-progress-fill" style={{ width: `${plan.progress}%` }} />
                    </div>
                  )}
                </div>
                <span className={STATUS_MAP[plan.status].cls}>
                  {STATUS_MAP[plan.status].label}
                </span>
              </li>
            ))}
          </ul>
        </aside>

        {/* ========== 右列：切片工作台 ========== */}
        <section className="ps-panel ps-work-panel">
          <div className="ps-panel-head">
            <span className="ps-panel-title">
              <span className="bar" />
              切片工作台
            </span>
            {selectedPlan && (
              <div className="ps-work-actions">
                {canSlice && (
                  <button className="ps-action-btn primary" onClick={handleStartSlice}>
                    <Scissors className="w-3.5 h-3.5" /> 开始切片
                  </button>
                )}
                {showWorkbench && !editMode && (
                  <button className="ps-action-btn" onClick={() => setEditMode(true)}>
                    <Edit3 className="w-3.5 h-3.5" /> 修订
                  </button>
                )}
                {editMode && (
                  <>
                    <button className="ps-action-btn save" onClick={() => { setEditMode(false); setEditingId(null); push('修订已保存', 'success'); }}>
                      <Save className="w-3.5 h-3.5" /> 保存
                    </button>
                    <button className="ps-action-btn" onClick={() => { setEditMode(false); setEditingId(null); }}>
                      <X className="w-3.5 h-3.5" /> 取消
                    </button>
                  </>
                )}
                {selectedPlan.status === 'qa_pending' || selectedPlan.status === 'qa_fail' ? (
                  <button className="ps-action-btn" onClick={handleReqa}>
                    <RefreshCw className="w-3.5 h-3.5" /> 重新质检
                  </button>
                ) : null}
                {canPublish && (
                  <button className="ps-action-btn confirm" onClick={handlePublish}>
                    <Upload className="w-3.5 h-3.5" /> 发布装载
                  </button>
                )}
              </div>
            )}
          </div>

          {selectedPlan ? (
            <div className="ps-work-body">
              {/* 预案信息条 */}
              <div className="ps-info-bar">
                <span className="ps-info-name">{selectedPlan.name}</span>
                <span className="ps-info-meta">
                  来源：{selectedPlan.source}
                  {selectedPlan.sliceCount != null && (<><span className="ps-info-sep" />{selectedPlan.sliceCount} 个切片</>)}
                  {selectedPlan.qaScore != null && (<><span className="ps-info-sep" />质检 <b style={{ color: selectedPlan.qaScore >= 80 ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-warning)' }}>{selectedPlan.qaScore}</b> 分</>)}
                  {qaIssueCount > 0 && (<><span className="ps-info-sep" /><span style={{ color: 'var(--zhfr-state-warning)' }}>{qaIssueCount} 项需修订</span></>)}
                </span>
              </div>

              {/* 切片中进度 */}
              {selectedPlan.status === 'slicing' && (
                <div className="ps-slicing-state">
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--zhfr-primary)' }} />
                  <div className="ps-slicing-text">
                    <div className="ps-slicing-label">五要素自动切片中...</div>
                    <div className="ps-slicing-desc">NLP 引擎正在抽取触发条件/处置步骤/责任岗位/资源需求/时限要求</div>
                  </div>
                  <div className="ps-slicing-pct">{selectedPlan.progress ?? 0}%</div>
                </div>
              )}

              {/* 待切片状态 */}
              {selectedPlan.status === 'pending' && (
                <div className="ps-idle-state">
                  <Scissors className="w-8 h-8" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                  <div className="ps-idle-title">预案待切片</div>
                  <div className="ps-idle-desc">点击「开始切片」启动五要素自动抽取</div>
                </div>
              )}

              {/* 工作台主区域 */}
              {showWorkbench && (
                <>
                  {/* 要素标签栏 */}
                  <div className="ps-elem-tabs">
                    <button
                      type="button"
                      className={`ps-elem-tab ${activeElement === 'all' ? 'active' : ''}`}
                      onClick={() => setActiveElement('all')}
                    >
                      全部 ({sliceItems.length})
                    </button>
                    {ALL_ELEMENTS.map((el) => {
                      const Icon = ELEMENT_ICONS[el];
                      return (
                        <button
                          key={el}
                          type="button"
                          className={`ps-elem-tab ${activeElement === el ? 'active' : ''}`}
                          onClick={() => setActiveElement(el)}
                          style={activeElement === el ? { borderColor: ELEMENT_COLORS[el], color: ELEMENT_COLORS[el] } : {}}
                        >
                          <Icon className="w-3 h-3" style={{ color: ELEMENT_COLORS[el] }} />
                          {ELEMENT_LABELS[el]} ({elementCounts[el]})
                        </button>
                      );
                    })}
                  </div>

                  {/* 质检评分概览 */}
                  <div className="ps-qa-overview">
                    {QA_DIMENSIONS.map((dim) => {
                      const pass = dim.score >= dim.threshold;
                      return (
                        <div key={dim.key} className={`ps-qa-dim ${pass ? 'pass' : 'fail'}`}>
                          <div className="ps-qa-dim-head">
                            <span className="ps-qa-dim-label">{dim.label}</span>
                            <span className="ps-qa-dim-score" style={{ color: pass ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)' }}>
                              {dim.score}
                            </span>
                          </div>
                          <div className="ps-qa-dim-bar">
                            <div
                              className="ps-qa-dim-fill"
                              style={{
                                width: `${dim.score}%`,
                                background: pass ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)',
                              }}
                            />
                          </div>
                          <div className="ps-qa-dim-desc">{dim.desc} · 阈值 {dim.threshold}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 切片列表 */}
                  <div className="ps-slice-list">
                    {ALL_ELEMENTS.flatMap((el) => groupedItems[el]).length === 0 && (
                      <div className="ps-empty-slice">该要素暂无切片</div>
                    )}
                    {ALL_ELEMENTS.flatMap((el) =>
                      groupedItems[el].map((item) => {
                        const Icon = ELEMENT_ICONS[item.type];
                        const QaIcon = QA_ICON[item.qaStatus].icon;
                        const qaColor = QA_ICON[item.qaStatus].color;
                        const isEditing = editMode && editingId === item.id;
                        return (
                          <div key={item.id} className={`ps-slice-card ${item.qaStatus !== 'pass' ? 'has-issue' : ''}`}>
                            <div className="ps-slice-head" style={{ borderLeftColor: ELEMENT_COLORS[item.type] }}>
                              <span className="ps-slice-type" style={{ color: ELEMENT_COLORS[item.type] }}>
                                <Icon className="w-3.5 h-3.5" />
                                {ELEMENT_LABELS[item.type]}
                              </span>
                              <span className="ps-slice-src">{item.sourceChapter}</span>
                              <span className="ps-slice-conf">{item.confidence}%</span>
                              <QaIcon className="w-3.5 h-3.5" style={{ color: qaColor }} />
                            </div>
                            {isEditing ? (
                              <div className="ps-slice-edit">
                                <textarea
                                  defaultValue={item.content}
                                  autoFocus
                                  rows={2}
                                />
                                <div className="ps-slice-edit-actions">
                                  <button className="ps-action-btn save" onClick={() => {
                                    const ta = document.querySelector(`.ps-slice-card[data-id="${item.id}"] textarea`) as HTMLTextAreaElement | null;
                                    handleSaveSlice(item.id, ta?.value ?? item.content);
                                  }}>
                                    <Save className="w-3 h-3" /> 保存
                                  </button>
                                  <button className="ps-action-btn" onClick={() => setEditingId(null)}>
                                    <X className="w-3 h-3" /> 取消
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="ps-slice-content" onClick={() => editMode && setEditingId(item.id)}>
                                {item.content}
                                {editMode && <Edit3 className="w-3 h-3 ps-slice-edit-icon" />}
                              </div>
                            )}
                            {item.qaNote && (
                              <div className="ps-slice-qa-note" style={{ color: qaColor }}>
                                <AlertTriangle className="w-3 h-3" />
                                {item.qaNote}
                              </div>
                            )}
                          </div>
                        );
                      }),
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="ps-idle-state">
              <FileText className="w-8 h-8" style={{ color: 'var(--zhfr-muted-foreground)' }} />
              <div className="ps-idle-title">请选择预案</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
