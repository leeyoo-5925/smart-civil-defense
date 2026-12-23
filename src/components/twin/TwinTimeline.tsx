// 履历时间轴面板
import { useState } from 'react';
import { History, Calendar, ChevronRight } from 'lucide-react';
import { TWIN_EVENTS } from '@/data/mock/twin-sub';
import { MilestoneLine } from './Charts';
import { useToastStore } from '@/store/toastStore';

const PHASES = ['全部', '立项', '规划', '设计', '施工', '验收', '投用', '演练'];

export default function TwinTimeline() {
  const push = useToastStore((s) => s.push);
  const [phase, setPhase] = useState('全部');
  const events = phase === '全部' ? TWIN_EVENTS : TWIN_EVENTS.filter((e) => e.phase === phase);

  // —— 全生命周期时间轴 ——
  const milestoneEvents = TWIN_EVENTS.map((e) => ({ date: e.date, color: e.color, label: e.phase }));

  return (
    <div className="ts-panel">
      <div className="ts-card">
        <div className="ts-card-head">
          <span>工程全生命周期</span>
          <span className="ts-card-sub"><Calendar className="w-3.5 h-3.5" /> 2020 — 2026 · {TWIN_EVENTS.length} 个里程碑</span>
        </div>
        <div className="ts-chart-body"><MilestoneLine events={milestoneEvents} /></div>
      </div>

      <div className="ts-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="ts-card-head">
          <span>工程履历时间轴 <span style={{ color: 'var(--zhfr-muted-foreground)', fontSize: 12 }}>（共 {TWIN_EVENTS.length} 个里程碑）</span></span>
          <History className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
        </div>
        <div className="ts-pills ts-mt" >
          {PHASES.map((p) => (
            <button key={p} className={`ts-pill${phase === p ? ' active' : ''}`} onClick={() => setPhase(p)}>
              {p === '全部' ? `全部阶段 ${TWIN_EVENTS.length}` : p}
            </button>
          ))}
        </div>
        <div className="ts-timeline">
          {events.map((ev, i) => (
            <div className="ts-tl" key={ev.id}>
              <div className="ts-tl-rail">
                <span className="ts-tl-dot" style={{ borderColor: ev.color }}>
                  <i style={{ background: ev.color }} />
                </span>
                {i < events.length - 1 && <span className="ts-tl-line" />}
              </div>
              <div className="ts-tl-body">
                <div className="ts-tl-head">
                  <span className="ts-tl-date"><Calendar className="w-3 h-3" /> {ev.date}</span>
                  <span className="ts-tl-phase" style={{ color: ev.color, background: `${ev.color}1a`, borderColor: `${ev.color}44` }}>{ev.phase}</span>
                </div>
                <div className="ts-tl-title">{ev.title}</div>
                <div className="ts-tl-desc">{ev.desc}</div>
              </div>
              <button
                className="ts-tl-more"
                title="查看详情"
                onClick={() => push(`查看里程碑：${ev.title}`, 'info')}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}