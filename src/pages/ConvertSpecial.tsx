import { useState, useMemo, useCallback } from 'react';
import {
  FileText,
  Building2,
  Users,
  Package,
  Zap,
  ListChecks,
  Clock,
  Search,
  Edit3,
  Save,
  X,
  Phone,
  ArrowRight,
  Lock,
  Unlock,
  Box,
} from 'lucide-react';
import {
  SPECIAL_LIST,
  CONVERT_ELEMENTS,
  ROLE_ENTRIES,
  RESOURCE_ENTRIES,
  ELEMENT_LABELS,
  ELEMENT_COLORS,
} from '@/data/mock/convertSpecial';
import type { ElementType, ConvertElement } from '@/data/mock/convertSpecial';
import { useToastStore } from '@/store/toastStore';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  ready: { label: '就绪', cls: 'cs-badge ready' },
  draft: { label: '草稿', cls: 'cs-badge draft' },
  reviewing: { label: '评审中', cls: 'cs-badge reviewing' },
};

const PHASE_MAP: Record<string, { label: string; color: string }> = {
  p1: { label: '早期转换', color: '#00d4ff' },
  p2: { label: '中期转换', color: '#f59e0b' },
  p3: { label: '紧急转换', color: '#ef4444' },
};

const ELEMENT_ICONS: Record<ElementType, typeof Zap> = {
  trigger: Zap,
  action: ListChecks,
  role: Users,
  resource: Package,
  deadline: Clock,
};

const RESOURCE_STATUS_MAP: Record<string, { label: string; icon: typeof Lock; color: string }> = {
  sealed: { label: '封存', icon: Lock, color: 'var(--zhfr-muted-foreground)' },
  unsealed: { label: '已启封', icon: Unlock, color: 'var(--zhfr-state-warning)' },
  in_use: { label: '使用中', icon: Box, color: 'var(--zhfr-state-success)' },
};

const ALL_ELEMENTS: ElementType[] = ['trigger', 'action', 'role', 'resource', 'deadline'];

