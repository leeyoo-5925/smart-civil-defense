import { useState, useMemo, useCallback } from 'react';
import {
  CheckCircle,
  AlertCircle,
  Flag,
  Timer,
  Zap,
  ListChecks,
} from 'lucide-react';
import {
  PHASES,
  TOTAL_DURATION,
  SCHEDULE_TASKS,
  MILESTONES,
  SCHEDULE_CHECKS,
} from '@/data/mock/convertSchedule';
import type { ScheduleTask } from '@/data/mock/convertSchedule';
import { useToastStore } from '@/store/toastStore';

// 像素/分钟
const PX_PER_MIN = 12;
const LABEL_WIDTH = 180;

export default function ConvertSchedule() {
  const push = useToastStore((s) => s.push);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);

  const filteredTasks = useMemo(() => {
    return showCriticalOnly ? SCHEDULE_TASKS.filter((t) => t.critical) : SCHEDULE_TASKS;
  }, [showCriticalOnly]);

  // 关键路径任务
  const criticalPath = useMemo(() => SCHEDULE_TASKS.filter((t) => t.critical), []);

  // 时间轴刻度
  const timeMarks = useMemo(() => {
    const marks: { min: number; label: string }[] = [];
    for (let m = 0; m <= TOTAL_DURATION; m += 5) {
      marks.push({ min: m, label: `T+${m}` });
    }
    // 加上 48
    if (!marks.find((mk) => mk.min === TOTAL_DURATION)) {
      marks.push({ min: TOTAL_DURATION, label: `T+${TOTAL_DURATION}` });
    }
    return marks;
  }, []);

  const timelineWidth = TOTAL_DURATION * PX_PER_MIN;

  // 按阶段分组任务
  const phaseGroups = useMemo(() => {
    const groups: Record<string, ScheduleTask[]> = { p1: [], p2: [], p3: [] };
    filteredTasks.forEach((t) => groups[t.phase].push(t));
    return groups;
  }, [filteredTasks]);

  const selectedTask = SCHEDULE_TASKS.find((t) => t.id === selectedTaskId);

  const handleTaskClick = useCallback((task: ScheduleTask) => {
    setSelectedTaskId(task.id);
    if (task.critical) {
      push(`关键路径任务：${task.name}（T+${task.startMin} → T+${task.startMin + task.duration}）`, 'info');
    }
  }, [push]);

  return (
    <div className="csh-shell">
      {/* 顶部 KPI */}
      <section className="wo-kpi-row">
        {([
          { label: '编排任务', value: SCHEDULE_TASKS.length, unit: '项', icon: ListChecks, color: 'var(--zhfr-primary)' },
          { label: '关键路径', value: criticalPath.length, unit: '项', icon: Zap, color: 'var(--zhfr-state-error)' },
          { label: '总时长', value: TOTAL_DURATION, unit: 'min', icon: Timer, color: 'var(--zhfr-state-warning)' },
          { label: '里程碑', value: MILESTONES.length, unit: '个', icon: Flag, color: 'var(--zhfr-state-success)' },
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
        <button
          className={`csh-critical-btn ${showCriticalOnly ? 'active' : ''}`}
          onClick={() => setShowCriticalOnly(!showCriticalOnly)}
        >
          <Zap className="w-3.5 h-3.5" />
          {showCriticalOnly ? '仅关键路径' : '显示全部'}
        </button>
      </section>

      {/* 主体两列 */}
      <div className="csh-body">
        {/* 左：甘特图 */}
        <div className="csh-panel csh-gantt-panel">
          <div className="csh-panel-head">
            <span className="csh-panel-title">
              <span className="bar" />
              三阶段时序甘特图
            </span>
            <span className="csh-legend">
              {PHASES.map((p) => (
                <span key={p.key} className="csh-legend-item">
                  <span className="csh-legend-dot" style={{ background: p.color }} />
                  {p.label} {p.duration}min
                </span>
              ))}
              <span className="csh-legend-item">
                <span className="csh-legend-dot" style={{ background: 'var(--zhfr-state-error)', borderRadius: 0 }} />
                关键路径
              </span>
            </span>
          </div>

          <div className="csh-gantt-scroll">
            <div className="csh-gantt-inner" style={{ width: LABEL_WIDTH + timelineWidth + 20 }}>
              {/* 时间轴标尺 */}
              <div className="csh-ruler" style={{ paddingLeft: LABEL_WIDTH }}>
                {timeMarks.map((mk) => (
                  <div
                    key={mk.min}
                    className="csh-ruler-mark"
                    style={{ left: mk.min * PX_PER_MIN }}
                  >
                    <span className="csh-ruler-label">{mk.label}</span>
                    <span className="csh-ruler-tick" />
                  </div>
                ))}
              </div>

              {/* 阶段背景带 */}
              <div className="csh-phase-bands" style={{ marginLeft: LABEL_WIDTH, width: timelineWidth }}>
                {PHASES.map((p) => (
                  <div
                    key={p.key}
                    className="csh-phase-band"
                    style={{
                      left: p.startMin * PX_PER_MIN,
                      width: p.duration * PX_PER_MIN,
                      background: `${p.color}10`,
                      borderColor: `${p.color}30`,
                    }}
                  >
                    <span className="csh-phase-band-label" style={{ color: p.color }}>{p.label}</span>
                  </div>
                ))}
              </div>

              {/* 任务行 */}
              <div className="csh-task-rows">
                {(['p1', 'p2', 'p3'] as const).map((ph) => {
                  const phase = PHASES.find((p) => p.key === ph)!;
                  const tasks = phaseGroups[ph];
                  if (tasks.length === 0) return null;
                  return (
                    <div key={ph} className="csh-phase-group">
                      <div className="csh-phase-header" style={{ borderLeftColor: phase.color }}>
                        <span style={{ color: phase.color }}>{phase.label}</span>
                        <span className="csh-phase-count">{tasks.length} 项任务</span>
                      </div>
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className={`csh-task-row ${selectedTaskId === task.id ? 'selected' : ''}`}
                          onClick={() => handleTaskClick(task)}
                        >
                          <div className="csh-task-label" style={{ width: LABEL_WIDTH }}>
                            <span className="csh-task-name">{task.name}</span>
                            <span className="csh-task-role">{task.role}</span>
                            {task.critical && <Zap className="w-2.5 h-2.5 csh-critical-icon" />}
                          </div>
                          <div className="csh-task-track" style={{ width: timelineWidth }}>
                            {/* 依赖连线 */}
                            {task.dependency && (() => {
                              const dep = SCHEDULE_TASKS.find((t) => t.id === task.dependency);
                              if (!dep) return null;
                              const depEnd = (dep.startMin + dep.duration) * PX_PER_MIN;
                              const taskStart = task.startMin * PX_PER_MIN;
                              if (depEnd >= taskStart) return null;
                              return (
                                <div
                                  className="csh-dep-line"
                                  style={{
                                    left: depEnd,
                                    width: taskStart - depEnd,
                                  }}
                                />
                              );
                            })()}
                            {/* 任务条 */}
                            <div
                              className={`csh-task-bar ${task.critical ? 'critical' : ''}`}
                              style={{
                                left: task.startMin * PX_PER_MIN,
                                width: task.duration * PX_PER_MIN,
                                background: task.critical ? `${phase.color}30` : `${phase.color}18`,
                                borderColor: task.critical ? 'var(--zhfr-state-error)' : phase.color,
                              }}
                            >
                              <span className="csh-task-bar-text">{task.duration}min</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* 里程碑节点（底部时间轴） */}
              <div className="csh-milestone-row" style={{ paddingLeft: LABEL_WIDTH }}>
                <div className="csh-milestone-track" style={{ width: timelineWidth }}>
                  {MILESTONES.map((ms) => (
                    <div
                      key={ms.id}
                      className={`csh-milestone ${ms.reached ? 'reached' : ''}`}
                      style={{ left: ms.atMin * PX_PER_MIN }}
                      title={`${ms.label} (T+${ms.atMin}min)\n${ms.desc}`}
                    >
                      <Flag className="w-3 h-3" />
                      <span className="csh-milestone-label">{ms.label}</span>
                      <span className="csh-milestone-time">T+{ms.atMin}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 右：校验 + 选中任务详情 */}
        <aside className="csh-right-col">
          {/* 选中任务详情 */}
          <div className="csh-panel">
            <div className="csh-panel-head">
              <span className="csh-panel-title">
                <span className="bar" />
                任务详情
              </span>
            </div>
            {selectedTask ? (
              <div className="csh-task-detail">
                <div className="csh-detail-row">
                  <span className="csh-detail-label">任务名称</span>
                  <span className="csh-detail-value">{selectedTask.name}</span>
                </div>
                <div className="csh-detail-row">
                  <span className="csh-detail-label">所属阶段</span>
                  <span className="csh-detail-value" style={{ color: PHASES.find((p) => p.key === selectedTask.phase)?.color }}>
                    {PHASES.find((p) => p.key === selectedTask.phase)?.label}
                  </span>
                </div>
                <div className="csh-detail-row">
                  <span className="csh-detail-label">责任岗位</span>
                  <span className="csh-detail-value">{selectedTask.role}</span>
                </div>
                <div className="csh-detail-row">
                  <span className="csh-detail-label">时间窗口</span>
                  <span className="csh-detail-value csh-mono">T+{selectedTask.startMin} → T+{selectedTask.startMin + selectedTask.duration}</span>
                </div>
                <div className="csh-detail-row">
                  <span className="csh-detail-label">耗时</span>
                  <span className="csh-detail-value csh-mono">{selectedTask.duration} min</span>
                </div>
                <div className="csh-detail-row">
                  <span className="csh-detail-label">前置任务</span>
                  <span className="csh-detail-value">
                    {selectedTask.dependency
                      ? SCHEDULE_TASKS.find((t) => t.id === selectedTask.dependency)?.name ?? selectedTask.dependency
                      : '无'}
                  </span>
                </div>
                <div className="csh-detail-row">
                  <span className="csh-detail-label">关键路径</span>
                  <span className="csh-detail-value">
                    {selectedTask.critical
                      ? <span style={{ color: 'var(--zhfr-state-error)' }}><Zap className="w-3 h-3" style={{ display: 'inline' }} /> 是</span>
                      : '否'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="csh-idle">点击甘特图任务条查看详情</div>
            )}
          </div>

          {/* 编排校验 */}
          <div className="csh-panel">
            <div className="csh-panel-head">
              <span className="csh-panel-title">
                <span className="bar" />
                编排校验
              </span>
              <span className="csh-qa-summary">
                {SCHEDULE_CHECKS.filter((c) => c.passed).length} / {SCHEDULE_CHECKS.length} 通过
              </span>
            </div>
            <div className="csh-checks">
              {SCHEDULE_CHECKS.map((chk, idx) => {
                const Icon = chk.passed ? CheckCircle : AlertCircle;
                const color = chk.passed ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)';
                return (
                  <div key={idx} className={`csh-check ${chk.passed ? 'pass' : 'fail'}`}>
                    <Icon className="w-3.5 h-3.5" style={{ color }} />
                    <div className="csh-check-body">
                      <span className="csh-check-text">{chk.rule}</span>
                      {chk.detail && <span className="csh-check-detail">{chk.detail}</span>}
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
