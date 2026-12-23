// 转换预案面板（平时 → 战时快速转换）
import { useState } from 'react';
import { Play, ShieldCheck, Clock, CheckCircle2, Circle, Gauge } from 'lucide-react';
import { CONVERT_STEPS, CONVERT_INFO } from '@/data/mock/twin-sub';
import { HBars, type HRow } from './Charts';
import { useToastStore } from '@/store/toastStore';

const STATUS_META: Record<string, { color: string; icon: typeof Circle }> = {
  已完成: { color: '#10b981', icon: CheckCircle2 },
  进行中: { color: '#f59e0b', icon: Play },
  未启动: { color: '#1e3a5f', icon: Circle },
};

const durationColor = (status: string) =>
  status === '已完成' ? 'var(--zhfr-state-success)' : status === '进行中' ? 'var(--zhfr-state-warning)' : 'var(--zhfr-muted-foreground)';

export default function TwinPlan() {
  const push = useToastStore((s) => s.push);
  const [running] = useState(true);
  const done = CONVERT_STEPS.filter((s) => s.status === '已完成').length;
  const active = CONVERT_STEPS.filter((s) => s.status === '进行中').length;
  const pct = Math.round(((done + active * 0.5) / CONVERT_STEPS.length) * 100);

  // —— 图表派生数据：各步骤计划用时 ——
  const planRows: HRow[] = CONVERT_STEPS.map((s) => {
    const m = /(\d+)\s*min/.exec(s.duration);
    const value = m ? Number(m[1]) : 1; // 实时/即时按 1min 占位
    const color = s.status === '已完成' ? '#10b981' : s.status === '进行中' ? '#f59e0b' : '#1e79b8';
    return { label: `${s.no}·${s.name}`, value, color, suffix: ` min${m ? '' : '(即)'}`, sub: s.status };
  });
  const planTotal = planRows.reduce((s, r) => s + (r.sub === '已完成' || r.sub === '进行中' ? r.value : 0), 0);

  return (
    <div className="ts-panel">
      <div className="ts-grid-2">
        {/* 预案信息 */}
        <div className="ts-card">
          <div className="ts-card-head">
            <span>预案信息</span>
            <span className="ts-running">
              <span className="ts-running-dot" /> {running ? '转换演练进行中' : '待命'}
            </span>
          </div>
          <div className="ts-kv-grid">
            {CONVERT_INFO.map((kv) => (
              <div className="ts-kv" key={kv.label}>
                <span>{kv.label}</span>
                <b>{kv.value}</b>
              </div>
            ))}
          </div>
          <div className="ts-progress-block">
            <div className="ts-progress-head">
              <span>转换总进度</span>
              <b style={{ color: 'var(--zhfr-primary)' }}>{pct}%</b>
            </div>
            <div className="ts-progress-track">
              <div className="ts-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="ts-progress-foot">
              <span style={{ color: 'var(--zhfr-state-success)' }}>已完成 {done}</span>
              <span style={{ color: 'var(--zhfr-state-warning)' }}>进行中 {active}</span>
              <span style={{ color: 'var(--zhfr-muted-foreground)' }}>未启动 {CONVERT_STEPS.length - done - active}</span>
            </div>
          </div>
          <button className="ts-btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={() => push('已启动平战转换演练', 'success')}>
            <Play className="w-3.5 h-3.5" /> 启动转换演练
          </button>
        </div>

        {/* 转换步骤 */}
        <div className="ts-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="ts-card-head">
            <span>转换流程 <span style={{ color: 'var(--zhfr-muted-foreground)', fontSize: 12 }}>（平战转换 · 标准时限 60min）</span></span>
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--zhfr-state-success)' }} />
          </div>
          <div className="ts-steps">
            {CONVERT_STEPS.map((s, i) => {
              const m = STATUS_META[s.status];
              const Icon = m.icon;
              const isLast = i === CONVERT_STEPS.length - 1;
              return (
                <div className="ts-step" key={s.no}>
                  <div className="ts-step-rail">
                    <span className="ts-step-dot" style={{ color: m.color, borderColor: m.color }}>
                      <Icon className="w-4 h-4" />
                    </span>
                    {!isLast && <span className="ts-step-line" style={{ background: i < done ? 'rgba(16,185,129,0.5)' : 'var(--zhfr-border)' }} />}
                  </div>
                  <div className="ts-step-body">
                    <div className="ts-step-head">
                      <span className="ts-step-no">{s.no}</span>
                      <span className="ts-step-name">{s.name}</span>
                      <span className="ts-step-dur" style={{ color: durationColor(s.status) }}>
                        <Clock className="w-3 h-3" /> {s.duration}
                      </span>
                      <span className="ts-status-pill" style={{ color: m.color, background: `${m.color}1a`, borderColor: `${m.color}44` }}>
                        {s.status}
                      </span>
                    </div>
                    <div className="ts-step-desc">{s.desc} · 责任：{s.owner}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 各步骤计划用时 */}
      <div className="ts-chart-card">
        <div className="ts-card-head">
          <span>转换步骤计划用时</span>
          <span className="ts-card-sub">
            <Gauge className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-primary)' }} />
            已执行 {planTotal} min（60min 时限内）
          </span>
        </div>
        <div className="ts-chart-body"><HBars rows={planRows} height={216} /></div>
      </div>
    </div>
  );
}