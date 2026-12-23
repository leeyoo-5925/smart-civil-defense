// ============================================================
// 站新增页面通用概览（轻量占位页）
// 依据功能清单构建：标题 + 说明 + 核心 KPI + 功能结构卡片，
// 保证菜单可导航，后续按功能清单逐页细化。
// ============================================================
import { FileText, ChevronRight, LayoutList } from 'lucide-react';

export interface HopeKpi {
  label: string;
  value: string;
  unit?: string;
}

export interface HopeSection {
  title: string;
  desc: string;
  tag?: string;
}

interface DomainPlaceholderProps {
  code: string;
  title: string;
  desc: string;
  kpis: HopeKpi[];
  sections: HopeSection[];
}

/** 顶部概览统计（复用 wo-kpi 卡片样式） */
function KpiRow({ kpis }: { kpis: HopeKpi[] }) {
  return (
    <div className="wo-kpi-row">
      {kpis.map((k) => (
        <div className="wo-kpi" key={k.label}>
          <div className="lbl">{k.label}</div>
          <div className="val">
            {k.value}
            {k.unit && <span className="unit">{k.unit}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DomainPlaceholder({ code, title, desc, kpis, sections }: DomainPlaceholderProps) {
  return (
    <div className="hope-shell">
      {/* 头栏：页面标识 + 说明 */}
      <header className="hope-head">
        <div className="hope-title">
          <span className="bar" />
          <div>
            <div className="t">
              {title}
              <span className="code">{code}</span>
            </div>
            <p className="d">{desc}</p>
          </div>
        </div>
        <span className="hope-badge">功能清单 · 概览页</span>
      </header>

      {/* KPI 概览 */}
      <KpiRow kpis={kpis} />

      {/* 页面结构卡片 */}
      <div className="hope-body">
        <div className="hope-body-title">
          <LayoutList className="w-4 h-4" />
          页面功能结构（按功能清单规划）
        </div>
        <div className="hope-grid">
          {sections.map((s, i) => (
            <article className="hope-card" key={i}>
              <div className="hc-head">
                <span className="hc-idx">{i + 1}</span>
                {s.title}
                {s.tag && <span className="hc-tag">{s.tag}</span>}
              </div>
              <p className="hc-desc">{s.desc}</p>
              <span className="hc-more">
                待细化 <ChevronRight className="w-3 h-3" />
              </span>
            </article>
          ))}
        </div>
      </div>

      <footer className="hope-foot">
        <FileText className="w-3.5 h-3.5" /> 本页为占位概览，交互细节将按《智慧人防平台页面功能清单与交互逻辑》逐页完善
      </footer>
    </div>
  );
}