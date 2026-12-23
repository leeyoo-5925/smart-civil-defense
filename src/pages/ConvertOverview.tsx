import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  ArrowRightLeft,
  AlertTriangle,
  CheckCircle,
  Loader2,
  ChevronRight,
  RotateCcw,
  Zap,
  FileText,
  Building2,
  Timer,
} from 'lucide-react';
import {
  CONVERT_STATE_MAP,
  PHASE_DEFS,
  CONVERT_SPECIALS,
  CONVERT_PROJECTS,
  REVERT_ITEMS,
} from '@/data/mock/convertOverview';
import type { ConvertState, PhaseDef } from '@/data/mock/convertOverview';
import { useToastStore } from '@/store/toastStore';

const SPECIAL_STATUS_MAP: Record<string, { label: string; cls: string }> = {
  ready: { label: '就绪', cls: 'cv-badge ready' },
  draft: { label: '草稿', cls: 'cv-badge draft' },
  reviewing: { label: '评审中', cls: 'cv-badge reviewing' },
};

const PROJECT_STATUS_MAP: Record<string, { label: string; cls: string }> = {
  done: { label: '已完成', cls: 'cv-badge ready' },
  in_progress: { label: '进行中', cls: 'cv-badge slicing' },
  planning: { label: '规划中', cls: 'cv-badge draft' },
  overdue: { label: '超期', cls: 'cv-badge qa-fail' },
};

const REVERT_STATUS_MAP: Record<string, { label: string; cls: string }> = {
  done: { label: '已恢复', cls: 'cv-badge ready' },
  in_progress: { label: '恢复中', cls: 'cv-badge slicing' },
  pending: { label: '待恢复', cls: 'cv-badge draft' },
};

