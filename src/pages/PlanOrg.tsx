import { useState, useMemo, useCallback } from 'react';
import {
  FolderOpen,
  Folder,
  FileText,
  ChevronRight,
  ChevronDown,
  GitBranch,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Layers,
  Zap,
  ListChecks,
  Users,
  Package,
  Clock,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import {
  ORG_TREE,
  MOUNTED_SLICES,
  VALIDATION_RULES,
  LEVEL_LABELS,
  LEVEL_COLORS,
} from '@/data/mock/planOrg';
import type { OrgNode, PlanLevel } from '@/data/mock/planOrg';
import { useToastStore } from '@/store/toastStore';

const LEVEL_ICONS: Record<PlanLevel, typeof FolderOpen> = {
  overall: ShieldCheck,
  special: FolderOpen,
  department: Folder,
  scene: FileText,
};

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  active: { label: '在用', cls: 'po-badge active' },
  draft: { label: '草稿', cls: 'po-badge draft' },
  reviewing: { label: '评审中', cls: 'po-badge reviewing' },
};

const SLICE_TYPE_LABELS: Record<string, string> = {
  trigger: '触发条件',
  action: '处置步骤',
  role: '责任岗位',
  resource: '资源需求',
  deadline: '时限要求',
};

const SLICE_TYPE_COLORS: Record<string, string> = {
  trigger: '#ef4444',
  action: '#00d4ff',
  role: '#10b981',
  resource: '#f59e0b',
  deadline: '#8b5cf6',
};

const SLICE_TYPE_ICONS: Record<string, typeof Zap> = {
  trigger: Zap,
  action: ListChecks,
  role: Users,
  resource: Package,
  deadline: Clock,
};

