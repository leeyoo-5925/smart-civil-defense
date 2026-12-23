// 档案资料面板
import { useMemo, useState } from 'react';
import {
  Search,
  FileText,
  FolderOpen,
  Download,
  Eye,
  File,
  FileClock,
} from 'lucide-react';
import {
  ARCHIVE_CATS,
  ARCHIVE_DOCS,
  type ArchiveDoc,
} from '@/data/mock/twin-sub';
import { Donut, VBar } from './Charts';
import { useToastStore } from '@/store/toastStore';

const CAT_ICONS: Record<ArchiveDoc['category'], typeof FileText> = {
  规划审批: FileClock,
  设计施工: FileText,
  竣工验收: FolderOpen,
  运维维保: File,
  权属资料: FileText,
};

const STATUS_STYLE: Record<ArchiveDoc['status'], { color: string; bg: string }> = {
  归档: { color: 'var(--zhfr-muted-foreground)', bg: 'var(--zhfr-muted)' },
  在用: { color: 'var(--zhfr-state-success)', bg: 'rgba(16,185,129,0.12)' },
  待补: { color: 'var(--zhfr-state-warning)', bg: 'rgba(245,158,11,0.12)' },
};

const CAT_COLOR: Record<ArchiveDoc['category'], string> = {
  规划审批: '#00d4ff',
  设计施工: '#10b981',
  竣工验收: '#f59e0b',
  运维维保: '#a78bfa',
  权属资料: '#f472b6',
};

export default function TwinArchives() {
  const push = useToastStore((s) => s.push);
  const [cat, setCat] = useState<'全部' | ArchiveDoc['category']>('全部');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    return ARCHIVE_DOCS.filter(
      (d) =>
        (cat === '全部' || d.category === cat) &&
        (!query.trim() || d.name.includes(query.trim()) || d.id.includes(query.trim()))
    );
  }, [cat, query]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    ARCHIVE_DOCS.forEach((d) => m.set(d.category, (m.get(d.category) ?? 0) + 1));
    return m;
  }, []);

  // —— 图表派生数据 ——
  const donutItems = useMemo(
    () =>
      ARCHIVE_CATS.filter((c) => c !== '全部').map((c) => ({
        label: c,
        value: ARCHIVE_DOCS.filter((d) => d.category === c).length,
        color: CAT_COLOR[c as ArchiveDoc['category']],
      })),
    []
  );
  const yearBars = useMemo(() => {
    const m = new Map<string, number>();
    ARCHIVE_DOCS.forEach((d) => {
      const y = d.date.slice(0, 4);
      m.set(y, (m.get(y) ?? 0) + 1);
    });
    return [...m.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([label, value]) => ({
      label,
      stacks: [{ value, color: '#00d4ff' }],
    }));
  }, []);

  return (
    <div className="ts-panel">
      {/* 概览统计 */}
      <div className="ts-stat-row">
        {[
          { label: '档案总数', value: ARCHIVE_DOCS.length, color: 'var(--zhfr-primary)' },
          { label: '在用文档', value: ARCHIVE_DOCS.filter((d) => d.status === '在用').length, color: 'var(--zhfr-state-success)' },
          { label: '已归档', value: ARCHIVE_DOCS.filter((d) => d.status === '归档').length, color: 'var(--zhfr-muted-foreground)' },
          { label: '待补充', value: ARCHIVE_DOCS.filter((d) => d.status === '待补').length, color: 'var(--zhfr-state-warning)' },
        ].map((s) => (
          <div className="ts-stat-card" key={s.label}>
            <div className="ts-stat-lbl">{s.label}</div>
            <div className="ts-stat-val" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* 可视化图表 */}
      <div className="ts-chart-row">
        <div className="ts-chart-card">
          <div className="ts-card-head"><span>档案分类构成</span></div>
          <div className="ts-chart-body"><Donut items={donutItems} centerLabel="档案总数" centerValue={String(ARCHIVE_DOCS.length)} /></div>
        </div>
        <div className="ts-chart-card">
          <div className="ts-card-head"><span>档案归集年份分布</span><span className="ts-card-sub">按归档年度</span></div>
          <div className="ts-chart-body"><VBar categories={yearBars} /></div>
        </div>
      </div>

      {/* 工具条：分类 + 搜索 */}
      <div className="ts-toolbar">
        <div className="ts-pills">
          {ARCHIVE_CATS.map((c) => (
            <button
              key={c}
              className={`ts-pill${cat === c ? ' active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c}
              <span className={`ts-pill-count${cat === c ? ' active' : ''}`}>
                {c === '全部' ? ARCHIVE_DOCS.length : counts.get(c as ArchiveDoc['category']) ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="ts-search">
          <Search className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-muted-foreground)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索档案名称 / 编号" />
        </div>
      </div>

      {/* 档案列表 */}
      <div className="ts-doc-list">
        {list.length === 0 ? (
          <div className="ts-empty">无匹配档案</div>
        ) : (
          list.map((d) => {
            const Icon = CAT_ICONS[d.category];
            const st = STATUS_STYLE[d.status];
            return (
              <div className="ts-doc" key={d.id}>
                <div className="ts-doc-icon"><Icon className="w-4 h-4" /></div>
                <div className="ts-doc-main">
                  <div className="ts-doc-name">{d.name}</div>
                  <div className="ts-doc-meta">
                    <span>{d.code}</span>
                    <span>{d.category}</span>
                    <span>{d.size}</span>
                    <span>{d.date}</span>
                    <span>{d.owner}</span>
                  </div>
                </div>
                <span className="ts-doc-status" style={{ color: st.color, background: st.bg }}>
                  {d.status}
                </span>
                <div className="ts-doc-actions">
                  <button title="预览" onClick={() => push(`预览：${d.name}`, 'info')}><Eye className="w-4 h-4" /></button>
                  <button title="下载" onClick={() => push(`开始下载：${d.name}`, 'success')}><Download className="w-4 h-4" /></button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}