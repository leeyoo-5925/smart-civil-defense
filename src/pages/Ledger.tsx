// ============================================================
// 工程台账（P-03）
// 顶部状态卡（可点击下钻） + 工具栏（搜索/生命周期/类型/新建）
// + 台账主表 + 分页 + 工程详情抽屉（快捷入口跳转）
// 数据由驾驶舱 MAP_POINTS 派生，保持跨页一致性
// ============================================================
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Building2,
  Activity,
  ShieldCheck,
  X,
  Eye,
  MapPin,
  FileText,
  ClipboardList,
  Boxes,
  MonitorUp,
} from 'lucide-react';
import {
  LEDGER_ROWS,
  LIFECYCLE_STAGES,
  PROJECT_TYPES,
  type LedgerRow,
  type LifecycleStage,
} from '@/data/mock/ledger';
import { useToastStore } from '@/store/toastStore';

/** 运行状态徽章 */
const RUN_BADGE: Record<LedgerRow['runStatus'], string> = {
  success: 'monitor-badge success',
  warning: 'monitor-badge warning',
  error: 'monitor-badge error',
  info: 'monitor-badge info',
};
const RUN_TEXT: Record<LedgerRow['runStatus'], string> = {
  success: '正常',
  warning: '预警',
  error: '异常',
  info: '离线',
};

/** 生命周期阶段颜色 */
const STAGE_COLOR: Record<LifecycleStage, string> = {
  在建: 'var(--zhfr-primary)',
  竣工备案: '#10b981',
  在用: '#8b5cf6',
  停用: '#f59e0b',
  拆除报废: 'var(--zhfr-muted-foreground)',
};

/** KPI 统计卡命中样式 */
const stageCount = (stages: LifecycleStage[]) => {
  const c: Record<string, number> = { 在建: 0, 竣工备案: 0, 在用: 0, 停用: 0, 拆除报废: 0 };
  stages.forEach((s) => (c[s] += 1));
  return c;
};
const redCount = (rows: LedgerRow[]) => rows.filter((r) => r.runStatus === 'error').length;

