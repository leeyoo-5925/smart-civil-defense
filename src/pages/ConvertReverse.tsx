import { useState, useMemo, useCallback } from 'react';
import {
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Clock,
  Loader2,
  DoorClosed,
  Wind,
  Zap,
  Radio,
  Cctv,
  Package,
  Search,
  ChevronRight,
} from 'lucide-react';
import {
  REVERSE_PHASE_MAP,
  REVERSE_FLOW,
  REVERSE_PROJECTS,
  RESET_CHECKS,
  RESOURCE_RETURNS,
  CATEGORY_MAP,
} from '@/data/mock/convertReverse';
import type { ReversePhase, ResetCheckItem } from '@/data/mock/convertReverse';
import { useToastStore } from '@/store/toastStore';

const PROJECT_STATUS_MAP: Record<string, { label: string; cls: string }> = {
  done: { label: '已完成', cls: 'cr-badge done' },
  in_progress: { label: '进行中', cls: 'cr-badge active' },
  pending: { label: '待执行', cls: 'cr-badge pending' },
  overdue: { label: '超期', cls: 'cr-badge overdue' },
};

const CATEGORY_ICONS: Record<string, typeof DoorClosed> = {
  door: DoorClosed,
  ventilation: Wind,
  power: Zap,
  comm: Radio,
  monitor: Cctv,
};

const RETURN_STATUS_MAP: Record<string, { label: string; cls: string }> = {
  done: { label: '已归库', cls: 'cr-badge done' },
  partial: { label: '部分', cls: 'cr-badge active' },
  pending: { label: '待归库', cls: 'cr-badge pending' },
};

const ALL_PHASES: ReversePhase[] = ['standby', 'init', 'reset', 'return', 'restore', 'done'];

