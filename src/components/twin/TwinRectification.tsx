// 整改情况面板（整改建议 + 整改执行情况）
import { useState } from 'react';
import { ListChecks, ClipboardList, AlertTriangle } from 'lucide-react';
import {
  RECT_SUMMARY,
  RECT_SOURCES,
  RECT_ADVICES,
  RECT_EXECS,
  type RectPriority,
  type RectSource,
  type RectStatus,
} from '@/data/mock/twin-sub';
import { Donut, type DonutItem } from './Charts';

const SOURCE_COLOR: Record<RectSource, string> = Object.fromEntries(
  RECT_SOURCES.map((s) => [s.label, s.color])
) as Record<RectSource, string>;

const PRIORITY_STYLE: Record<RectPriority, { text: string; color: string }> = {
  高: { text: '高', color: '#ef4444' },
  中: { text: '中', color: '#f59e0b' },
  低: { text: '低', color: '#10b981' },
};

const STATUS_STYLE: Record<RectStatus, { text: string; color: string }> = {
  未整改: { text: '未整改', color: '#ef4444' },
  整改中: { text: '整改中', color: '#f59e0b' },
  待复查: { text: '待复查', color: '#00d4ff' },
  已闭环: { text: '已闭环', color: '#10b981' },
};

const FILTERS: Array<'全部' | RectStatus> = ['全部', '未整改', '整改中', '待复查', '已闭环'];

export default function TwinRectification() {
  const [sourceFilter, setSourceFilter] = useState<RectSource | '全部'>('全部');
  const [statusFilter, setStatusFilter] = useState<(typeof FILTERS)[number]>('全部');

  const sourceDonut: DonutItem[] = RECT_SOURCES.map((s) => ({
    label: s.label,
    value: RECT_ADVICES.filter((a) => a.source === s.label).length,
    color: s.color,
  }));

  const adviseList = RECT_ADVICES.filter(
    (a) => (sourceFilter === '全部' || a.source === sourceFilter) && (statusFilter === '全部' || a.status === statusFilter)
  );

  const closedCount = RECT_SUMMARY.find((s) => s.label === '已闭环')?.value ?? 0;
  const closureRate = Math.round((closedCount / (RECT_SUMMARY[0]?.value || 1)) * 100);

  return (
    <div className="ts-panel">
      {/* 顶部统计 */}
      <div className="ts-stat-row">
        {RECT_SUMMARY.map((s) => (
          <div className="ts-stat-card" key={s.label}>
            <div className="ts-stat-lbl">{s.label}</div>
            <div className="ts-stat-val" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="ts-grid-2 ts-mt" style={{ flexShrink: 0 }}>
        {/* 建议来源分布 */}
        <div className="ts-card">
          <div className="ts-card-head">
            <span>整改建议来源</span>
            <ListChecks className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
          </div>
          <div className="ts-chart-row">
            <Donut items={sourceDonut} centerLabel="建议总数" centerValue={String(RECT_ADVICES.length)} />
            <div className="ts-inline-kpi">
              <div className="ts-kpi">
                <span>整体闭环率</span>
                <b style={{ color: 'var(--zhfr-state-success)' }}>{closureRate}%</b>
              </div>
              <div className="ts-kpi">
                <span>逾期未闭环</span>
                <b style={{ color: 'var(--zhfr-state-error)' }}>{RECT_ADVICES.filter((a) => a.status === '未整改').length} 项</b>
              </div>
            </div>
          </div>
        </div>

        {/* 整改执行进度 */}
        <div className="ts-card">
          <div className="ts-card-head">
            <span>整改执行进度</span>
            <ClipboardList className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
          </div>
          <div className="ts-exec-list">
            {RECT_EXECS.map((e) => {
              const st = STATUS_STYLE[e.status];
              return (
                <div className="ts-exec-item" key={e.id}>
                  <div className="ts-exec-head">
                    <span className="ts-exec-title">{e.title}</span>
                    <span className="ts-status-pill" style={{ color: st.color, background: `${st.color}1a`, borderColor: `${st.color}44` }}>
                      {st.text}
                    </span>
                  </div>
                  <div className="ts-exec-bar">
                    <span className="ts-bar"><i style={{ width: `${e.percent}%`, background: st.color }} /></span>
                    <span className="ts-exec-pct">{e.percent}%</span>
                  </div>
                  <div className="ts-exec-meta">
                    <span>{e.owner}</span>
                    <span>{e.updatedAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 工具条 */}
      <div className="ts-toolbar ts-mt">
        <span className="ts-toolbar-label">来源：</span>
        <div className="ts-pills">
          {(['全部', ...RECT_SOURCES.map((s) => s.label)] as Array<RectSource | '全部'>).map((s) => (
            <button key={s} className={`ts-pill${sourceFilter === s ? ' active' : ''}`} onClick={() => setSourceFilter(s)}>
              {s}
            </button>
          ))}
        </div>
        <span className="ts-toolbar-label" style={{ marginLeft: 8 }}>状态：</span>
        <div className="ts-pills">
          {FILTERS.map((s) => (
            <button key={s} className={`ts-pill${statusFilter === s ? ' active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* 整改建议列表 */}
      <div className="ts-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', marginTop: 12 }}>
        <div className="ts-card-head">
          <span>整改建议列表</span>
          <span className="ts-card-sub">
            <AlertTriangle className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-state-warning)' }} />
            高优先级 {RECT_ADVICES.filter((a) => a.priority === '高').length} 项
          </span>
        </div>
        <div className="ts-points">
          <table className="ts-table">
            <thead>
              <tr>
                <th>编号</th><th>建议与描述</th><th>来源</th><th>优先级</th><th>责任人</th><th>期限</th><th>状态</th>
              </tr>
            </thead>
            <tbody>
              {adviseList.map((a) => {
                const pr = PRIORITY_STYLE[a.priority];
                const st = STATUS_STYLE[a.status];
                return (
                  <tr key={a.id}>
                    <td><span className="ts-mono">{a.id}</span></td>
                    <td>
                      <span>{a.title}</span>
                      <span className="ts-cell-sub">{a.content}</span>
                    </td>
                    <td>
                      <span className="ts-source-tag" style={{ color: SOURCE_COLOR[a.source], background: `${SOURCE_COLOR[a.source]}1a`, borderColor: `${SOURCE_COLOR[a.source]}44` }}>
                        {a.source}
                      </span>
                    </td>
                    <td>
                      <span className="ts-status-pill" style={{ color: pr.color, background: `${pr.color}1a`, borderColor: `${pr.color}44` }}>{pr.text}</span>
                    </td>
                    <td>{a.owner}</td>
                    <td className="ts-mono">{a.deadline}</td>
                    <td>
                      <span className="ts-status-pill" style={{ color: st.color, background: `${st.color}1a`, borderColor: `${st.color}44` }}>{st.text}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}