// 递归树节点
function TreeNode({
  node,
  depth,
  expandedIds,
  onToggle,
  selectedId,
  onSelect,
}: {
  node: OrgNode;
  depth: number;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  selectedId: string | null;
  onSelect: (node: OrgNode) => void;
}) {
  const hasChildren = !!node.children?.length;
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;
  const Icon = LEVEL_ICONS[node.level];
  const statusInfo = STATUS_MAP[node.status];

  return (
    <>
      <div
        className={`po-tree-row ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: depth * 20 + 8 }}
        onClick={() => onSelect(node)}
      >
        {hasChildren ? (
          <button
            type="button"
            className="po-tree-toggle"
            onClick={(e) => { e.stopPropagation(); onToggle(node.id); }}
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <span className="po-tree-leaf" />
        )}
        <span className="po-tree-icon" style={{ color: LEVEL_COLORS[node.level] }}>
          <Icon className="w-4 h-4" />
        </span>
        <span className="po-tree-name">{node.name}</span>
        <span className="po-tree-version">{node.version}</span>
        <span className="po-tree-slices">{node.sliceCount} 切片</span>
        <span className={statusInfo.cls}>{statusInfo.label}</span>
      </div>
      {hasChildren && isExpanded && node.children!.map((child) => (
        <TreeNode
          key={child.id}
          node={child}
          depth={depth + 1}
          expandedIds={expandedIds}
          onToggle={onToggle}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}

// 递归查找节点
function findNode(nodes: OrgNode[], id: string): OrgNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) {
      const found = findNode(n.children, id);
      if (found) return found;
    }
  }
  return null;
}

// 递归统计
function countAll(nodes: OrgNode[]): { total: number; slices: number; byLevel: Record<PlanLevel, number> } {
  let total = 0;
  let slices = 0;
  const byLevel: Record<PlanLevel, number> = { overall: 0, special: 0, department: 0, scene: 0 };
  const walk = (ns: OrgNode[]) => {
    for (const n of ns) {
      total++;
      slices += n.sliceCount;
      byLevel[n.level]++;
      if (n.children) walk(n.children);
    }
  };
  walk(nodes);
  return { total, slices, byLevel };
}

export default function PlanOrg() {
  const push = useToastStore((s) => s.push);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['n1', 'n1-1', 'n1-2', 'n1-3']));
  const [selectedId, setSelectedId] = useState<string>('n1-1-1');
  const [keyword, setKeyword] = useState('');
  const [activeSliceTab, setActiveSliceTab] = useState<string>('all');

  const stats = useMemo(() => countAll(ORG_TREE), []);
  const selectedNode = useMemo(() => findNode(ORG_TREE, selectedId), [selectedId]);

  // 过滤切片
  const filteredSlices = useMemo(() => {
    if (activeSliceTab === 'all') return MOUNTED_SLICES;
    return MOUNTED_SLICES.filter((s) => s.type === activeSliceTab);
  }, [activeSliceTab]);

  const toggleNode = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleAddNode = useCallback(() => {
    push('请在右侧详情中配置新节点', 'info');
  }, [push]);

  const handleMountSlice = useCallback(() => {
    push('已从待挂载切片中选择并装载', 'success');
  }, [push]);

  return (
    <div className="po-shell">
      {/* 顶部 KPI */}
      <section className="wo-kpi-row">
        {([
          { label: '体系预案', value: stats.total, unit: '份', icon: GitBranch, color: 'var(--zhfr-primary)' },
          { label: '已挂载切片', value: stats.slices, unit: '个', icon: Layers, color: 'var(--zhfr-state-success)' },
          { label: '体系层级', value: 4, unit: '级', icon: ShieldCheck, color: '#8b5cf6' },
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
        {/* 四级层级分布 */}
        <div className="po-level-stats">
          {(['overall', 'special', 'department', 'scene'] as PlanLevel[]).map((lv) => (
            <div key={lv} className="po-level-stat">
              <span className="po-level-dot" style={{ background: LEVEL_COLORS[lv] }} />
              <span className="po-level-label">{LEVEL_LABELS[lv]}</span>
              <span className="po-level-count">{stats.byLevel[lv]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 主体两列 */}
      <div className="po-body">
        {/* ========== 左列：体系树 ========== */}
        <aside className="po-panel po-tree-panel">
          <div className="po-panel-head">
            <span className="po-panel-title">
              <span className="bar" />
              四级预案体系树
            </span>
            <button className="po-add-btn" onClick={handleAddNode}>
              <Plus className="w-3.5 h-3.5" /> 新增
            </button>
          </div>

          <div className="po-tree-search">
            <Search className="w-3.5 h-3.5" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索预案节点..."
            />
          </div>

          <div className="po-tree-scroll">
            {ORG_TREE.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                depth={0}
                expandedIds={expandedIds}
                onToggle={toggleNode}
                selectedId={selectedId}
                onSelect={(n) => setSelectedId(n.id)}
              />
            ))}
          </div>

          {/* 层级图例 */}
          <div className="po-legend">
            {(['overall', 'special', 'department', 'scene'] as PlanLevel[]).map((lv) => (
              <div key={lv} className="po-legend-item">
                <span className="po-legend-dot" style={{ background: LEVEL_COLORS[lv] }} />
                {LEVEL_LABELS[lv]}
              </div>
            ))}
          </div>
        </aside>

        {/* ========== 右列：节点详情 + 挂载切片 + 层级校验 ========== */}
        <section className="po-panel po-detail-panel">
          {selectedNode ? (
            <>
              {/* 节点详情头部 */}
              <div className="po-detail-head">
                <div className="po-detail-head-main">
                  <span className="po-detail-level" style={{ color: LEVEL_COLORS[selectedNode.level], borderColor: LEVEL_COLORS[selectedNode.level] }}>
                    {LEVEL_LABELS[selectedNode.level]}
                  </span>
                  <h2 className="po-detail-name">{selectedNode.name}</h2>
                  <span className={STATUS_MAP[selectedNode.status].cls}>
                    {STATUS_MAP[selectedNode.status].label}
                  </span>
                </div>
                <div className="po-detail-meta">
                  <span>版本 <b>{selectedNode.version}</b></span>
                  <span className="po-detail-sep" />
                  <span>{selectedNode.sliceCount} 个切片</span>
                  <span className="po-detail-sep" />
                  <span>更新 {selectedNode.updateTime}</span>
                </div>
              </div>

              <div className="po-detail-body">
                {/* 挂载切片 */}
                <div className="po-section">
                  <div className="po-section-head">
                    <span className="po-section-title">
                      <Layers className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
                      挂载切片
                    </span>
                    <button className="po-action-btn" onClick={handleMountSlice}>
                      <Upload className="w-3.5 h-3.5" /> 装载切片
                    </button>
                  </div>

                  {/* 要素标签 */}
                  <div className="po-slice-tabs">
                    {[
                      { key: 'all', label: '全部' },
                      { key: 'trigger', label: '触发条件' },
                      { key: 'action', label: '处置步骤' },
                      { key: 'role', label: '责任岗位' },
                      { key: 'resource', label: '资源需求' },
                      { key: 'deadline', label: '时限要求' },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        className={`po-slice-tab ${activeSliceTab === tab.key ? 'active' : ''}`}
                        onClick={() => setActiveSliceTab(tab.key)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* 切片列表 */}
                  <div className="po-slice-list">
                    {filteredSlices.length === 0 && (
                      <div className="po-empty-slice">该类型暂无切片</div>
                    )}
                    {filteredSlices.map((slice) => {
                      const Icon = SLICE_TYPE_ICONS[slice.type];
                      const color = SLICE_TYPE_COLORS[slice.type];
                      return (
                        <div key={slice.id} className="po-slice-card" style={{ borderLeftColor: color }}>
                          <div className="po-slice-head">
                            <span className="po-slice-type" style={{ color }}>
                              <Icon className="w-3.5 h-3.5" />
                              {SLICE_TYPE_LABELS[slice.type]}
                            </span>
                            <span className="po-slice-src">来源：{slice.sourcePlan}</span>
                          </div>
                          <div className="po-slice-content">{slice.content}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 层级校验 */}
                <div className="po-section">
                  <div className="po-section-head">
                    <span className="po-section-title">
                      <GitBranch className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
                      层级校验
                    </span>
                    <span className="po-qa-summary">
                      {VALIDATION_RULES.filter((r) => r.passed).length} / {VALIDATION_RULES.length} 通过
                    </span>
                  </div>
                  <div className="po-rules">
                    {VALIDATION_RULES.map((rule, idx) => {
                      const Icon = rule.passed ? CheckCircle : AlertCircle;
                      const color = rule.passed ? 'var(--zhfr-state-success)' : 'var(--zhfr-state-error)';
                      return (
                        <div key={idx} className={`po-rule ${rule.passed ? 'pass' : 'fail'}`}>
                          <Icon className="w-3.5 h-3.5" style={{ color }} />
                          <span className="po-rule-text">{rule.rule}</span>
                          {rule.detail && <span className="po-rule-detail">{rule.detail}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="po-idle">
              <FileText className="w-8 h-8" style={{ color: 'var(--zhfr-muted-foreground)' }} />
              <span>请选择左侧体系树节点</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