export default function ConvertReverse() {
  const push = useToastStore((s) => s.push);
  const [activeTab, setActiveTab] = useState<'projects' | 'checks' | 'returns'>('projects');
  const [keyword, setKeyword] = useState('');
  const [activePhase, setActivePhase] = useState<string>('all');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [checks, setChecks] = useState<ResetCheckItem[]>(RESET_CHECKS);

  // 统计
  const stats = useMemo(() => ({
    total: REVERSE_PROJECTS.length,
    done: REVERSE_PROJECTS.filter((p) => p.status === 'done').length,
    active: REVERSE_PROJECTS.filter((p) => p.status === 'in_progress').length,
    overdue: REVERSE_PROJECTS.filter((p) => p.status === 'overdue').length,
    checksDone: checks.filter((c) => c.status === 'done').length,
    checksIssue: checks.filter((c) => c.status === 'issue').length,
    returnsDone: RESOURCE_RETURNS.filter((r) => r.status === 'done').length,
    returnsPending: RESOURCE_RETURNS.filter((r) => r.status === 'pending').length,
  }), [checks]);

  // 过滤项目
  const filteredProjects = useMemo(() => {
    return REVERSE_PROJECTS.filter((p) => {
      if (keyword && !p.name.toLowerCase().includes(keyword.toLowerCase())) return false;
      if (activePhase !== 'all' && p.phase !== activePhase) return false;
      return true;
    });
  }, [keyword, activePhase]);

  // 过滤检查项
  const filteredChecks = useMemo(() => {
    return checks.filter((c) => {
      if (activeCategory !== 'all' && c.category !== activeCategory) return false;
      if (keyword && !c.name.toLowerCase().includes(keyword.toLowerCase())) return false;
      return true;
    });
  }, [checks, activeCategory, keyword]);

  // 按阶段分组项目
  const phaseGroups = useMemo(() => {
    const groups: Record<string, typeof REVERSE_PROJECTS> = {};
    filteredProjects.forEach((p) => {
      if (!groups[p.phase]) groups[p.phase] = [];
      groups[p.phase].push(p);
    });
    return groups;
  }, [filteredProjects]);

  const handleToggleCheck = useCallback((id: string) => {
    setChecks((prev) => prev.map((c) => {
      if (c.id !== id) return c;
      const next = c.status === 'done' ? 'pending' : c.status === 'pending' ? 'done' : 'done';
      if (next === 'done') push(`检查项「${c.name}」已标记完成`, 'success');
      return { ...c, status: next };
    }));
  }, [push]);

  return (
    <div className="cr-shell">
      {/* 顶部 KPI */}
      <section className="wo-kpi-row">
        {([
          { label: '逆转换项目', value: stats.total, unit: '项', icon: RotateCcw, color: 'var(--zhfr-primary)' },
          { label: '已完成', value: stats.done, unit: '项', icon: CheckCircle, color: 'var(--zhfr-state-success)' },
          { label: '进行中', value: stats.active, unit: '项', icon: Loader2, color: 'var(--zhfr-state-warning)' },
          { label: '超期', value: stats.overdue, unit: '项', icon: AlertTriangle, color: 'var(--zhfr-state-error)' },
        ]).map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className="wo-kpi">
              <div className="lbl">
                <Icon className="w-3.5 h-3.5" style={{ color: k.color, display: 'inline', marginRight: 4 }} />
                {k.label}
              </div>
              <div className="val">{k.value}<span className="unit">{k.unit}</span></div>
            </div>
          );
        })}
      </section>

      {/* 逆转换流程进度条 */}
      <section className="cr-flow">
        {REVERSE_FLOW.map((step, idx) => {
          const info = REVERSE_PHASE_MAP[step.key];
          const stepProjects = REVERSE_PROJECTS.filter((p) => p.phase === step.key);
          const allDone = stepProjects.length > 0 && stepProjects.every((p) => p.status === 'done');
          const hasActive = stepProjects.some((p) => p.status === 'in_progress' || p.status === 'overdue');
          return (
            <div key={step.key} className={`cr-flow-step ${allDone ? 'done' : hasActive ? 'active' : ''}`}>
              <div className="cr-flow-idx" style={{ borderColor: info.color, color: info.color }}>{idx + 1}</div>
              <div className="cr-flow-info">
                <div className="cr-flow-label" style={{ color: info.color }}>{info.label}</div>
                <div className="cr-flow-desc">{info.desc}</div>
                <div className="cr-flow-meta">
                  <span><Clock className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {step.duration} min</span>
                  <span>{stepProjects.length} 项</span>
                </div>
              </div>
              {idx < REVERSE_FLOW.length - 1 && <ChevronRight className="cr-flow-arrow" />}
            </div>
          );
        })}
      </section>

      {/* Tab 切换 + 搜索 */}
      <div className="cr-tabbar">
        <div className="cr-tabs">
          {([
            { key: 'projects' as const, label: '逆转换项目', count: stats.total },
            { key: 'checks' as const, label: '设备复位检查', count: checks.length },
            { key: 'returns' as const, label: '物资归库', count: RESOURCE_RETURNS.length },
          ]).map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`cr-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.key); setKeyword(''); setActivePhase('all'); setActiveCategory('all'); }}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
        <div className="cr-search">
          <Search className="w-3.5 h-3.5" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索..."
          />
        </div>
      </div>

      {/* 内容区域 */}
      <div className="cr-content">
        {/* ===== 项目列表 ===== */}
        {activeTab === 'projects' && (
          <>
            <div className="cr-filter-row">
              <button
                className={`cr-phase-tab ${activePhase === 'all' ? 'active' : ''}`}
                onClick={() => setActivePhase('all')}
              >全部</button>
              {ALL_PHASES.map((ph) => {
                const info = REVERSE_PHASE_MAP[ph];
                const count = REVERSE_PROJECTS.filter((p) => p.phase === ph).length;
                if (count === 0) return null;
                return (
                  <button
                    key={ph}
                    className={`cr-phase-tab ${activePhase === ph ? 'active' : ''}`}
                    onClick={() => setActivePhase(ph)}
                    style={activePhase === ph ? { borderColor: info.color, color: info.color } : {}}
                  >
                    {info.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="cr-project-list">
              {filteredProjects.length === 0 && (
                <div className="cr-empty">无匹配项目</div>
              )}
              {Object.entries(phaseGroups).map(([ph, items]) => {
                const info = REVERSE_PHASE_MAP[ph as ReversePhase];
                return (
                  <div key={ph} className="cr-phase-group">
                    <div className="cr-group-head" style={{ borderLeftColor: info.color }}>
                      <span style={{ color: info.color }}>{info.label}</span>
                      <span className="cr-group-count">{items.length} 项</span>
                    </div>
                    {items.map((proj) => {
                      const statusInfo = PROJECT_STATUS_MAP[proj.status];
                      return (
                        <div key={proj.id} className="cr-project-item">
                          <div className="cr-project-main">
                            <div className="cr-project-name">{proj.name}</div>
                            <div className="cr-project-meta">
                              <span>{proj.special}</span>
                              <span className="cr-sep" />
                              <span>{proj.leader}</span>
                              <span className="cr-sep" />
                              <span>截止 {proj.deadline}</span>
                            </div>
                          </div>
                          <div className="cr-project-right">
                            <div className="cr-progress">
                              <div className="cr-progress-fill" style={{
                                width: `${proj.progress}%`,
                                background: proj.status === 'overdue' ? 'var(--zhfr-state-error)' : proj.progress === 100 ? 'var(--zhfr-state-success)' : 'var(--zhfr-primary)',
                              }} />
                            </div>
                            <span className="cr-progress-pct">{proj.progress}%</span>
                            <span className={statusInfo.cls}>{statusInfo.label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ===== 设备复位检查 ===== */}
        {activeTab === 'checks' && (
          <>
            <div className="cr-filter-row">
              <button
                className={`cr-phase-tab ${activeCategory === 'all' ? 'active' : ''}`}
                onClick={() => setActiveCategory('all')}
              >全部</button>
              {Object.entries(CATEGORY_MAP).map(([key, info]) => {
                const count = checks.filter((c) => c.category === key).length;
                return (
                  <button
                    key={key}
                    className={`cr-phase-tab ${activeCategory === key ? 'active' : ''}`}
                    onClick={() => setActiveCategory(key)}
                    style={activeCategory === key ? { borderColor: info.color, color: info.color } : {}}
                  >
                    {info.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* 检查统计条 */}
            <div className="cr-check-stats">
              <span className="cr-check-stat done"><CheckCircle className="w-3.5 h-3.5" /> 已完成 {stats.checksDone}</span>
              <span className="cr-check-stat pending"><Clock className="w-3.5 h-3.5" /> 待检查 {checks.length - stats.checksDone - stats.checksIssue}</span>
              <span className="cr-check-stat issue"><AlertCircle className="w-3.5 h-3.5" /> 异常 {stats.checksIssue}</span>
            </div>

            <div className="cr-check-list">
              {filteredChecks.map((chk) => {
                const catInfo = CATEGORY_MAP[chk.category];
                const Icon = CATEGORY_ICONS[chk.category];
                const isDone = chk.status === 'done';
                const isIssue = chk.status === 'issue';
                return (
                  <div key={chk.id} className={`cr-check-item ${chk.status}`}>
                    <button
                      className="cr-check-toggle"
                      onClick={() => handleToggleCheck(chk.id)}
                    >
                      {isDone ? <CheckCircle className="w-5 h-5" style={{ color: 'var(--zhfr-state-success)' }} />
                        : isIssue ? <AlertCircle className="w-5 h-5" style={{ color: 'var(--zhfr-state-error)' }} />
                        : <div className="cr-check-empty" />}
                    </button>
                    <div className="cr-check-icon" style={{ color: catInfo.color }}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="cr-check-body">
                      <div className="cr-check-name">{chk.name}</div>
                      <div className="cr-check-meta">
                        <span>{chk.project}</span>
                        <span className="cr-sep" />
                        <span>{catInfo.label}</span>
                        <span className="cr-sep" />
                        <span>{chk.operator}</span>
                      </div>
                      {chk.remark && <div className="cr-check-remark"><AlertTriangle className="w-3 h-3" /> {chk.remark}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ===== 物资归库 ===== */}
        {activeTab === 'returns' && (
          <div className="cr-return-list">
            {RESOURCE_RETURNS.map((rv) => {
              const statusInfo = RETURN_STATUS_MAP[rv.status];
              const pct = rv.status === 'done' ? 100 : rv.status === 'partial' ? 50 : 0;
              return (
                <div key={rv.id} className="cr-return-item">
                  <div className="cr-return-icon">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="cr-return-main">
                    <div className="cr-return-name">{rv.name}</div>
                    <div className="cr-return-meta">
                      <span>{rv.project}</span>
                      <span className="cr-sep" />
                      <span>{rv.handler}</span>
                    </div>
                  </div>
                  <div className="cr-return-amount">
                    <div className="cr-return-amount-text">
                      <span className="cr-return-returned">{rv.returned}</span>
                      <span className="cr-return-total"> / {rv.amount}</span>
                    </div>
                    <div className="cr-return-bar">
                      <div className="cr-return-bar-fill" style={{
                        width: `${pct}%`,
                        background: rv.status === 'done' ? 'var(--zhfr-state-success)' : rv.status === 'partial' ? 'var(--zhfr-state-warning)' : 'var(--zhfr-border)',
                      }} />
                    </div>
                  </div>
                  <span className={statusInfo.cls}>{statusInfo.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
