import { useState, useMemo, useCallback } from 'react';
import {
  Network,
  GitBranch,
  Book,
  Search,
  FolderTree,
  Database,
  Link as LinkIcon,
  FileQuestion,
  FileText,
  FileCheck,
  Folder,
  ChevronRight,
  ChevronDown,
  Shuffle,
} from 'lucide-react';
import {
  ONTOLOGY_CLASSES,
  RELATION_TYPES,
  GRAPH_NODES,
  GRAPH_EDGES,
  KNOWLEDGE_ENTRIES,
  KNOWLEDGE_TYPES,
} from '@/data/mock/ontology';
import type { OntologyClass, KnowledgeEntry } from '@/data/mock/ontology';
import { useToastStore } from '@/store/toastStore';

const TYPE_ICONS: Record<string, typeof FileText> = {
  rule: FileQuestion,
  definition: FileText,
  standard: FileCheck,
  case: Folder,
};

export default function Ontology() {
  const push = useToastStore((s) => s.push);
  const [activeTab, setActiveTab] = useState<'graph' | 'knowledge'>('graph');
  const [keyword, setKeyword] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['c1', 'c2', 'c3', 'c4']));
  const [selectedClassId, setSelectedClassId] = useState<string>('c1');
  const [knowledgeTypeFilter, setKnowledgeTypeFilter] = useState<string>('all');
  const [selectedKnowledgeId, setSelectedKnowledgeId] = useState<string | null>('k1');
  const [visibleRelations, setVisibleRelations] = useState<Set<string>>(new Set(RELATION_TYPES.map((r) => r.key)));

  // 统计
  const stats = useMemo(() => {
    let classCount = 0, instCount = 0, relCount = 0;
    const walk = (items: OntologyClass[]) => {
      items.forEach((it) => {
        classCount++;
        instCount += it.instanceCount;
        relCount += it.relationCount;
        if (it.children) walk(it.children);
      });
    };
    walk(ONTOLOGY_CLASSES);
    return {
      classes: classCount,
      instances: instCount,
      relations: relCount,
      edges: GRAPH_EDGES.length,
      relationsKinds: RELATION_TYPES.length,
      knowledge: KNOWLEDGE_ENTRIES.length,
    };
  }, []);

  // 递归过滤树（保留匹配节点的祖先路径）
  const filterTree = useCallback((items: OntologyClass[], kw: string): OntologyClass[] => {
    const res: OntologyClass[] = [];
    for (const it of items) {
      const kids = it.children ? filterTree(it.children, kw) : [];
      if (!kw || it.name.toLowerCase().includes(kw) || kids.length > 0) {
        res.push({ ...it, children: kids.length || it.children ? kids : undefined });
      }
    }
    return res;
  }, []);

  const treeClasses = useMemo(() => filterTree(ONTOLOGY_CLASSES, keyword.trim().toLowerCase()), [keyword, filterTree]);

  const selectedClass = useMemo(() => {
    const find = (items: OntologyClass[]): OntologyClass | null => {
      for (const it of items) {
        if (it.id === selectedClassId) return it;
        if (it.children) {
          const r = find(it.children);
          if (r) return r;
        }
      }
      return null;
    };
    return find(ONTOLOGY_CLASSES);
  }, [selectedClassId]);

  // 过滤知识条目
  const filteredKnowledge = useMemo(() => {
    return KNOWLEDGE_ENTRIES.filter((k) => {
      if (keyword && !k.title.toLowerCase().includes(keyword.toLowerCase()) && !k.content.toLowerCase().includes(keyword.toLowerCase())) return false;
      if (knowledgeTypeFilter !== 'all' && k.type !== knowledgeTypeFilter) return false;
      return true;
    });
  }, [keyword, knowledgeTypeFilter]);

  const selectedKnowledge = KNOWLEDGE_ENTRIES.find((k) => k.id === selectedKnowledgeId);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }, []);

  const handleSelectClass = useCallback((cls: OntologyClass) => {
    setSelectedClassId(cls.id);
    push(`选中本体类「${cls.name}」(${cls.instanceCount} 实例 / ${cls.relationCount} 关系)`, 'info');
  }, [push]);

  const handleSelectKnowledge = useCallback((k: KnowledgeEntry) => {
    setSelectedKnowledgeId(k.id);
  }, []);

  const toggleRelationVisible = useCallback((key: string) => {
    setVisibleRelations((prev) => {
      const n = new Set(prev);
      if (n.has(key)) n.delete(key); else n.add(key);
      return n;
    });
  }, []);

  // 图谱：过滤不可见关系类型的边
  const visibleEdges = useMemo(() => {
    return GRAPH_EDGES.filter((e) => visibleRelations.has(e.type));
  }, [visibleRelations]);

  // 选中类高亮图谱节点（包含选中类的所有后代）
  const highlightedNodeIds = useMemo(() => {
    if (!selectedClass) return new Set<string>();
    const ids = new Set<string>([selectedClass.id]);
    const collect = (items?: OntologyClass[]) => {
      if (!items) return;
      items.forEach((it) => {
        if (ids.has(it.parentId ?? '')) ids.add(it.id);
        if (it.children) collect(it.children);
      });
    };
    // 多次迭代以收集间接后代
    for (let i = 0; i < 4; i++) collect(ONTOLOGY_CLASSES.flatMap((c) => c.children ?? [c]));
    return ids;
  }, [selectedClass]);

  // ==== 递归渲染树节点 ====
  const renderTreeNode = (items: OntologyClass[]): JSX.Element[] => {
    return items.map((it) => {
      const hasChildren = !!it.children?.length;
      const expanded = expandedIds.has(it.id);
      const isSelected = it.id === selectedClassId;
      return (
        <div key={it.id}>
          <div
            className={`ot-node ${isSelected ? 'selected' : ''}`}
            style={{ paddingLeft: 10 + it.depth * 14 }}
          >
            <button
              className="ot-node-toggle"
              onClick={() => hasChildren && toggleExpand(it.id)}
              style={{ visibility: hasChildren ? 'visible' : 'hidden' }}
            >
              {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            <div
              className="ot-node-body"
              onClick={() => handleSelectClass(it)}
            >
              <span className="ot-node-dot" style={{ background: it.color }} />
              <span className="ot-node-name">{it.name}</span>
              <span className="ot-node-count">{it.instanceCount}</span>
            </div>
          </div>
          {hasChildren && expanded && renderTreeNode(it.children!)}
        </div>
      );
    });
  };

  return (
    <div className="ot-shell">
      {/* 顶部 KPI */}
      <section className="wo-kpi-row">
        {([
          { label: '本体类', value: stats.classes, unit: '个', icon: FolderTree, color: 'var(--zhfr-primary)' },
          { label: '实例', value: stats.instances, unit: '条', icon: Database, color: '#8b5cf6' },
          { label: '关系三元组', value: stats.relations, unit: '条', icon: GitBranch, color: 'var(--zhfr-state-warning)' },
          { label: '关系类型', value: stats.relationsKinds, unit: '种', icon: LinkIcon, color: '#10b981' },
          { label: '知识条目', value: stats.knowledge, unit: '条', icon: Book, color: '#ec4899' },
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

      {/* Tab 切换 + 搜索 */}
      <div className="cr-tabbar">
        <div className="cr-tabs">
          <button className={`cr-tab ${activeTab === 'graph' ? 'active' : ''}`} onClick={() => setActiveTab('graph')}>
            <Network className="w-3.5 h-3.5" /> 本体图谱
          </button>
          <button className={`cr-tab ${activeTab === 'knowledge' ? 'active' : ''}`} onClick={() => { setActiveTab('knowledge'); setKnowledgeTypeFilter('all'); }}>
            <Book className="w-3.5 h-3.5" /> 知识库 ({stats.knowledge})
          </button>
        </div>
        <div className="cr-search">
          <Search className="w-3.5 h-3.5" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={activeTab === 'graph' ? '搜索本体类...' : '搜索知识...'}
          />
        </div>
      </div>

      <div className="ot-content">
        {/* ============ 本体图谱 Tab ============ */}
        {activeTab === 'graph' && (
          <>
            <div className="ot-graph-left">
              {/* 本体树 */}
              <div className="csh-panel ot-tree">
                <div className="csh-panel-head">
                  <span className="csh-panel-title"><span className="bar" /> 本体类树</span>
                </div>
                <div className="ot-tree-list">
                  {renderTreeNode(treeClasses)}
                  {treeClasses.length === 0 && <div className="cr-empty">无匹配类</div>}
                </div>
              </div>

              {/* 关系类型筛选 */}
              <div className="csh-panel ot-rel">
                <div className="csh-panel-head">
                  <span className="csh-panel-title"><span className="bar" /> 关系类型</span>
                  <span className="csh-qa-summary">{visibleRelations.size} / {RELATION_TYPES.length} 显示</span>
                </div>
                <div className="ot-rel-list">
                  {RELATION_TYPES.map((r) => {
                    const on = visibleRelations.has(r.key);
                    return (
                      <button
                        key={r.key}
                        className={`ot-rel-chip ${on ? 'on' : ''}`}
                        onClick={() => toggleRelationVisible(r.key)}
                      >
                        <span className="ot-rel-line" style={{ borderColor: r.color }} />
                        <span className="ot-rel-name">{r.label}</span>
                        <span className="ot-rel-count">{r.count}</span>
                        {r.direction === 'bidirectional' && <Shuffle className="w-2.5 h-2.5 ot-rel-bid" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 选中类详情 */}
              {selectedClass && (
                <div className="csh-panel ot-class-detail">
                  <div className="csh-panel-head">
                    <span className="csh-panel-title"><span className="bar" /> 类详情</span>
                  </div>
                  <div className="ot-detail-body">
                    <div className="ot-detail-head">
                      <span className="ot-node-dot" style={{ background: selectedClass.color }} />
                      <span className="ot-detail-name">{selectedClass.name}</span>
                    </div>
                    <div className="csh-detail-row"><span className="csh-detail-label">层级</span><span className="csh-detail-value">Level {selectedClass.depth}</span></div>
                    <div className="csh-detail-row"><span className="csh-detail-label">实例数</span><span className="csh-detail-value ot-mono">{selectedClass.instanceCount}</span></div>
                    <div className="csh-detail-row"><span className="csh-detail-label">关系数</span><span className="csh-detail-value ot-mono">{selectedClass.relationCount}</span></div>
                    <div className="csh-detail-row"><span className="csh-detail-label">父类</span><span className="csh-detail-value">{selectedClass.parentId ? ONTOLOGY_CLASSES[0]?.children?.find((c) => c.id === selectedClass.parentId)?.name ?? selectedClass.parentId : '根类'}</span></div>
                    <div className="csh-detail-row"><span className="csh-detail-label">子类数</span><span className="csh-detail-value">{selectedClass.children?.length ?? 0}</span></div>
                  </div>
                </div>
              )}
            </div>

            {/* 图谱画布 + 节点列表 */}
            <div className="ot-graph-center">
              <div className="csh-panel ot-graph-canvas">
                <div className="csh-panel-head">
                  <span className="csh-panel-title"><span className="bar" /> 实体关系图谱</span>
                </div>
                <div className="ot-graph-area">
                  <svg className="ot-graph-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {/* 边 */}
                    {visibleEdges.map((edge) => {
                      const a = GRAPH_NODES.find((n) => n.id === edge.from);
                      const b = GRAPH_NODES.find((n) => n.id === edge.to);
                      if (!a || !b) return null;
                      const hi = highlightedNodeIds.has(a.id) || highlightedNodeIds.has(b.id);
                      return (
                        <g key={edge.id}>
                          <line
                            x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                            stroke={edge.color}
                            strokeWidth={hi ? 0.35 : 0.18}
                            strokeOpacity={hi ? 0.85 : 0.45}
                            strokeDasharray={edge.type === 'part_of' ? '' : '0.8 0.4'}
                          />
                          {/* 类型标签 */}
                          <rect
                            x={(a.x + b.x) / 2 - 2.8}
                            y={(a.y + b.y) / 2 - 0.8}
                            width="5.6" height="1.6"
                            rx="0.4"
                            fill="rgba(10,20,32,0.85)"
                            stroke={edge.color}
                            strokeOpacity="0.5"
                            strokeWidth="0.08"
                          />
                          <text
                            x={(a.x + b.x) / 2}
                            y={(a.y + b.y) / 2 + 0.3}
                            textAnchor="middle"
                            fontSize="1.2"
                            fill={edge.color}
                          >{RELATION_TYPES.find((r) => r.key === edge.type)?.label ?? edge.type}</text>
                        </g>
                      );
                    })}
                  </svg>
                  {/* 节点 DOM 覆盖层（方便点击/悬停） */}
                  <div className="ot-nodes-layer">
                    {GRAPH_NODES.map((n) => {
                      const highlighted = highlightedNodeIds.has(n.id) || selectedClass?.id === n.id;
                      const sizeMap = { 1: 32, 2: 40, 3: 52, 4: 66 };
                      const size = sizeMap[n.size as keyof typeof sizeMap];
                      return (
                        <button
                          key={n.id}
                          className={`ot-node-bubble ${highlighted ? 'highlighted' : ''}`}
                          style={{
                            left: `${n.x}%`,
                            top: `${n.y}%`,
                            width: size,
                            height: size,
                            background: `${n.color}20`,
                            borderColor: highlighted ? n.color : `${n.color}80`,
                            color: n.color,
                            boxShadow: highlighted ? `0 0 20px ${n.color}50` : 'none',
                          }}
                          onClick={() => {
                            // 找到对应本体类（若存在）
                            const find = (items: OntologyClass[]): OntologyClass | null => {
                              for (const it of items) {
                                if (it.id === n.id) return it;
                                if (it.children) { const r = find(it.children); if (r) return r; }
                              }
                              return null;
                            };
                            const cls = find(ONTOLOGY_CLASSES);
                            if (cls) handleSelectClass(cls);
                            else push(`节点「${n.label}」`, 'info');
                          }}
                          title={n.label}
                        >
                          {n.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ============ 知识库 Tab ============ */}
        {activeTab === 'knowledge' && (
          <>
            <div className="cr-filter-row">
              <button className={`cr-phase-tab ${knowledgeTypeFilter === 'all' ? 'active' : ''}`} onClick={() => setKnowledgeTypeFilter('all')}>全部</button>
              {Object.entries(KNOWLEDGE_TYPES).map(([key, info]) => {
                const count = KNOWLEDGE_ENTRIES.filter((a) => a.type === key).length;
                return (
                  <button
                    key={key}
                    className={`cr-phase-tab ${knowledgeTypeFilter === key ? 'active' : ''}`}
                    onClick={() => setKnowledgeTypeFilter(key)}
                    style={knowledgeTypeFilter === key ? { borderColor: info.color, color: info.color } : {}}
                  >
                    {info.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="ot-knowledge-body">
              {/* 左：知识列表 */}
              <div className="ot-knowledge-list">
                {filteredKnowledge.map((k) => {
                  const tinfo = KNOWLEDGE_TYPES[k.type];
                  const TIcon = TYPE_ICONS[k.type];
                  return (
                    <div
                      key={k.id}
                      className={`ot-k-entry ${selectedKnowledgeId === k.id ? 'selected' : ''}`}
                      onClick={() => handleSelectKnowledge(k)}
                    >
                      <div className="ot-k-head">
                        <span className="ot-k-type" style={{ color: tinfo.color, borderColor: tinfo.color }}>
                          <TIcon className="w-2.5 h-2.5" /> {tinfo.label}
                        </span>
                        <span className="ot-k-title">{k.title}</span>
                      </div>
                      <div className="ot-k-meta">
                        <span style={{ color: 'var(--zhfr-muted-foreground)' }}>{k.className}</span>
                        <span className="pa-sep" />
                        <span>{k.updateDate}</span>
                      </div>
                    </div>
                  );
                })}
                {filteredKnowledge.length === 0 && <div className="cr-empty">无匹配知识条目</div>}
              </div>

              {/* 右：知识详情 */}
              <div className="csh-panel ot-knowledge-detail">
                {selectedKnowledge ? (() => {
                  const tinfo = KNOWLEDGE_TYPES[selectedKnowledge.type];
                  const TIcon = TYPE_ICONS[selectedKnowledge.type];
                  return (
                    <>
                      <div className="csh-panel-head">
                        <span className="csh-panel-title"><span className="bar" /> 知识详情</span>
                        <span className="pa-kpi-sub">{selectedKnowledge.updateDate}</span>
                      </div>
                      <div className="ot-k-detail">
                        <div className="ot-k-detail-head">
                          <span className="ot-k-type-big" style={{ color: tinfo.color, borderColor: tinfo.color }}>
                            <TIcon className="w-3 h-3" /> {tinfo.label}
                          </span>
                          <h3 className="ot-k-detail-title">{selectedKnowledge.title}</h3>
                        </div>
                        <div className="ot-k-detail-meta">
                          <span>关联本体：<strong>{selectedKnowledge.className}</strong></span>
                          <span className="pa-sep" />
                          <span>贡献：{selectedKnowledge.author}</span>
                        </div>
                        <div className="ot-k-detail-content">{selectedKnowledge.content}</div>
                        {selectedKnowledge.refs.length > 0 && (
                          <div className="ot-k-detail-refs">
                            <span className="ot-k-refs-title">关联条目</span>
                            <div className="ot-k-refs-list">
                              {selectedKnowledge.refs.map((refId) => {
                                const ref = KNOWLEDGE_ENTRIES.find((x) => x.id === refId);
                                if (!ref) return null;
                                const rinfo = KNOWLEDGE_TYPES[ref.type];
                                return (
                                  <button
                                    key={refId}
                                    className="ot-k-ref-chip"
                                    onClick={() => handleSelectKnowledge(ref)}
                                  >
                                    <span style={{ color: rinfo.color }}>●</span>
                                    {ref.title}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  );
                })() : (
                  <div className="csh-idle">选中左侧条目查看详情</div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