export default function ConvertOverview() {
  const push = useToastStore((s) => s.push);
  const [convertState, setConvertState] = useState<ConvertState>('peacetime');
  const [phases, setPhases] = useState<PhaseDef[]>(PHASE_DEFS);
  const [showConfirm, setShowConfirm] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [activePhaseIdx, setActivePhaseIdx] = useState<number>(-1);
  const timerRef = useRef<number | null>(null);

  // 倒计时模拟
  useEffect(() => {
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, []);

  const startConvert = useCallback(() => {
    setShowConfirm(false);
    setConvertState('converting');
    setCountdown(48 * 60); // 48分钟总倒计时（30+15+3）
    setActivePhaseIdx(0);
    push('平战转换已启动，三阶段倒计时开始', 'success');

    // 模拟阶段推进
    let sec = 48 * 60;
    timerRef.current = window.setInterval(() => {
      sec -= 10;
      setCountdown(sec);

      // 阶段切换
      if (sec <= 18 * 60 && sec > 3 * 60 && activePhaseIdxRef.current < 1) {
        activePhaseIdxRef.current = 1;
        setActivePhaseIdx(1);
        setPhases((prev) => prev.map((p, i) => i === 0 ? { ...p, status: 'done', done: p.tasks } : i === 1 ? { ...p, status: 'active' } : p));
        push('阶段一（早期转换 30min）完成，进入阶段二', 'info');
      }
      if (sec <= 3 * 60 && sec > 0 && activePhaseIdxRef.current < 2) {
        activePhaseIdxRef.current = 2;
        setActivePhaseIdx(2);
        setPhases((prev) => prev.map((p, i) => i <= 1 ? { ...p, status: 'done', done: p.tasks } : i === 2 ? { ...p, status: 'active' } : p));
        push('阶段二（中期转换 15min）完成，进入阶段三', 'info');
      }
      if (sec <= 0) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setConvertState('wartime');
        setPhases((prev) => prev.map((p) => ({ ...p, status: 'done', done: p.tasks })));
        setActivePhaseIdx(-1);
        setCountdown(null);
        push('三阶段转换全部完成，已进入战时状态', 'warn');
      }
    }, 10000); // 每10秒减10秒（加速模拟）
  }, [push]);

  const activePhaseIdxRef = useRef(activePhaseIdx);
  activePhaseIdxRef.current = activePhaseIdx;

  const startRevert = useCallback(() => {
    setConvertState('reverting');
    push('逆转换已启动，开始战后恢复', 'info');
    setTimeout(() => {
      setConvertState('peacetime');
      setPhases(PHASE_DEFS.map((p) => ({ ...p, status: 'todo', done: 0 })));
      push('逆转换完成，已恢复平时状态', 'success');
    }, 3000);
  }, [push]);

  // 格式化倒计时
  const fmtCountdown = useMemo(() => {
    if (countdown == null) return null;
    const m = Math.floor(countdown / 60);
    const s = countdown % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [countdown]);

  const stateInfo = CONVERT_STATE_MAP[convertState];

  return (
    <div className="cv-shell">
      {/* 顶部状态条 + KPI */}
      <section className="cv-topbar">
        <div className="cv-state-banner" style={{ background: stateInfo.bg, borderColor: stateInfo.color }}>
          <div className="cv-state-left">
            <ShieldCheck className="w-5 h-5" style={{ color: stateInfo.color }} />
            <span className="cv-state-label" style={{ color: stateInfo.color }}>
              当前状态：{stateInfo.label}
            </span>
            {fmtCountdown && (
              <span className="cv-countdown">
                <Timer className="w-4 h-4" />
                {fmtCountdown}
              </span>
            )}
          </div>
          <div className="cv-state-right">
            {convertState === 'peacetime' && (
              <button className="cv-convert-btn" onClick={() => setShowConfirm(true)}>
                <ArrowRightLeft className="w-4 h-4" /> 转入战时
              </button>
            )}
            {convertState === 'wartime' && (
              <button className="cv-revert-btn" onClick={startRevert}>
                <RotateCcw className="w-4 h-4" /> 启动逆转换
              </button>
            )}
            {(convertState === 'converting' || convertState === 'reverting') && (
              <span className="cv-converting-badge">
                <Loader2 className="w-4 h-4 animate-spin" />
                {convertState === 'converting' ? '转换进行中' : '逆转换进行中'}
              </span>
            )}
          </div>
        </div>

        {/* KPI 行 */}
        <div className="wo-kpi-row cv-kpi-row">
          {([
            { label: '转换专篇', value: CONVERT_SPECIALS.length, unit: '个', icon: FileText, color: 'var(--zhfr-primary)' },
            { label: '进行中项目', value: CONVERT_PROJECTS.filter((p) => p.status === 'in_progress').length, unit: '项', icon: ArrowRightLeft, color: 'var(--zhfr-state-warning)' },
            { label: '已恢复', value: REVERT_ITEMS.filter((r) => r.status === 'done').length, unit: '项', icon: CheckCircle, color: 'var(--zhfr-state-success)' },
            { label: '超期预警', value: CONVERT_PROJECTS.filter((p) => p.status === 'overdue').length, unit: '项', icon: AlertTriangle, color: 'var(--zhfr-state-error)' },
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
        </div>
      </section>

      {/* 三阶段进度 */}
      <section className="cv-phases">
        {phases.map((phase, idx) => (
          <div key={phase.key} className={`cv-phase ${phase.status}`}>
            <div className="cv-phase-head">
              <span className="cv-phase-idx">{idx + 1}</span>
              <div className="cv-phase-info">
                <div className="cv-phase-label">{phase.label}</div>
                <div className="cv-phase-desc">{phase.desc}</div>
              </div>
              <span className="cv-phase-duration">{phase.duration} min</span>
            </div>
            <div className="cv-phase-bar">
              <div
                className="cv-phase-fill"
                style={{
                  width: `${phase.tasks > 0 ? (phase.done / phase.tasks) * 100 : 0}%`,
                  background: phase.status === 'done' ? 'var(--zhfr-state-success)' : phase.status === 'active' ? 'var(--zhfr-primary)' : 'var(--zhfr-border)',
                }}
              />
            </div>
            <div className="cv-phase-meta">
              <span>{phase.done} / {phase.tasks} 任务</span>
              {phase.status === 'active' && <span className="cv-phase-active">进行中</span>}
              {phase.status === 'done' && <CheckCircle className="w-3 h-3" style={{ color: 'var(--zhfr-state-success)' }} />}
            </div>
          </div>
        ))}
      </section>

      {/* 主体两列 */}
      <div className="cv-body">
        {/* 左：转换专篇卡片网格 */}
        <div className="cv-panel">
          <div className="cv-panel-head">
            <span className="cv-panel-title">
              <span className="bar" />
              转换专篇
            </span>
            <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
              {CONVERT_SPECIALS.length} 个
            </span>
          </div>
          <div className="cv-special-grid">
            {CONVERT_SPECIALS.map((sp) => {
              const statusInfo = SPECIAL_STATUS_MAP[sp.status];
              return (
                <div key={sp.id} className="cv-special-card">
                  <div className="cv-special-head">
                    <Building2 className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
                    <span className="cv-special-name" title={sp.name}>{sp.name}</span>
                    <span className={statusInfo.cls}>{statusInfo.label}</span>
                  </div>
                  <div className="cv-special-project">{sp.project}</div>
                  <div className="cv-special-stats">
                    <span>{sp.elements} 要素</span>
                    <span>{sp.roles} 岗位</span>
                    <span>预计 {sp.eta} min</span>
                  </div>
                  <button className="cv-special-enter">
                    查看专篇 <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 右：项目进度 + 逆转换 */}
        <div className="cv-right-col">
          {/* 转换项目 */}
          <div className="cv-panel">
            <div className="cv-panel-head">
              <span className="cv-panel-title">
                <span className="bar" />
                转换项目进度
              </span>
              <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
                {CONVERT_PROJECTS.length} 项
              </span>
            </div>
            <div className="cv-project-list">
              {CONVERT_PROJECTS.map((proj) => {
                const statusInfo = PROJECT_STATUS_MAP[proj.status];
                return (
                  <div key={proj.id} className="cv-project-item">
                    <div className="cv-project-main">
                      <div className="cv-project-name">{proj.name}</div>
                      <div className="cv-project-meta">
                        <span>{proj.special}</span>
                        <span className="cv-project-sep" />
                        <span>{proj.phase}</span>
                        <span className="cv-project-sep" />
                        <span>负责人 {proj.leader}</span>
                        <span className="cv-project-sep" />
                        <span>截止 {proj.deadline}</span>
                      </div>
                    </div>
                    <div className="cv-project-right">
                      <div className="cv-project-progress">
                        <div className="cv-project-progress-fill" style={{
                          width: `${proj.progress}%`,
                          background: proj.status === 'overdue' ? 'var(--zhfr-state-error)' : proj.progress === 100 ? 'var(--zhfr-state-success)' : 'var(--zhfr-primary)',
                        }} />
                      </div>
                      <span className="cv-project-pct">{proj.progress}%</span>
                      <span className={statusInfo.cls}>{statusInfo.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 逆转换/恢复 */}
          <div className="cv-panel">
            <div className="cv-panel-head">
              <span className="cv-panel-title">
                <span className="bar" />
                战后恢复（逆转换）
              </span>
              <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
                {REVERT_ITEMS.length} 项
              </span>
            </div>
            <div className="cv-revert-list">
              {REVERT_ITEMS.map((rv) => {
                const statusInfo = REVERT_STATUS_MAP[rv.status];
                return (
                  <div key={rv.id} className="cv-revert-item">
                    <RotateCcw className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-muted-foreground)' }} />
                    <div className="cv-revert-main">
                      <div className="cv-revert-name">{rv.name}</div>
                      <div className="cv-revert-meta">{rv.special} · {rv.leader}</div>
                    </div>
                    <div className="cv-revert-progress">
                      <div className="cv-revert-progress-fill" style={{ width: `${rv.progress}%` }} />
                    </div>
                    <span className={statusInfo.cls}>{statusInfo.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 确认弹窗 */}
      {showConfirm && (
        <div className="cv-modal-mask" onClick={() => setShowConfirm(false)}>
          <div className="cv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cv-modal-icon">
              <AlertTriangle className="w-8 h-8" style={{ color: 'var(--zhfr-state-warning)' }} />
            </div>
            <div className="cv-modal-title">确认转入战时？</div>
            <div className="cv-modal-desc">
              此操作将启动三阶段平战转换流程（30 + 15 + 3 分钟），
              所有防护区转换专篇将同步激活，不可撤销。
            </div>
            <div className="cv-modal-actions">
              <button className="cv-modal-cancel" onClick={() => setShowConfirm(false)}>取消</button>
              <button className="cv-modal-confirm" onClick={startConvert}>
                <Zap className="w-4 h-4" /> 确认转入
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
