// ============================================================
// 整改闭环管理（P-11）
// 顶部KPI + 工具栏（搜索/来源/状态筛选/新建） + 整改单主表（含超期标记）
// + 行点击详情（问题/照片/处置记录/验收记录，验收人≠整改人）
// ============================================================
import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  X,
  FileText,
  Camera,
  History,
  ShieldAlert,
  BarChart3,
  PieChart,
  ArrowRight,
} from 'lucide-react';
import {
  RECT_ORDERS,
  RECT_SOURCES,
  RECT_STATUS_LIST,
  RECT_ORDER,
  RECT_STATUS_BADGE,
  type RectOrder,
  type RectSource,
  type RectStatus,
} from '@/data/mock/rectification';
import { useToastStore } from '@/store/toastStore';

const SOURCE_BADGE: Record<RectSource, string> = {
  巡检: 'monitor-badge info',
  预警: 'monitor-badge error',
  评估: 'monitor-badge warning',
};

function StatusBar({ active }: { active: RectStatus }) {
  const idx = RECT_ORDER.indexOf(active);
  return (
    <div className="rc-statusbar">
      {RECT_ORDER.map((s, i) => {
        const label = RECT_STATUS_LIST.find((x) => x.value === s)!.label;
        const reached = i <= idx;
        const isCur = i === idx;
        return (
          <div key={s} className="rc-sb-item" style={{ flex: 1 }}>
            <div className={`rc-sb-dot ${reached ? 'on' : ''} ${isCur ? 'cur' : ''}`}>
              {reached ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span className="rc-sb-label" style={{ color: isCur ? 'var(--zhfr-primary)' : reached ? 'var(--zhfr-foreground)' : 'var(--zhfr-muted-foreground)' }}>
              {label}
            </span>
          </div>
        );
      })}
      <div className="rc-sb-line"><div className="rc-sb-line-fill" style={{ width: `${(idx / (RECT_ORDER.length - 1)) * 100}%` }} /></div>
    </div>
  );
}

/** 由来源分布数据构建 conic-gradient 背景 */
function buildConic(data: { color: string; count: number }[]): string {
  let acc = 0;
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const segs = data.map((d) => {
    const from = (acc / total) * 360;
    acc += d.count;
    const to = (acc / total) * 360;
    return `${d.color} ${from.toFixed(1)}deg ${to.toFixed(1)}deg`;
  });
  return `conic-gradient(${segs.join(', ')})`;
}

export default function Rectification() {
  const push = useToastStore((s) => s.push);
  const [keyword, setKeyword] = useState('');
  const [src, setSrc] = useState<'全部' | RectSource>('全部');
  const [status, setStatus] = useState<'全部' | RectStatus>('全部');
  const [onlyOver, setOnlyOver] = useState(false);
  const [detail, setDetail] = useState<RectOrder | null>(null);

  const stats = useMemo(
    () => ({
      pending: RECT_ORDERS.filter((r) => r.status === 'pending_dispatch').length,
      processing: RECT_ORDERS.filter((r) => r.status === 'processing').length,
      urging: RECT_ORDERS.filter((r) => r.status === 'urging').length,
      accept: RECT_ORDERS.filter((r) => r.status === 'pending_accept').length,
      closed: RECT_ORDERS.filter((r) => r.status === 'closed').length,
      overDue: RECT_ORDERS.filter((r) => r.overDue).length,
      rate: Math.round((RECT_ORDERS.filter((r) => r.status === 'closed').length / RECT_ORDERS.length) * 100),
    }),
    [],
  );

  // 整改来源分布（巡检/预警/评估）
  const sourceStats = useMemo(
    () =>
      RECT_SOURCES.map((s) => ({
        label: s,
        count: RECT_ORDERS.filter((r) => r.source === s).length,
        color:
          s === '巡检' ? '#00d4ff'
          : s === '预警' ? '#ef4444'
          : '#f59e0b',
      })),
    [],
  );

  // 状态概览（横向条形）
  const statusStats = useMemo(
    () =>
      RECT_STATUS_LIST.map(({ value, label }, i) => ({
        label,
        value,
        count: RECT_ORDERS.filter((r) => r.status === value).length,
        color: ['#ef4444', '#00d4ff', '#f59e0b', '#eab308', '#10b981'][i],
      })),
    [],
  );

  const filtered = useMemo(
    () =>
      RECT_ORDERS.filter((r) => {
        if (src !== '全部' && r.source !== src) return false;
        if (status !== '全部' && r.status !== status) return false;
        if (onlyOver && !r.overDue) return false;
        if (keyword && !(r.summary.includes(keyword) || r.code.includes(keyword) || r.project.includes(keyword))) return false;
        return true;
      }),
    [src, status, onlyOver, keyword],
  );

  /** KPI 卡点击联动筛选状态 */
  const applyStatus = (s: '全部' | RectStatus) => {
    setOnlyOver(false);
    setStatus(s === status ? '全部' : s);
  };
  /** KPI 超期卡：独立开关 */
  const applyOverdue = () => {
    setStatus('全部');
    setOnlyOver((v) => !v);
  };
  /** 来源卡：点击切换来源筛选 */
  const applySource = (s: '全部' | RectSource) => {
    setSrc(s === src ? '全部' : s);
  };

  return (
    <div className="rc-shell">
      {/* ① 顶部 KPI（点击联动筛选） */}
      <section className="lg-kpis rc-kpis">
        <div className={`lg-kpi ${status === 'pending_dispatch' ? 'on' : ''}`} onClick={() => applyStatus('pending_dispatch')}>
          <span className="lbl"><ClipboardCheck className="w-3.5 h-3.5" /> 待派发</span>
          <span className="val">{stats.pending}<span className="unit">单</span></span>
        </div>
        <div className={`lg-kpi ${status === 'processing' ? 'on' : ''}`} onClick={() => applyStatus('processing')}>
          <span className="lbl">整改中</span>
          <span className="val">{stats.processing}<span className="unit">单</span></span>
        </div>
        <div className={`lg-kpi ${status === 'urging' ? 'on' : ''}`} onClick={() => applyStatus('urging')}>
          <span className="lbl"><ShieldAlert className="w-3.5 h-3.5" /> 督办中</span>
          <span className="val">{stats.urging}<span className="unit">单</span></span>
        </div>
        <div className={`lg-kpi ${status === 'pending_accept' ? 'on' : ''}`} onClick={() => applyStatus('pending_accept')}>
          <span className="lbl">待验收</span>
          <span className="val">{stats.accept}<span className="unit">单</span></span>
        </div>
        <div className={`lg-kpi red ${onlyOver ? 'on' : ''}`} onClick={applyOverdue}>
          <span className="lbl"><AlertTriangle className="w-3.5 h-3.5" /> 超期整改</span>
          <span className="val">{stats.overDue}<span className="unit">单</span></span>
        </div>
        <div className={`lg-kpi ${status === '全部' && !onlyOver ? 'on' : ''}`} onClick={() => applyStatus('全部')}>
          <span className="lbl">本月闭环率</span>
          <span className="val">{stats.rate}<span className="unit">%</span></span>
        </div>
      </section>

      {/* ② 整改数据概览：来源分布 + 状态概览 */}
      <section className="rc-overview">
        <div className="rc-ov-panel">
          <div className="rc-ov-head"><PieChart className="w-4 h-4" /> 整改来源分布<span className="rc-ov-sub">巡检 / 预警 / 评估</span></div>
          <div className="rc-ov-body">
            <div className="rc-donut" style={{ background: buildConic(sourceStats) }}>
              <div className="rc-donut-hole">
                <span className="rc-donut-total">{RECT_ORDERS.length}</span>
                <span className="rc-donut-cap">整改单</span>
              </div>
            </div>
            <div className="rc-legend">
              {sourceStats.map((s) => (
                <button key={s.label} className={`rc-legend-item ${src === s.label ? 'on' : ''}`} onClick={() => applySource(s.label)}>
                  <span className="rc-legend-dot" style={{ background: s.color }} />
                  <span className="rc-legend-label">{s.label}</span>
                  <span className="mono rc-legend-val">{s.count} 单 · {Math.round((s.count / RECT_ORDERS.length) * 100)}%</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="rc-ov-panel">
          <div className="rc-ov-head"><BarChart3 className="w-4 h-4" /> 状态概览<span className="rc-ov-sub">全量整改状态分布</span></div>
          <div className="rc-bar-list">
            {statusStats.map((s) => (
              <button key={s.value} className={`rc-bar-row ${status === s.value ? 'on' : ''}`} onClick={() => applyStatus(s.value)}>
                <div className="rc-bar-head">
                  <span>{s.label}</span>
                  <span className="mono rc-bar-num">{s.count} 单 · {s.count ? Math.round((s.count / RECT_ORDERS.length) * 100) : 0}%</span>
                </div>
                <div className="rc-bar"><div className="rc-bar-fill" style={{ width: `${(s.count / RECT_ORDERS.length) * 100}%`, background: s.color }} /></div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ③ 工具栏 */}
      <section className="lg-toolbar">
        <div className="lg-search">
          <Search className="w-4 h-4" />
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索整改单 / 问题 / 工程" />
          {keyword && <button className="lg-clear" onClick={() => setKeyword('')}><X className="w-3.5 h-3.5" /></button>}
        </div>
        <div className="lg-types">
          <button className={`lg-type-opt ${src === '全部' ? 'on' : ''}`} onClick={() => setSrc('全部')}>全部来源</button>
          {RECT_SOURCES.map((s) => (
            <button key={s} className={`lg-type-opt ${src === s ? 'on' : ''}`} onClick={() => setSrc(s)}>{s}</button>
          ))}
        </div>
        <select
          className="rc-status-sel"
          value={status}
          onChange={(e) => setStatus(e.target.value as '全部' | RectStatus)}
        >
          <option value="全部">全部状态</option>
          {RECT_STATUS_LIST.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <button className="lg-new" onClick={() => push('新建整改单（演示占位）', 'info')}><Plus className="w-4 h-4" /> 新建整改单</button>
      </section>

      {/* ④ 整改单主表 */}
      <section className="lg-table-wrap">
        <div className="lg-table-head">
          <span>整改单列表</span>
          <span className="lg-count">
            <Clock className="w-3.5 h-3.5" /> 共 {filtered.length} 条
          </span>
        </div>
        <table className="lg-table">
          <thead>
            <tr>
              <th>整改单号</th>
              <th>来源</th>
              <th>问题摘要</th>
              <th>工程</th>
              <th>负责人</th>
              <th>期限</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} onClick={() => setDetail(r)}>
                <td className="mono lgc">{r.code}</td>
                <td><span className={SOURCE_BADGE[r.source]}>{r.source}</span></td>
                <td>
                  <span className="rc-summary">
                    {r.summary}
                    {r.overDue && <span className="rc-overdue">超期</span>}
                  </span>
                </td>
                <td className="rc-project">{r.project}</td>
                <td>{r.owner}</td>
                <td className="mono"><span style={{ color: r.overDue ? 'var(--zhfr-state-error)' : 'var(--zhfr-muted-foreground)' }}>{r.deadline}</span></td>
                <td><span className={RECT_STATUS_BADGE[r.status]}>{RECT_STATUS_LIST.find((x) => x.value === r.status)!.label}</span></td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="lg-empty">未找到匹配整改单</td></tr>
            )}
          </tbody>
        </table>
      </section>

      {/* ⑤ 详情抽屉：问题 + 处置/验收记录 + 状态流转 */}
      {detail && (
        <>
          <div className="lg-mask" onClick={() => setDetail(null)} />
          <aside className="lg-drawer">
            <div className="lg-drawer-head">
              <span className="mono" style={{ color: 'var(--zhfr-primary)', fontSize: 11 }}>{detail.code}</span>
              <button className="lg-clear" onClick={() => setDetail(null)}><X className="w-4 h-4" /></button>
            </div>

            {/* 状态流转 */}
            <div className="rc-block">
              <div className="rc-block-title"><History className="w-3.5 h-3.5" /> 状态流转</div>
              <StatusBar active={detail.status} />
            </div>

            {/* 问题信息 */}
            <div className="rc-block">
              <div className="rc-block-title"><FileText className="w-3.5 h-3.5" /> 问题信息</div>
              <div className="rc-summary-big">{detail.summary}</div>
              <div className="lg-drawer-note">
                <Camera className="w-3.5 h-3.5" /> 问题照片：{detail.photo}
              </div>
            </div>

            {/* 整改建议 */}
            <div className="rc-block rc-advice-block">
              <div className="rc-block-title"><ArrowRight className="w-3.5 h-3.5" /> 整改建议</div>
              <div className="rc-advice-text">{detail.advice}</div>
            </div>

            <div className="lg-drawer-grid">
              <div><span>来源</span><b>{detail.source}</b></div>
              <div><span>工程</span><b className="lg-drawer-project">{detail.project}</b></div>
              <div><span>整改负责人</span><b>{detail.owner}</b></div>
              <div><span>验收人</span><b>{detail.auditor}</b></div>
              <div><span>创建时间</span><b className="mono">{detail.createdAt}</b></div>
              <div><span>整改期限</span><b className="mono" style={{ color: detail.overDue ? 'var(--zhfr-state-error)' : 'var(--zhfr-foreground)' }}>{detail.deadline}</b></div>
            </div>

            {/* 流转记录 */}
            <div className="rc-flow">
              {detail.flow.map((s, i) => (
                <div className={`rc-flow-item ${i === detail.flow.length - 1 ? 'last' : ''}`} key={i}>
                  <div className="rc-flow-dot" />
                  <div className="rc-flow-body">
                    <div className="rc-flow-head">
                      <span className="rc-flow-op">{s.op}</span>
                      <span className="mono rc-flow-who">{s.who} · {s.time}</span>
                    </div>
                    {s.note && <div className="rc-flow-note">{s.note}</div>}
                  </div>
                </div>
              ))}
            </div>

            <div className="rc-audit-note">
              <ShieldAlert className="w-4 h-4" />
              <span>验收约束：验收人为<b>{detail.auditor}</b>，与整改负责人<b>{detail.owner}</b>分离，确保闭环合规。</span>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}