export default function ConvertSpecial() {
  const push = useToastStore((s) => s.push);
  const [selectedId, setSelectedId] = useState<string>('s1');
  const [keyword, setKeyword] = useState('');
  const [activeTab, setActiveTab] = useState<'elements' | 'roles' | 'resources'>('elements');
  const [activeElement, setActiveElement] = useState<ElementType | 'all'>('all');
  const [activePhase, setActivePhase] = useState<string>('all');
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [elements, setElements] = useState<ConvertElement[]>(CONVERT_ELEMENTS);

  const selected = SPECIAL_LIST.find((s) => s.id === selectedId);

  // 过滤要素
  const filteredElements = useMemo(() => {
    return elements.filter((el) => {
      if (activeElement !== 'all' && el.type !== activeElement) return false;
      if (activePhase !== 'all' && el.phase !== activePhase) return false;
      return true;
    });
  }, [elements, activeElement, activePhase]);

  // 按阶段分组
  const phaseGroups = useMemo(() => {
    const groups: Record<string, ConvertElement[]> = { p1: [], p2: [], p3: [] };
    filteredElements.forEach((el) => groups[el.phase].push(el));
    return groups;
  }, [filteredElements]);

  // 要素统计
  const elementCounts = useMemo(() => {
    const counts: Record<ElementType, number> = { trigger: 0, action: 0, role: 0, resource: 0, deadline: 0 };
    elements.forEach((el) => counts[el.type]++);
    return counts;
  }, [elements]);

  const handleSave = useCallback((id: string, content: string) => {
    setElements((prev) => prev.map((el) => el.id === id ? { ...el, content } : el));
    setEditingId(null);
    push('要素内容已修订', 'success');
  }, [push]);

  const filteredSpecials = useMemo(() => {
    return SPECIAL_LIST.filter((s) => !keyword || s.name.toLowerCase().includes(keyword.toLowerCase()));
  }, [keyword]);

  return (
    <div className="cs-shell">
      {/* 主体两列 */}
      <div className="cs-body">
        {/* ========== 左列：专篇列表 ========== */}
        <aside className="cs-left-panel">
          <div className="cs-panel-head">
            <span className="cs-panel-title">
              <span className="bar" />
              转换专篇
            </span>
            <span className="wo-badge info" style={{ padding: '2px 8px', fontSize: 11 }}>
              {filteredSpecials.length} 个
            </span>
          </div>

          <div className="cs-search">
            <Search className="w-3.5 h-3.5" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索专篇..."
            />
          </div>

          <div className="cs-special-list">
            {filteredSpecials.map((sp) => {
              const statusInfo = STATUS_MAP[sp.status];
              return (
                <div
                  key={sp.id}
                  className={`cs-special-item ${selectedId === sp.id ? 'selected' : ''}`}
                  onClick={() => { setSelectedId(sp.id); setEditMode(false); }}
                >
                  <div className="cs-special-icon">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="cs-special-body">
                    <div className="cs-special-name">{sp.name}</div>
                    <div className="cs-special-meta">
                      <span>{sp.elements} 要素</span>
                      <span>{sp.roles} 岗位</span>
                      <span>{sp.duration} min</span>
                    </div>
                  </div>
                  <span className={statusInfo.cls}>{statusInfo.label}</span>
                </div>
              );
            })}
          </div>
        </aside>

        {/* ========== 右列：专篇详情 ========== */}
        <section className="cs-right-panel">
          {selected && (
            <>
              {/* 专篇头部 */}
              <div className="cs-detail-head">
                <div className="cs-detail-head-main">
                  <span className="cs-detail-level" style={{ color: ELEMENT_COLORS.action, borderColor: ELEMENT_COLORS.action }}>
                    转换专篇
                  </span>
                  <h2 className="cs-detail-name">{selected.name}</h2>
                  <span className={STATUS_MAP[selected.status].cls}>
                    {STATUS_MAP[selected.status].label}
                  </span>
                </div>
                <div className="cs-detail-meta">
                  <span><Building2 className="w-3 h-3" style={{ display: 'inline' }} /> {selected.project}</span>
                  <span className="cs-detail-sep" />
                  <span>{selected.elements} 个要素</span>
                  <span className="cs-detail-sep" />
                  <span>{selected.roles} 个岗位</span>
                  <span className="cs-detail-sep" />
                  <span>预计 {selected.duration} min</span>
                </div>
              </div>

              {/* Tab 切换 */}
              <div className="cs-tabs">
                {([
                  { key: 'elements' as const, label: '五要素清单', icon: ListChecks },
                  { key: 'roles' as const, label: '责任岗位', icon: Users },
                  { key: 'resources' as const, label: '资源清单', icon: Package },
                ]).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      className={`cs-tab ${activeTab === tab.key ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
                {activeTab === 'elements' && !editMode && (
                  <button className="cs-edit-btn" onClick={() => setEditMode(true)}>
                    <Edit3 className="w-3.5 h-3.5" /> 修订
                  </button>
                )}
                {editMode && (
                  <>
                    <button className="cs-edit-btn save" onClick={() => { setEditMode(false); setEditingId(null); push('修订已保存', 'success'); }}>
                      <Save className="w-3.5 h-3.5" /> 保存
                    </button>
                    <button className="cs-edit-btn" onClick={() => { setEditMode(false); setEditingId(null); }}>
                      <X className="w-3.5 h-3.5" /> 取消
                    </button>
                  </>
                )}
              </div>

              {/* 内容区域 */}
              <div className="cs-content">
                {activeTab === 'elements' && (
                  <>
                    {/* 要素标签 + 阶段筛选 */}
                    <div className="cs-filter-row">
                      <div className="cs-elem-tabs">
                        <button className={`cs-elem-tab ${activeElement === 'all' ? 'active' : ''}`} onClick={() => setActiveElement('all')}>
                          全部 ({elements.length})
                        </button>
                        {ALL_ELEMENTS.map((el) => {
                          const Icon = ELEMENT_ICONS[el];
                          return (
                            <button
                              key={el}
                              className={`cs-elem-tab ${activeElement === el ? 'active' : ''}`}
                              onClick={() => setActiveElement(el)}
                              style={activeElement === el ? { borderColor: ELEMENT_COLORS[el], color: ELEMENT_COLORS[el] } : {}}
                            >
                              <Icon className="w-3 h-3" style={{ color: ELEMENT_COLORS[el] }} />
                              {ELEMENT_LABELS[el]} ({elementCounts[el]})
                            </button>
                          );
                        })}
                      </div>
                      <div className="cs-phase-tabs">
                        {[
                          { key: 'all', label: '全部阶段' },
                          { key: 'p1', label: '早期 30min' },
                          { key: 'p2', label: '中期 15min' },
                          { key: 'p3', label: '紧急 3min' },
                        ].map((p) => (
                          <button
                            key={p.key}
                            className={`cs-phase-tab ${activePhase === p.key ? 'active' : ''}`}
                            onClick={() => setActivePhase(p.key)}
                            style={activePhase === p.key && p.key !== 'all' ? { borderColor: PHASE_MAP[p.key].color, color: PHASE_MAP[p.key].color } : {}}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 按阶段分组的要素列表 */}
                    <div className="cs-element-groups">
                      {(['p1', 'p2', 'p3'] as const).map((ph) => {
                        const group = phaseGroups[ph];
                        if (group.length === 0) return null;
                        const phaseInfo = PHASE_MAP[ph];
                        return (
                          <div key={ph} className="cs-element-group">
                            <div className="cs-group-head" style={{ borderLeftColor: phaseInfo.color }}>
                              <span className="cs-group-label" style={{ color: phaseInfo.color }}>{phaseInfo.label}</span>
                              <span className="cs-group-count">{group.length} 项</span>
                            </div>
                            <div className="cs-element-list">
                              {group.map((el) => {
                                const Icon = ELEMENT_ICONS[el.type];
                                const isEditing = editMode && editingId === el.id;
                                return (
                                  <div key={el.id} className="cs-element-card" style={{ borderLeftColor: ELEMENT_COLORS[el.type] }}>
                                    <div className="cs-element-head">
                                      <span className="cs-element-type" style={{ color: ELEMENT_COLORS[el.type] }}>
                                        <Icon className="w-3.5 h-3.5" />
                                        {ELEMENT_LABELS[el.type]}
                                      </span>
                                      <span className="cs-element-role">{el.role}</span>
                                      {el.duration > 0 && <span className="cs-element-dur">{el.duration} min</span>}
                                      {el.dependency && (
                                        <span className="cs-element-dep">
                                          <ArrowRight className="w-2.5 h-2.5" />
                                          依赖 {el.dependency}
                                        </span>
                                      )}
                                    </div>
                                    {isEditing ? (
                                      <div className="cs-element-edit">
                                        <textarea defaultValue={el.content} autoFocus rows={2} />
                                        <div className="cs-element-edit-actions">
                                          <button className="cs-edit-btn save" onClick={() => {
                                            const ta = document.querySelector(`.cs-element-card[data-id="${el.id}"] textarea`) as HTMLTextAreaElement | null;
                                            handleSave(el.id, ta?.value ?? el.content);
                                          }}>
                                            <Save className="w-3 h-3" /> 保存
                                          </button>
                                          <button className="cs-edit-btn" onClick={() => setEditingId(null)}>
                                            <X className="w-3 h-3" /> 取消
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="cs-element-content" data-id={el.id} onClick={() => editMode && setEditingId(el.id)}>
                                        {el.content}
                                        {editMode && <Edit3 className="w-3 h-3 cs-element-edit-icon" />}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {activeTab === 'roles' && (
                  <div className="cs-role-grid">
                    {ROLE_ENTRIES.map((role) => (
                      <div key={role.id} className="cs-role-card">
                        <div className="cs-role-head">
                          <div className="cs-role-avatar">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="cs-role-info">
                            <div className="cs-role-name">{role.name}</div>
                            <div className="cs-role-duty">{role.duty}</div>
                          </div>
                        </div>
                        <div className="cs-role-contact">
                          <span>{role.member}</span>
                          <span className="cs-role-phone">
                            <Phone className="w-3 h-3" />
                            {role.phone}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'resources' && (
                  <div className="cs-resource-list">
                    {RESOURCE_ENTRIES.map((res) => {
                      const stInfo = RESOURCE_STATUS_MAP[res.status];
                      const StIcon = stInfo.icon;
                      return (
                        <div key={res.id} className="cs-resource-item">
                          <div className="cs-resource-icon">
                            <Package className="w-4 h-4" />
                          </div>
                          <div className="cs-resource-main">
                            <div className="cs-resource-name">{res.name}</div>
                            <div className="cs-resource-meta">{res.location}</div>
                          </div>
                          <div className="cs-resource-amount">{res.amount}</div>
                          <span className="cs-resource-status" style={{ color: stInfo.color }}>
                            <StIcon className="w-3.5 h-3.5" />
                            {stInfo.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