export default function Ledger() {
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);

  const [keyword, setKeyword] = useState('');
  const [life, setLife] = useState<'全部' | LifecycleStage>('全部');
  const [type, setType] = useState<'全部' | (typeof PROJECT_TYPES)[number]>('全部');
  const [redOnly, setRedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // 行点击 → 详情抽屉
  const [detail, setDetail] = useState<LedgerRow | null>(null);

  const stats = useMemo(() => ({
    total: LEDGER_ROWS.length,
    byStage: stageCount(LEDGER_ROWS.map((r) => r.lifecycle)),
    red: redCount(LEDGER_ROWS),
  }), []);

  // 过滤
  const filtered = useMemo(
    () =>
      LEDGER_ROWS.filter((r) => {
        if (life !== '全部' && r.lifecycle !== life) return false;
        if (type !== '全部' && r.projectType !== type) return false;
        if (redOnly && r.runStatus !== 'error') return false;
        if (keyword && !(r.name.includes(keyword) || r.code.includes(keyword))) return false;
        return true;
      }),
    [life, type, redOnly, keyword],
  );

  // 分页
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage],
  );

  const applyLife = (s: '全部' | LifecycleStage) => {
    setLife(s);
    setRedOnly(false);
    setPage(1);
  };

  const navTo = (to: string) => {
    setDetail(null);
    navigate(to);
  };

  return (
    <div className="lg-shell">
      {/* ① 顶部状态卡（可点击下钻筛选） */}
      <section className="lg-kpis">
        <button
          className={`lg-kpi root ${life === '全部' && !redOnly ? 'on' : ''}`}
          onClick={() => { setLife('全部'); setRedOnly(false); setPage(1); }}
        >
          <span className="lbl"><Building2 className="w-3.5 h-3.5" /> 工程总数</span>
          <span className="val">{stats.total}<span className="unit">座</span></span>
        </button>
        {LIFECYCLE_STAGES.map((s) => (
          <button
            key={s}
            className={`lg-kpi ${life === s ? 'on' : ''}`}
            onClick={() => applyLife(s)}
          >
            <span className="lbl" style={{ color: life === s ? STAGE_COLOR[s] : undefined }}>
              <span className="dot" style={{ background: STAGE_COLOR[s] }} /> {s}
            </span>
            <span className="val">{stats.byStage[s]}<span className="unit">座</span></span>
          </button>
        ))}
        <button
          className={`lg-kpi red ${redOnly ? 'on' : ''}`}
          onClick={() => { setRedOnly(!redOnly); setLife('全部'); setPage(1); }}
        >
          <span className="lbl">红色异常</span>
          <span className="val">{stats.red}<span className="unit">座</span></span>
        </button>
      </section>

      {/* ② 工具栏 */}
      <section className="lg-toolbar">
        <div className="lg-search">
          <Search className="w-4 h-4" />
          <input
            value={keyword}
            onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
            placeholder="搜索工程名称 / 编号"
          />
          {keyword && (
            <button className="lg-clear" onClick={() => { setKeyword(''); setPage(1); }}>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="lg-types">
          <button
            className={`lg-type-opt ${type === '全部' ? 'on' : ''}`}
            onClick={() => setType('全部')}
          >
            全部类型
          </button>
          {PROJECT_TYPES.map((t) => (
            <button
              key={t}
              className={`lg-type-opt ${type === t ? 'on' : ''}`}
              onClick={() => setType(t)}
            >
              {t.replace('工程', '').replace('防空专业队', '专业队')}
            </button>
          ))}
        </div>
        <button
          className="lg-new"
          onClick={() => push('新建工程填写表单（演示占位）', 'info')}
        >
          <Plus className="w-4 h-4" /> 新建工程
        </button>
      </section>

      {/* ③ 台账主表 */}
      <section className="lg-table-wrap">
        <div className="lg-table-head">
          <span>工程台账</span>
          <span className="lg-count">
            <Activity className="w-3.5 h-3.5" />
            共 {filtered.length} 条 · 第 {safePage}/{pageCount} 页
          </span>
        </div>
        <table className="lg-table">
          <thead>
            <tr>
              <th>工程编号</th>
              <th>工程名称</th>
              <th>类型</th>
              <th>生命周期</th>
              <th>运行状态</th>
              <th>健康指数</th>
              <th>传感器在线</th>
              <th>最近预警</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => (
              <tr key={r.code} onClick={() => setDetail(r)}>
                <td className="mono lgc">{r.code}</td>
                <td>
                  <div className="lg-name">{r.name}</div>
                  <div className="lg-sub">{r.level} · {r.district}</div>
                </td>
                <td>{r.projectType}</td>
                <td>
                  <span className="lg-stage" style={{ color: STAGE_COLOR[r.lifecycle], borderColor: STAGE_COLOR[r.lifecycle] }}>
                    {r.lifecycle}
                  </span>
                </td>
                <td>
                  <span className={RUN_BADGE[r.runStatus]}>{RUN_TEXT[r.runStatus]}</span>
                </td>
                <td>
                  <div className="lg-health">
                    <span className="track"><span className="fill" style={{ width: `${r.health}%`, background: r.health >= 80 ? '#10b981' : r.health >= 60 ? 'var(--zhfr-primary)' : '#ef4444' }} /></span>
                    <span className="num">{r.health}</span>
                  </div>
                </td>
                <td className="mono">
                  <span style={{ color: r.onlineDevices === r.totalDevices && r.totalDevices ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)' }}>
                    {r.onlineDevices}/{r.totalDevices}
                  </span>
                </td>
                <td className="mono" style={{ color: r.alertTime ? 'var(--zhfr-state-warning)' : 'var(--zhfr-muted-foreground)' }}>
                  {r.alertTime ?? '—'}
                </td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr><td colSpan={8} className="lg-empty">未找到匹配工程</td></tr>
            )}
          </tbody>
        </table>

        {/* 分页 */}
        <div className="lg-pager">
          <button disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>上一页</button>
          <span className="mono">{safePage} / {pageCount}</span>
          <button disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}>下一页</button>
        </div>
      </section>

      {/* ④ 详情抽屉 */}
      {detail && (
        <>
          <div className="lg-mask" onClick={() => setDetail(null)} />
          <aside className="lg-drawer">
            <div className="lg-drawer-head">
              <span className="mono" style={{ color: 'var(--zhfr-primary)', fontSize: 11 }}>{detail.code}</span>
              <button className="lg-clear" onClick={() => setDetail(null)}><X className="w-4 h-4" /></button>
            </div>
            <h3 className="lg-drawer-title">{detail.name}</h3>
            <div className="lg-drawer-status">
              <span className="lg-stage" style={{ color: STAGE_COLOR[detail.lifecycle], borderColor: STAGE_COLOR[detail.lifecycle] }}>{detail.lifecycle}</span>
              <span className={RUN_BADGE[detail.runStatus]}>{RUN_TEXT[detail.runStatus]}</span>
              <span className="lg-stage" style={{ color: detail.onlineDevices === detail.totalDevices && detail.totalDevices ? '#10b981' : '#ef4444', borderColor: detail.onlineDevices === detail.totalDevices && detail.totalDevices ? '#10b981' : '#ef4444' }}>
                在线 {detail.onlineDevices}/{detail.totalDevices}
              </span>
            </div>

            <div className="lg-drawer-grid">
              <div><span>工程类型</span><b>{detail.projectType}</b></div>
              <div><span>防护等级</span><b>{detail.level}</b></div>
              <div><span>容纳能力</span><b>{detail.capacity}</b></div>
              <div><span>所属区域</span><b>{detail.district}</b></div>
              <div><span>健康指数</span><b>{detail.health}</b></div>
              <div><span>最近巡检</span><b>{detail.lastCheck ?? '—'}</b></div>
              <div><span>负责人</span><b>{detail.manager}</b></div>
              <div><span>联系电话</span><b className="mono">{detail.phone}</b></div>
            </div>

            <div className="lg-drawer-note">
              <MapPin className="w-3.5 h-3.5" /> 状态描述：{detail.statusText}
            </div>

            <div className="lg-quick-title">快捷入口</div>
            <div className="lg-quick">
              <button onClick={() => navTo('/twin')}><Boxes className="w-4 h-4" />工程孪生体</button>
              <button onClick={() => navTo('/monitor')}><Eye className="w-4 h-4" />实时监测</button>
              <button onClick={() => navTo('/inspection')}><ClipboardList className="w-4 h-4" />发起巡检</button>
              <button onClick={() => navTo('/rectify')}><FileText className="w-4 h-4" />整改闭环</button>
            </div>

            <div className="lg-quick-title"><ShieldCheck className="w-4 h-4" style={{ verticalAlign: -2 }} /> 能力面板</div>
            <div className="lg-bar">
              <span>传感器在线率</span>
              <span className="mono" style={{ color: '#10b981' }}>{detail.totalDevices ? Math.round((detail.onlineDevices / detail.totalDevices) * 100) : 0}%</span>
            </div>
            <div className="lg-bar">
              <span>健康指数</span>
              <span className="mono" style={{ color: detail.health >= 80 ? '#10b981' : detail.health >= 60 ? 'var(--zhfr-primary)' : '#ef4444' }}>{detail.health} / 100</span>
            </div>

            <button className="lg-open" onClick={() => { setDetail(null); navigate('/twin'); }}>
              <MonitorUp className="w-4 h-4" /> 打开工程档案详情
            </button>
          </aside>
        </>
      )}
    </div>
  );
}