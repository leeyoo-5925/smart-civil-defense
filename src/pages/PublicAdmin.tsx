import { useState, useMemo, useCallback } from 'react';
import {
  MapPin,
  Users,
  FileText,
  Search,
  Star,
  Phone,
  Ruler,
  UserCheck,
  Navigation,
  TrendingUp,
  Eye,
  Calendar,
  CheckCircle,
  XCircle,
  Send,
  DoorOpen,
  Wrench,
  Ban,
} from 'lucide-react';
import {
  SHELTER_ENTRIES,
  SHELTER_TYPE_LABELS,
  SHELTER_TYPE_COLORS,
  SHELTER_STATUS,
  EVAC_ROUTES,
  ROUTE_STATUS,
  KNOW_ARTICLES,
  KNOW_CATEGORY_LABELS,
  ARTICLE_STATUS,
} from '@/data/mock/publicAdmin';
import type { KnowArticle } from '@/data/mock/publicAdmin';
import { useToastStore } from '@/store/toastStore';

export default function PublicAdmin() {
  const push = useToastStore((s) => s.push);
  const [activeTab, setActiveTab] = useState<'shelters' | 'routes' | 'articles'>('shelters');
  const [keyword, setKeyword] = useState('');
  const [shelterFilter, setShelterFilter] = useState<string>('all');
  const [articleFilter, setArticleFilter] = useState<string>('all');
  const [selectedShelterId, setSelectedShelterId] = useState<string | null>('s1');
  const [articles, setArticles] = useState<KnowArticle[]>(KNOW_ARTICLES);

  // 统计
  const stats = useMemo(() => ({
    shelters: SHELTER_ENTRIES.length,
    shelterCapacity: SHELTER_ENTRIES.reduce((s, x) => s + x.capacity, 0),
    shelterOpen: SHELTER_ENTRIES.filter((s) => s.status === 'open').length,
    routes: EVAC_ROUTES.length,
    routeActive: EVAC_ROUTES.filter((r) => r.status === 'active').length,
    articles: KNOW_ARTICLES.length,
    articlesPublished: KNOW_ARTICLES.filter((a) => a.status === 'published').length,
    totalViews: KNOW_ARTICLES.reduce((s, x) => s + x.views, 0),
    pendingReviews: KNOW_ARTICLES.filter((a) => a.status === 'pending').length,
  }), []);

  // 过滤避难场所
  const filteredShelters = useMemo(() => {
    return SHELTER_ENTRIES.filter((s) => {
      if (keyword && !s.name.toLowerCase().includes(keyword.toLowerCase())) return false;
      if (shelterFilter !== 'all' && s.type !== shelterFilter && s.status !== shelterFilter) return false;
      return true;
    });
  }, [keyword, shelterFilter]);

  const filteredRoutes = useMemo(() => {
    return EVAC_ROUTES.filter((r) => !keyword || r.name.toLowerCase().includes(keyword.toLowerCase()));
  }, [keyword]);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      if (keyword && !a.title.toLowerCase().includes(keyword.toLowerCase())) return false;
      if (articleFilter !== 'all' && a.category !== articleFilter && a.status !== articleFilter) return false;
      return true;
    });
  }, [articles, keyword, articleFilter]);

  const selectedShelter = SHELTER_ENTRIES.find((s) => s.id === selectedShelterId);

  const handleApprove = useCallback((id: string) => {
    setArticles((prev) => prev.map((a) => a.id === id ? { ...a, status: 'published' } : a));
    push('文章已发布', 'success');
  }, [push]);

  const handleReject = useCallback((id: string) => {
    setArticles((prev) => prev.map((a) => a.id === id ? { ...a, status: 'rejected' } : a));
    push('文章已退回修改', 'warn');
  }, [push]);

  return (
    <div className="pa-shell">
      {/* 顶部 KPI */}
      <section className="wo-kpi-row pa-kpi-row">
        {([
          { label: '避难场所', value: stats.shelters, unit: '处', icon: MapPin, color: 'var(--zhfr-primary)', sub: `容量 ${stats.shelterCapacity.toLocaleString()} 人` },
          { label: '已开放', value: stats.shelterOpen, unit: '处', icon: DoorOpen, color: 'var(--zhfr-state-success)' },
          { label: '疏散线路', value: stats.routes, unit: '条', icon: Navigation, color: '#8b5cf6', sub: `${stats.routeActive} 条启用中` },
          { label: '科普文章', value: stats.articles, unit: '篇', icon: FileText, color: 'var(--zhfr-state-warning)', sub: `${stats.articlesPublished} 已发布 · ${(stats.totalViews / 10000).toFixed(1)}w 阅读` },
          { label: '待审核', value: stats.pendingReviews, unit: '篇', icon: Eye, color: 'var(--zhfr-state-error)' },
        ]).map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className="pa-kpi">
              <div className="lbl">
                <Icon className="w-3.5 h-3.5" style={{ color: k.color, display: 'inline', marginRight: 4 }} />
                {k.label}
              </div>
              <div className="val">{k.value}<span className="unit">{k.unit}</span></div>
              {'sub' in k && <div className="pa-kpi-sub">{k.sub}</div>}
            </div>
          );
        })}
      </section>

      {/* Tab 切换 */}
      <div className="cr-tabbar">
        <div className="cr-tabs">
          {([
            { key: 'shelters' as const, label: '避难场所管理', count: stats.shelters },
            { key: 'routes' as const, label: '疏散线路配置', count: stats.routes },
            { key: 'articles' as const, label: '科普内容与审核', count: stats.articles },
          ]).map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`cr-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.key); setKeyword(''); setShelterFilter('all'); setArticleFilter('all'); }}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
        <div className="cr-search">
          <Search className="w-3.5 h-3.5" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索..."
          />
        </div>
      </div>

      <div className="pa-content">
        {/* ========== 避难场所管理 ========== */}
        {activeTab === 'shelters' && (
          <>
            <div className="cr-filter-row">
              <button className={`cr-phase-tab ${shelterFilter === 'all' ? 'active' : ''}`} onClick={() => setShelterFilter('all')}>全部</button>
              {Object.entries(SHELTER_TYPE_LABELS).map(([key, label]) => {
                const count = SHELTER_ENTRIES.filter((s) => s.type === key).length;
                return (
                  <button
                    key={key}
                    className={`cr-phase-tab ${shelterFilter === key ? 'active' : ''}`}
                    onClick={() => setShelterFilter(key)}
                    style={shelterFilter === key ? { borderColor: SHELTER_TYPE_COLORS[key], color: SHELTER_TYPE_COLORS[key] } : {}}
                  >
                    {label} ({count})
                  </button>
                );
              })}
              <span className="pa-filter-sep" />
              <button className={`cr-phase-tab ${shelterFilter === 'open' ? 'active' : ''}`} onClick={() => setShelterFilter('open')}>开放</button>
              <button className={`cr-phase-tab ${shelterFilter === 'maintenance' ? 'active' : ''}`} onClick={() => setShelterFilter('maintenance')}>维护中</button>
              <button className={`cr-phase-tab ${shelterFilter === 'closed' ? 'active' : ''}`} onClick={() => setShelterFilter('closed')}>暂停</button>
            </div>

            <div className="pa-shelter-body">
              {/* 左侧场所列表 */}
              <div className="pa-shelter-list">
                {filteredShelters.map((s) => {
                  const typeInfo = SHELTER_TYPE_LABELS[s.type];
                  const typeColor = SHELTER_TYPE_COLORS[s.type];
                  const statusInfo = SHELTER_STATUS[s.status];
                  return (
                    <div
                      key={s.id}
                      className={`pa-shelter-card ${selectedShelterId === s.id ? 'selected' : ''}`}
                      onClick={() => setSelectedShelterId(s.id)}
                    >
                      <div className="pa-shelter-head">
                        <div className="pa-shelter-type" style={{ color: typeColor, borderColor: typeColor }}>
                          {typeInfo}
                        </div>
                        <span className={statusInfo.cls}>{statusInfo.label}</span>
                      </div>
                      <div className="pa-shelter-name">{s.name}</div>
                      <div className="pa-shelter-info-row">
                        <span className="pa-info-item"><Users className="w-2.5 h-2.5" /> {s.capacity.toLocaleString()} 人</span>
                        <span className="pa-info-item"><Ruler className="w-2.5 h-2.5" /> {s.area}</span>
                        <span className="pa-info-item">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-2.5 h-2.5" style={{ color: i < s.rating ? '#f59e0b' : 'var(--zhfr-border)', fill: i < s.rating ? '#f59e0b' : 'none' }} />
                          ))}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 右侧场所详情 */}
              {selectedShelter && (
                <div className="pa-shelter-detail">
                  <div className="pa-detail-banner">
                    <div className="pa-detail-banner-main">
                      <span className="pa-detail-type" style={{ color: SHELTER_TYPE_COLORS[selectedShelter.type], borderColor: SHELTER_TYPE_COLORS[selectedShelter.type] }}>
                        {SHELTER_TYPE_LABELS[selectedShelter.type]}
                      </span>
                      <h2 className="pa-detail-name">{selectedShelter.name}</h2>
                      <span className={SHELTER_STATUS[selectedShelter.status].cls}>
                        {SHELTER_STATUS[selectedShelter.status].label}
                      </span>
                    </div>
                    <div className="pa-detail-rating">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4" style={{ color: i < selectedShelter.rating ? '#f59e0b' : 'var(--zhfr-border)', fill: i < selectedShelter.rating ? '#f59e0b' : 'none' }} />
                      ))}
                    </div>
                  </div>

                  <div className="pa-detail-grid">
                    <div className="pa-detail-block">
                      <div className="pa-detail-block-title">基础信息</div>
                      <div className="pa-info-grid">
                        <div className="pa-info-row"><span className="pa-info-label">地址</span><span className="pa-info-value">{selectedShelter.address}</span></div>
                        <div className="pa-info-row"><span className="pa-info-label">可容纳</span><span className="pa-info-value">{selectedShelter.capacity.toLocaleString()} 人</span></div>
                        <div className="pa-info-row"><span className="pa-info-label">掩蔽面积</span><span className="pa-info-value">{selectedShelter.area}</span></div>
                        <div className="pa-info-row"><span className="pa-info-label">物资种类</span><span className="pa-info-value">{selectedShelter.materials} 类</span></div>
                        <div className="pa-info-row"><span className="pa-info-label">设施数量</span><span className="pa-info-value">{selectedShelter.facilities} 项</span></div>
                      </div>
                    </div>
                    <div className="pa-detail-block">
                      <div className="pa-detail-block-title">责任人</div>
                      <div className="pa-info-grid">
                        <div className="pa-info-row"><span className="pa-info-label">负责人</span><span className="pa-info-value"><UserCheck className="w-3 h-3" style={{ display: 'inline' }} /> {selectedShelter.manager}</span></div>
                        <div className="pa-info-row"><span className="pa-info-label">联系电话</span><span className="pa-info-value"><Phone className="w-3 h-3" style={{ display: 'inline' }} /> {selectedShelter.phone}</span></div>
                      </div>
                    </div>
                    <div className="pa-detail-block wide">
                      <div className="pa-detail-block-title">快速操作</div>
                      <div className="pa-action-row">
                        <button className="pa-action-btn" onClick={() => push('已生成场所二维码', 'success')}>
                          <Send className="w-3.5 h-3.5" /> 生成二维码
                        </button>
                        <button className="pa-action-btn" onClick={() => push('已导出场所信息', 'success')}>
                          <FileText className="w-3.5 h-3.5" /> 导出信息
                        </button>
                        <button className="pa-action-btn" onClick={() => push('已切换至维护中', 'info')}>
                          <Wrench className="w-3.5 h-3.5" /> 标记维护
                        </button>
                        <button className="pa-action-btn danger" onClick={() => push('已标记暂停使用', 'warn')}>
                          <Ban className="w-3.5 h-3.5" /> 暂停使用
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ========== 疏散线路配置 ========== */}
        {activeTab === 'routes' && (
          <div className="pa-route-list">
            <div className="pa-route-table-head">
              <span style={{ width: 280 }}>线路名称</span>
              <span style={{ width: 200 }}>起点 → 终点</span>
              <span style={{ width: 80, textAlign: 'center' }}>距离</span>
              <span style={{ width: 80, textAlign: 'center' }}>耗时</span>
              <span style={{ width: 90, textAlign: 'center' }}>覆盖人数</span>
              <span style={{ width: 80, textAlign: 'center' }}>检查点</span>
              <span style={{ width: 70, textAlign: 'center' }}>状态</span>
              <span style={{ width: 120, textAlign: 'right' }}>操作</span>
            </div>
            <div className="pa-route-table-body">
              {filteredRoutes.map((r) => {
                const statusInfo = ROUTE_STATUS[r.status];
                return (
                  <div key={r.id} className="pa-route-row">
                    <div style={{ width: 280, minWidth: 280 }}>
                      <div className="pa-route-name">
                        <Navigation className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-primary)' }} />
                        {r.name}
                      </div>
                    </div>
                    <div style={{ width: 200, minWidth: 200 }}>
                      <div className="pa-route-path">
                        <span>{r.from}</span>
                        <TrendingUp className="w-3 h-3 pa-route-arrow" />
                        <span>{r.to}</span>
                      </div>
                    </div>
                    <span style={{ width: 80, textAlign: 'center' }} className="pa-route-cell-mono">{r.distance}</span>
                    <span style={{ width: 80, textAlign: 'center' }} className="pa-route-cell-mono">{r.duration}</span>
                    <span style={{ width: 90, textAlign: 'center' }} className="pa-route-cell-mono">{r.population.toLocaleString()}</span>
                    <span style={{ width: 80, textAlign: 'center' }}>{r.sections} 个</span>
                    <span style={{ width: 70, textAlign: 'center' }}><span className={statusInfo.cls}>{statusInfo.label}</span></span>
                    <div style={{ width: 120, textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                      <button className="pa-route-op" onClick={() => push(`查看「${r.name}」路径`, 'info')}>预览</button>
                      <button className="pa-route-op" onClick={() => push(`已编辑「${r.name}」`, 'success')}>编辑</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========== 科普内容与审核 ========== */}
        {activeTab === 'articles' && (
          <>
            <div className="cr-filter-row">
              <button className={`cr-phase-tab ${articleFilter === 'all' ? 'active' : ''}`} onClick={() => setArticleFilter('all')}>全部</button>
              {Object.entries(KNOW_CATEGORY_LABELS).map(([key, info]) => {
                const count = articles.filter((a) => a.category === key).length;
                return (
                  <button
                    key={key}
                    className={`cr-phase-tab ${articleFilter === key ? 'active' : ''}`}
                    onClick={() => setArticleFilter(key)}
                    style={articleFilter === key ? { borderColor: info.color, color: info.color } : {}}
                  >
                    {info.label} ({count})
                  </button>
                );
              })}
              <span className="pa-filter-sep" />
              <button className={`cr-phase-tab ${articleFilter === 'published' ? 'active' : ''}`} onClick={() => setArticleFilter('published')}>已发布</button>
              <button className={`cr-phase-tab ${articleFilter === 'pending' ? 'active' : ''}`} onClick={() => setArticleFilter('pending')}>待审核 ({articles.filter((a) => a.status === 'pending').length})</button>
              <button className={`cr-phase-tab ${articleFilter === 'rejected' ? 'active' : ''}`} onClick={() => setArticleFilter('rejected')}>已退回</button>
            </div>

            <div className="pa-article-list">
              {filteredArticles.map((a) => {
                const catInfo = KNOW_CATEGORY_LABELS[a.category];
                const stInfo = ARTICLE_STATUS[a.status];
                return (
                  <div key={a.id} className={`pa-article-item ${a.status === 'pending' ? 'pending' : ''}`}>
                    <div className="pa-article-left">
                      <div className="pa-article-head">
                        <span className="pa-article-cat" style={{ color: catInfo.color, borderColor: catInfo.color }}>{catInfo.label}</span>
                        <span className="pa-article-title">{a.title}</span>
                        <span className={stInfo.cls}>{stInfo.label}</span>
                      </div>
                      <div className="pa-article-excerpt">{a.excerpt}</div>
                      <div className="pa-article-meta">
                        <span><UserCheck className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {a.author}</span>
                        <span className="pa-sep" />
                        <span><Calendar className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {a.publishDate}</span>
                        <span className="pa-sep" />
                        <span><Eye className="w-2.5 h-2.5" style={{ display: 'inline' }} /> {a.views.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="pa-article-ops">
                      <button className="pa-article-op" onClick={() => push(`预览「${a.title}」`, 'info')}>预览</button>
                      {a.status === 'pending' && (
                        <>
                          <button className="pa-article-op approve" onClick={() => handleApprove(a.id)}>
                            <CheckCircle className="w-3 h-3" /> 审核通过
                          </button>
                          <button className="pa-article-op reject" onClick={() => handleReject(a.id)}>
                            <XCircle className="w-3 h-3" /> 退回
                          </button>
                        </>
                      )}
                      {a.status === 'published' && (
                        <button className="pa-article-op" onClick={() => push(`已下架「${a.title}」`, 'warn')}>下架</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
