// 公众便民服务页面（就近避难 → 人防工程简介 → 一键导航 → 知识科普）
import { useEffect, useMemo, useRef, useState, type Ref } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  Polyline,
  CircleMarker,
  ZoomControl,
  useMap,
} from 'react-leaflet';
import {
  HeartHandshake,
  Building2,
  MapPin,
  Navigation,
  Car,
  Footprints,
  Users,
  ShieldCheck,
  Clock,
  Eye,
  BookOpen,
  ChevronRight,
  ExternalLink,
  X,
  Info,
  Route,
  Play,
  RefreshCw,
} from 'lucide-react';
import {
  SHELTERS,
  SHELTER_CENTER,
  SHELTER_STATUS,
  MY_POSITION,
  genNavUrl,
  KNOWLEDGE_ARTICLES,
  KNOW_CATEGORIES,
  CATEGORY_COLOR,
  ORIGIN_POINTS,
  ORIGIN_TYPE_META,
  type Shelter,
  type ShelterStatus,
  type KnowCategory,
  type OriginPoint,
  type OriginType,
} from '@/data/mock/public-service';
import { EVAC_SIM, getBakedRoute } from '@/utils/evacSim';
import { wgs84ToGcj02, toAmapRoute } from '@/utils/coord';
import { useToastStore } from '@/store/toastStore';

/* 高德瓦片为 GCJ-02 坐标系：WGS84 数据统一转换后再上图，使点位与路线贴合实际道路 */
const CENTER_AMAP = wgs84ToGcj02(SHELTER_CENTER[0], SHELTER_CENTER[1]);
const MY_POS_AMAP = wgs84ToGcj02(MY_POSITION.lat, MY_POSITION.lng);
const SHELTER_AMAP: Record<string, [number, number]> = {};
for (const s of SHELTERS) SHELTER_AMAP[s.id] = wgs84ToGcj02(s.lat, s.lng);
const ORIGIN_AMAP: Record<string, [number, number]> = {};
for (const o of ORIGIN_POINTS) ORIGIN_AMAP[o.id] = wgs84ToGcj02(o.lat, o.lng);
const SIM_ROUTE_AMAP: Record<string, [number, number][]> = {};
for (const a of EVAC_SIM.assignments) SIM_ROUTE_AMAP[a.origin.id] = toAmapRoute(a.route);
const OVERVIEW_BOUNDS: [number, number][] = [
  ...ORIGIN_POINTS.map((o) => ORIGIN_AMAP[o.id]),
  ...SHELTERS.map((s) => SHELTER_AMAP[s.id]),
];

/** 选中场所时地图平滑定位 */
function FlyTo({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom ?? 15, { duration: 0.8 });
  }, [center, zoom, map]);
  return null;
}

/** 仿真模式：根据选中点位与目标人防工程自动适配地图视野 */
function FlyBounds({
  points,
  boundsKey,
  enabled,
}: {
  points: [number, number][];
  boundsKey: string;
  enabled: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    if (!enabled || points.length < 2) return;
    map.flyToBounds(L.latLngBounds(points), { padding: [70, 70], maxZoom: 17, duration: 0.8 });
    // points 随 boundsKey 同步变化，这里只以 boundsKey 触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boundsKey, enabled, map]);
  return null;
}

/** 选中点位的重点转移路线：给 SVG 路径挂上流动虚线动画 */
function FlowRoute({ positions }: { positions: [number, number][] }) {
  const ref = useRef<L.Polyline | null>(null);
  useEffect(() => {
    const el = ref.current?.getElement();
    el?.classList.add('ps-route-flow');
    return () => {
      el?.classList.remove('ps-route-flow');
    };
  }, [positions]);
  return (
    <Polyline
      ref={ref as unknown as Ref<L.Polyline>}
      positions={positions}
      pathOptions={{ color: '#00d4ff', weight: 4, opacity: 0.95, dashArray: '12 8' }}
    />
  );
}

/** 由我的位置到目标场所的步行路径（沿实际道路规划） */
function useRoutePoints(s?: Shelter | null): [number, number][] | null {
  return useMemo(() => {
    if (!s) return null;
    const from: [number, number] = [MY_POSITION.lat, MY_POSITION.lng];
    const to: [number, number] = [s.lat, s.lng];
    return getBakedRoute(`ME|${s.id}`, from, to);
  }, [s]);
}

export default function PublicService() {
  const push = useToastStore((s) => s.push);
  const [view, setView] = useState<'shelter' | 'sim' | 'knowledge'>('shelter');
  const [selectedId, setSelectedId] = useState<string | null>(SHELTERS[0].id);
  const [detailOpen, setDetailOpen] = useState(false);
  // 拖拽/滚动状态：移动端详情抽屉手势
  const [showRoute, setShowRoute] = useState(true);
  const [cat, setCat] = useState<'全部' | KnowCategory>('全部');
  const [opened, setOpened] = useState<string | null>(null);
  // 疏散仿真状态
  const [simFilter, setSimFilter] = useState<'all' | OriginType>('all');
  const [simSelectedId, setSimSelectedId] = useState<string>(ORIGIN_POINTS[0].id);
  const [simPlaying, setSimPlaying] = useState(false);
  const [simReveal, setSimReveal] = useState<number>(EVAC_SIM.assignments.length);
  const [simTouched, setSimTouched] = useState(false);
  const [simBase, setSimBase] = useState<'std' | 'sat'>('std');

  // 推演动画：逐点显示分配结果与转移路线
  useEffect(() => {
    if (!simPlaying) return;
    const total = EVAC_SIM.assignments.length;
    let i = 0;
    setSimReveal(0);
    const timer = window.setInterval(() => {
      i += 1;
      setSimReveal(i);
      if (i >= total) {
        window.clearInterval(timer);
        setSimPlaying(false);
        push(
          `疏散推演完成：${EVAC_SIM.totals.originCount} 处点位已匹配 ${EVAC_SIM.totals.shelterCount} 处人防设施`,
          'success',
        );
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [simPlaying, push]);

  const makeOriginIcon = (o: OriginPoint, active: boolean) => {
    const meta = ORIGIN_TYPE_META[o.type];
    return L.divIcon({
      className: 'ps-origin-wrapper',
      html: `<div class="ps-origin ${o.type}${active ? ' active' : ''}" style="--oc:${meta.color}">
        <span class="ps-origin-core"></span>
        ${active ? `<span class="ps-origin-label">${o.name}</span>` : ''}
      </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
  };

  const selected = useMemo(() => SHELTERS.find((s) => s.id === selectedId) ?? null, [selectedId]);
  const routePoints = useRoutePoints(selected);
  const routePointsAmap = useMemo(
    () => (routePoints ? toAmapRoute(routePoints) : null),
    [routePoints],
  );

  const statCount = (filter?: ShelterStatus) =>
    filter ? SHELTERS.filter((s) => s.status === filter).length : SHELTERS.length;

  const openList = SHELTERS.filter((s) => s.status === 'open').length;
  const totalCapacity = SHELTERS.reduce(
    (acc, s) => acc + (parseInt(s.capacity.replace(/[^0-9]/g, ''), 10) || 0),
    0
  );

  const articles = useMemo(
    () => (cat === '全部' ? KNOWLEDGE_ARTICLES : KNOWLEDGE_ARTICLES.filter((a) => a.category === cat)),
    [cat]
  );

  const makePin = (s: Shelter, active: boolean) => {
    const st = SHELTER_STATUS[s.status];
    return L.divIcon({
      className: 'ps-pin-wrapper',
      html: `
        <div class="ps-pin${active ? ' active' : ''}" style="--pin-color:${st.color}">
          <span class="ps-pin-core"></span>
          <span class="ps-pin-label">${s.name}</span>
        </div>`,
      iconSize: [150, 46],
      iconAnchor: [75, 23],
    });
  };

  const handleSelect = (id: string, openDetail = false) => {
    setSelectedId(id);
    if (openDetail) setDetailOpen(true);
    else setDetailOpen(false);
  };

  const handleNav = (s: Shelter, mode: 'drive' | 'walk') => {
    window.open(genNavUrl(s, mode), '_blank', 'noopener,noreferrer');
    push(`已唤起高德导航：${s.name}`, 'success');
  };

  const renderShelter = () => (
    <div className="ps-shelter-view">
      {/* —— 顶部统计 —— */}
      <div className="ps-stat-row">
        <div className="ps-stat">
          <div className="ps-stat-val" style={{ color: 'var(--zhfr-primary)' }}>{SHELTERS.length}</div>
          <div className="ps-stat-lbl">附近避难场所</div>
        </div>
        <div className="ps-stat">
          <div className="ps-stat-val" style={{ color: 'var(--zhfr-state-success)' }}>{openList}</div>
          <div className="ps-stat-lbl">当前开放</div>
        </div>
        <div className="ps-stat">
          <div className="ps-stat-val" style={{ color: 'var(--zhfr-state-warning)' }}>{statCount('busy')}</div>
          <div className="ps-stat-lbl">拥挤</div>
        </div>
        <div className="ps-stat">
          <div className="ps-stat-val" style={{ color: 'var(--zhfr-muted-foreground)' }}>{statCount('maintain')}</div>
          <div className="ps-stat-lbl">维护中</div>
        </div>
        <div className="ps-stat">
          <div className="ps-stat-val" style={{ color: 'var(--zhfr-foreground)' }}>{(totalCapacity / 10000).toFixed(1)}万</div>
          <div className="ps-stat-lbl">总容纳人数</div>
        </div>
      </div>

      <div className="ps-content">
        {/* 场所列表 */}
        <div className="ps-list">
          <div className="ps-list-head">
            <span>附近避难场所</span>
            <span className="ps-list-hint">点击查看详情</span>
          </div>
          <div className="ps-list-body">
            {SHELTERS.map((s) => {
              const st = SHELTER_STATUS[s.status];
              const active = selectedId === s.id;
              return (
                <button
                  key={s.id}
                  className={`ps-item${active ? ' active' : ''}`}
                  onClick={() => handleSelect(s.id, true)}
                >
                  <span className="ps-item-pin" style={{ background: st.color }} />
                  <span className="ps-item-main">
                    <span className="ps-item-name">{s.name}</span>
                    <span className="ps-item-addr"><MapPin className="w-3 h-3" /> {s.address}</span>
                    <span className="ps-item-meta">
                      <span>{s.type}</span>
                      <span><Users className="w-3 h-3" /> {s.capacity}</span>
                      <span><Navigation className="w-3 h-3" /> {s.distance.toFixed(1)}km</span>
                    </span>
                  </span>
                  <span className="ps-item-right">
                    <span className="ps-status" style={{ color: st.color, background: `${st.color}1a`, borderColor: `${st.color}44` }}>
                      {st.text}
                    </span>
                    <span className="ps-tag">{s.tag}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 地图 */}
        <div className="ps-map-wrap zhfr-map-root">
          <MapContainer
            center={CENTER_AMAP}
            zoom={14}
            maxZoom={18}
            minZoom={12}
            className="zhfr-map-root z-0"
            style={{ width: '100%', height: '100%' }}
            zoomControl={false}
            attributionControl={false}
          >
            <TileLayer url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}" subdomains="1234" maxZoom={18} />

            {/* 我的位置 */}
            <CircleMarker
              center={MY_POS_AMAP}
              pathOptions={{ color: '#00d4ff', weight: 2, fillColor: '#00d4ff', fillOpacity: 0.25 }}
              radius={7}
            >
              <Tooltip direction="top" offset={[0, -6]} opacity={1}>
                <div className="ps-tip"><b className="ps-tip-title">{MY_POSITION.name}</b></div>
              </Tooltip>
            </CircleMarker>

            {/* 导航路径 */}
            {showRoute && selected && routePointsAmap && (
              <Polyline
                positions={routePointsAmap}
                pathOptions={{ color: '#00d4ff', weight: 3, dashArray: '8 6', opacity: 0.85 }}
              />
            )}

            {SHELTERS.map((s) => (
              <Marker
                key={s.id}
                position={SHELTER_AMAP[s.id]}
                icon={makePin(s, selectedId === s.id)}
                eventHandlers={{ click: () => handleSelect(s.id, true) }}
              >
                <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                  <div className="ps-tip">
                    <div className="ps-tip-title">{s.name}</div>
                    <div className="ps-tip-row"><span>状态</span><b style={{ color: SHELTER_STATUS[s.status].color }}>{SHELTER_STATUS[s.status].text}</b></div>
                    <div className="ps-tip-row"><span>容纳</span><b>{s.capacity}</b></div>
                    <div className="ps-tip-row"><span>距离</span><b>{s.distance.toFixed(1)} km</b></div>
                    <div className="ps-tip-row"><span>地址</span><span>{s.address}</span></div>
                  </div>
                </Tooltip>
              </Marker>
            ))}
            {selected && <FlyTo center={SHELTER_AMAP[selected.id]} zoom={16} />}
          </MapContainer>

          {/* 地图上路线开关 */}
          <button
            className={`ps-route-toggle${showRoute ? ' on' : ''}`}
            onClick={() => setShowRoute((v) => !v)}
            title="显示/隐藏导航路径"
          >
            <Navigation className="w-4 h-4" /> 路径
          </button>
        </div>
      </div>
    </div>
  );

  const renderDetail = () => {
    if (!selected) return null;
    const st = SHELTER_STATUS[selected.status];
    return (
      <div className={`ps-detail${detailOpen ? ' open' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="ps-detail-handle" onClick={() => setDetailOpen((v) => !v)} />
        <div className="ps-detail-head">
          <div className="ps-detail-title">
            <span className="ps-item-pin" style={{ background: st.color }} />
            <div>
              <h3>{selected.name}</h3>
              <span className="ps-status" style={{ color: st.color, background: `${st.color}1a`, borderColor: `${st.color}44` }}>{st.text}</span>
            </div>
          </div>
          <button className="ps-detail-close" onClick={() => setDetailOpen(false)}><X className="w-4 h-4" /></button>
        </div>

        {/* 工程等级 + 开放时间 */}
        <div className="ps-detail-tags">
          <span className="ps-detail-chip"><ShieldCheck className="w-3.5 h-3.5" />{selected.level}</span>
          <span className="ps-detail-chip"><Clock className="w-3.5 h-3.5" />{selected.openTime}</span>
          <span className="ps-detail-chip"><Users className="w-3.5 h-3.5" />{selected.capacity}</span>
        </div>

        {/* 人防工程简介 */}
        <div className="ps-detail-sec">
          <div className="ps-detail-sec-title"><Info className="w-4 h-4" />人防工程简介</div>
          <p className="ps-detail-intro">{selected.intro}</p>
        </div>

        {/* 配套功能 */}
        <div className="ps-detail-sec">
          <div className="ps-detail-sec-title"><ShieldCheck className="w-4 h-4" />配套功能</div>
          <div className="ps-detail-fac">
            {selected.facilities.map((f) => (
              <span key={f} className="ps-fac">{f}</span>
            ))}
          </div>
        </div>

        {/* 地址 */}
        <div className="ps-detail-addr"><MapPin className="w-4 h-4" />{selected.address}</div>

        {/* 导航按钮 */}
        <div className="ps-detail-nav">
          <button className="ps-nav-btn primary" onClick={() => handleNav(selected, 'walk')}>
            <Footprints className="w-4 h-4" />步行导航
          </button>
          <button className="ps-nav-btn ghost" onClick={() => handleNav(selected, 'drive')}>
            <Car className="w-4 h-4" />驾车导航
          </button>
        </div>
        <div className="ps-detail-hint"><ExternalLink className="w-3.5 h-3.5" />将唤起高德地图导航（新标签页打开）</div>
      </div>
    );
  };

  const renderKnowledge = () => (
    <div className="ps-know-view">
      <div className="ps-pills">
        {KNOW_CATEGORIES.map((c) => (
          <button key={c} className={`ps-pill${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>
            {c === '全部' ? null : <span className="ps-pill-dot" style={{ background: CATEGORY_COLOR[c as KnowCategory] }} />}
            {c}
          </button>
        ))}
      </div>

      <div className="ps-cards">
        {articles.map((a) => {
          const isOpen = opened === a.id;
          const color = CATEGORY_COLOR[a.category];
          return (
            <div key={a.id} className={`ps-article${isOpen ? ' open' : ''}`}>
              <button className="ps-article-head" onClick={() => setOpened(isOpen ? null : a.id)}>
                <span className="ps-cat" style={{ color, background: `${color}1a`, borderColor: `${color}44` }}>{a.category}</span>
                <span className="ps-article-title">{a.title}</span>
                <span className="ps-article-meta">
                  <span><Clock className="w-3 h-3" />{a.updatedAt}</span>
                  <span><Eye className="w-3 h-3" />{a.read}</span>
                </span>
                <ChevronRight className={`w-4 h-4 ps-chevron${isOpen ? ' open' : ''}`} />
              </button>
              {isOpen && (
                <div className="ps-article-body">
                  <p className="ps-article-brief">{a.brief}</p>
                  <ul className="ps-points">
                    {a.points.map((p, i) => (
                      <li key={i}><span className="ps-point-dot" style={{ background: color }} />{p}</li>
                    ))}
                  </ul>
                  <button className="ps-read-btn" onClick={() => push(`已收藏《${a.title}》`, 'success')}>
                    <BookOpen className="w-3.5 h-3.5" />收藏本文
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderSim = () => {
    const sim = EVAC_SIM;
    const totals = sim.totals;
    const revealed = simPlaying ? sim.assignments.slice(0, simReveal) : sim.assignments;
    const filtered = revealed.filter((a) => simFilter === 'all' || a.origin.type === simFilter);
    const activeSim = sim.assignments.find((a) => a.origin.id === simSelectedId) ?? sim.assignments[0];
    const activeLoad = activeSim ? sim.loadById[activeSim.shelter.id] : null;
    const showOverview = simPlaying || !simTouched;
    const flyPoints: [number, number][] = showOverview
      ? OVERVIEW_BOUNDS
      : activeSim
        ? [ORIGIN_AMAP[activeSim.origin.id], SHELTER_AMAP[activeSim.shelter.id]]
        : [];
    const boundsKey = showOverview ? 'all' : activeSim ? activeSim.origin.id : 'none';
    const filterTabs: Array<['all' | OriginType, string]> = [
      ['all', `全部 ${sim.assignments.length}`],
      ['residential', `居住 ${totals.residentialCount}`],
      ['commercial', `商业 ${totals.commercialCount}`],
    ];
    const typeBadge = (o: OriginPoint, full?: boolean) => {
      const meta = ORIGIN_TYPE_META[o.type];
      return (
        <span
          className="ps-sim-type"
          style={{ color: meta.color, background: `${meta.color}1a`, borderColor: `${meta.color}44` }}
        >
          {full ? meta.label : meta.label.replace('点', '')}
        </span>
      );
    };

    return (
      <div className="ps-shelter-view ps-sim-view">
        <div className="ps-stat-row ps-sim-stats">
          <div className="ps-stat">
            <div className="ps-stat-val" style={{ color: 'var(--zhfr-primary)' }}>
              {totals.originCount}<span className="ps-sim-unit">处</span>
            </div>
            <div className="ps-stat-lbl">疏散对象 · 居住{totals.residentialCount} / 商业{totals.commercialCount}</div>
          </div>
          <div className="ps-stat">
            <div className="ps-stat-val" style={{ color: 'var(--zhfr-foreground)' }}>
              {totals.population.toLocaleString()}<span className="ps-sim-unit">人</span>
            </div>
            <div className="ps-stat-lbl">需转移总人口</div>
          </div>
          <div className="ps-stat">
            <div className="ps-stat-val" style={{ color: 'var(--zhfr-state-success)' }}>
              {totals.shelterCount}<span className="ps-sim-unit">处</span>
            </div>
            <div className="ps-stat-lbl">匹配人防设施 · 可用 {totals.totalAvailable.toLocaleString()} 人</div>
          </div>
          <div className="ps-stat">
            <div className="ps-stat-val" style={{ color: 'var(--zhfr-primary)' }}>
              {totals.avgDistanceKm.toFixed(2)}<span className="ps-sim-unit">km</span>
            </div>
            <div className="ps-stat-lbl">平均转移距离</div>
          </div>
          <div className="ps-stat">
            <div className="ps-stat-val" style={{ color: 'var(--zhfr-state-warning)' }}>
              {Math.round(totals.avgEtaMin)}<span className="ps-sim-unit">分钟</span>
            </div>
            <div className="ps-stat-lbl">平均步行时长</div>
          </div>
          <div className="ps-stat">
            <div
              className="ps-stat-val"
              style={{ color: totals.overflowShelters > 0 ? '#ef4444' : 'var(--zhfr-state-success)' }}
            >
              {Math.round(totals.utilization * 100)}<span className="ps-sim-unit">%</span>
            </div>
            <div className="ps-stat-lbl">
              容量利用率{totals.overflowShelters > 0 ? ` · 超载 ${totals.overflowShelters} 处` : ' · 无超载'}
            </div>
          </div>
        </div>

        <div className="ps-content">
          <div className="ps-list">
            <div className="ps-list-head ps-sim-list-head">
              <span>疏散点位（{filtered.length}）</span>
              <div className="ps-sim-filters">
                {filterTabs.map(([key, label]) => (
                  <button
                    key={key}
                    className={`ps-sim-filter${simFilter === key ? ' active' : ''}`}
                    onClick={() => setSimFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="ps-list-body">
              {filtered.map((a) => {
                const active = !simPlaying && activeSim?.origin.id === a.origin.id;
                return (
                  <button
                    key={a.origin.id}
                    className={`ps-item ps-sim-item${active ? ' active' : ''}`}
                    onClick={() => {
                      setSimPlaying(false);
                      setSimTouched(true);
                      setSimSelectedId(a.origin.id);
                    }}
                  >
                    {typeBadge(a.origin)}
                    <span className="ps-item-main">
                      <span className="ps-item-name">{a.origin.name}</span>
                      <span className="ps-item-addr">
                        <Users className="w-3 h-3" /> {a.origin.population.toLocaleString()} 人 → {a.shelter.name}
                      </span>
                      <span className="ps-item-meta">
                        <span><Navigation className="w-3 h-3" /> {a.distanceKm.toFixed(2)} km</span>
                        <span><Clock className="w-3 h-3" /> 约 {a.etaMin} 分钟</span>
                        {a.overload && <span className="ps-sim-warn">容量超载</span>}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ps-map-wrap zhfr-map-root">
            <MapContainer
              center={CENTER_AMAP}
              zoom={14}
              minZoom={12}
              maxZoom={18}
              className="zhfr-map-root z-0"
              style={{ width: '100%', height: '100%' }}
              zoomControl={false}
              attributionControl={false}
            >
              {/* 底图：高德标准路网 / 卫星影像 + 路网注记 */}
              {simBase === 'std' ? (
                <TileLayer
                  key="sim-std"
                  url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}"
                  subdomains="1234"
                  maxZoom={18}
                />
              ) : (
                <>
                  <TileLayer
                    key="sim-sat"
                    url="https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}"
                    subdomains="1234"
                    maxZoom={18}
                  />
                  <TileLayer
                    key="sim-sat-road"
                    url="https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}"
                    subdomains="1234"
                    maxZoom={18}
                  />
                </>
              )}

              {/* 全部转移路线（沿实际道路，弱化） */}
              {revealed
                .filter((a) => simPlaying || !simTouched || a.origin.id !== activeSim?.origin.id)
                .map((a) => (
                  <Polyline
                    key={`route-${a.origin.id}`}
                    positions={SIM_ROUTE_AMAP[a.origin.id] ?? a.route}
                    pathOptions={{
                      color: ORIGIN_TYPE_META[a.origin.type].color,
                      weight: 1.8,
                      opacity: a.overload ? 0.55 : 0.4,
                      lineJoin: 'round',
                    }}
                  />
                ))}

              {/* 选中点位重点路线（白色光晕 + 流动虚线，沿实际道路） */}
              {!simPlaying && simTouched && activeSim && (
                <>
                  <Polyline
                    key={`route-halo-${activeSim.origin.id}`}
                    positions={SIM_ROUTE_AMAP[activeSim.origin.id] ?? activeSim.route}
                    pathOptions={{ color: '#ffffff', weight: 9, opacity: 0.7, lineCap: 'round', lineJoin: 'round' }}
                  />
                  <FlowRoute
                    key={`route-active-${activeSim.origin.id}`}
                    positions={SIM_ROUTE_AMAP[activeSim.origin.id] ?? activeSim.route}
                  />
                </>
              )}

              {/* 人防设施 */}
              {SHELTERS.map((s) => {
                const load = sim.loadById[s.id];
                const active = !simPlaying && activeSim?.shelter.id === s.id;
                return (
                  <Marker
                    key={s.id}
                    position={SHELTER_AMAP[s.id]}
                    icon={makePin(s, active)}
                    zIndexOffset={active ? 300 : 0}
                    eventHandlers={{
                      click: () => {
                        if (simPlaying || !load) return;
                        if (load.assignedCount > 0) {
                          push(`已分配 ${load.assignedCount} 个点位（${load.assignedPop.toLocaleString()} 人）→ ${s.name}`, 'info');
                        } else if (s.status === 'maintain') {
                          push(`${s.name} 维护中，本次推演未启用`, 'info');
                        } else {
                          push(`${s.name} 暂未分配疏散点位`, 'info');
                        }
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                      <div className="ps-tip">
                        <div className="ps-tip-title">{s.name}</div>
                        <div className="ps-tip-row">
                          <span>状态</span>
                          <b style={{ color: SHELTER_STATUS[s.status].color }}>{SHELTER_STATUS[s.status].text}</b>
                        </div>
                        <div className="ps-tip-row"><span>额定容量</span><b>{load ? `${load.capacity.toLocaleString()} 人` : s.capacity}</b></div>
                        <div className="ps-tip-row"><span>可用余量</span><b>{load ? `${load.available.toLocaleString()} 人` : '-'}</b></div>
                        <div className="ps-tip-row">
                          <span>仿真分配</span>
                          <b style={{ color: load && load.overflow ? '#ef4444' : load && load.assignedPop > 0 ? '#10b981' : undefined }}>
                            {load ? `${load.assignedPop.toLocaleString()} 人 · ${load.assignedCount} 点位` : '-'}
                          </b>
                        </div>
                        {load && load.assignedPop > 0 && (
                          <div className="ps-tip-row">
                            <span>负载率</span>
                            <b>{Math.round(load.load * 100)}%{load.overflow ? '（超载）' : ''}</b>
                          </div>
                        )}
                      </div>
                    </Tooltip>
                  </Marker>
                );
              })}

              {/* 居住点 / 商业点 */}
              {revealed.map((a) => {
                const active = !simPlaying && activeSim?.origin.id === a.origin.id;
                return (
                  <Marker
                    key={a.origin.id}
                    position={ORIGIN_AMAP[a.origin.id]}
                    icon={makeOriginIcon(a.origin, active)}
                    zIndexOffset={active ? 600 : 200}
                    eventHandlers={{
                      click: () => {
                        setSimPlaying(false);
                        setSimTouched(true);
                        setSimSelectedId(a.origin.id);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                      <div className="ps-tip">
                        <div className="ps-tip-title">{a.origin.name}</div>
                        <div className="ps-tip-row"><span>类型</span><b>{ORIGIN_TYPE_META[a.origin.type].label}</b></div>
                        <div className="ps-tip-row"><span>人口</span><b>{a.origin.population.toLocaleString()} 人</b></div>
                        <div className="ps-tip-row"><span>分配工程</span><span>{a.shelter.name}</span></div>
                        <div className="ps-tip-row"><span>转移</span><b>{a.distanceKm.toFixed(2)} km · 约 {a.etaMin} 分钟</b></div>
                      </div>
                    </Tooltip>
                  </Marker>
                );
              })}

              <FlyBounds points={flyPoints} boundsKey={boundsKey} enabled />
              <ZoomControl position="bottomright" />
            </MapContainer>

            {/* 重新推演 */}
            <button
              className={`ps-route-toggle ps-sim-run${simPlaying ? ' on' : ''}`}
              onClick={() => {
                setSimTouched(false);
                setSimPlaying(true);
              }}
              disabled={simPlaying}
              title="按最新人防设施状态重新推演"
            >
              {simPlaying ? <RefreshCw className="w-4 h-4 ps-spin" /> : <Play className="w-4 h-4" />}
              {simPlaying ? `推演中 ${simReveal}/${sim.assignments.length}` : '重新推演'}
            </button>

            {/* 底图切换：高德标准 / 卫星影像 */}
            <div className="ps-sim-base">
              <button
                className={`ps-sim-base-btn${simBase === 'std' ? ' active' : ''}`}
                onClick={() => setSimBase('std')}
              >
                标准
              </button>
              <button
                className={`ps-sim-base-btn${simBase === 'sat' ? ' active' : ''}`}
                onClick={() => setSimBase('sat')}
              >
                卫星
              </button>
            </div>

            {/* 选中点位详情卡片 */}
            {!simPlaying && activeSim && activeLoad && (
              <div className="ps-sim-card">
                <div className="ps-sim-card-head">
                  {typeBadge(activeSim.origin, true)}
                  <span className="ps-sim-card-name">{activeSim.origin.name}</span>
                  <span className="ps-sim-card-pop">{activeSim.origin.population.toLocaleString()} 人</span>
                </div>
                <div className="ps-sim-card-grid">
                  <span>分配人防设施</span>
                  <b>{activeSim.shelter.name}</b>
                  <span>工程状态</span>
                  <b style={{ color: SHELTER_STATUS[activeSim.shelter.status].color }}>
                    {SHELTER_STATUS[activeSim.shelter.status].text} · 余量 {activeLoad.available.toLocaleString()} 人
                  </b>
                  <span>转移距离</span>
                  <b>{activeSim.distanceKm.toFixed(2)} km</b>
                  <span>步行耗时</span>
                  <b>约 {activeSim.etaMin} 分钟</b>
                  <span>工程负载</span>
                  <b style={activeLoad.overflow ? { color: '#ef4444' } : undefined}>
                    {Math.round(activeLoad.load * 100)}%{activeLoad.overflow ? ' · 已超载' : ''}
                  </b>
                </div>
                <button className="ps-sim-card-nav" onClick={() => handleNav(activeSim.shelter, 'walk')}>
                  <Footprints className="w-3.5 h-3.5" /> 导航前往该人防工程
                </button>
              </div>
            )}

            {/* 图例 */}
            <div className="ps-sim-legend">
              <span><i style={{ background: ORIGIN_TYPE_META.residential.color }} />居住点</span>
              <span><i style={{ background: ORIGIN_TYPE_META.commercial.color }} />商业点</span>
              <span><i className="shelter" />人防设施</span>
              <span><i className="flow" />沿路转移路线</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="ps-page">
      {/* 页面头 */}
      <div className="ps-header">
        <div className="ps-header-title">
          <span className="ps-header-icon"><HeartHandshake className="w-5 h-5" /></span>
          <div>
            <h2>公众便民服务</h2>
            <span className="ps-header-sub">就近避难 · 疏散仿真 · 人防简介 · 一键导航 · 知识科普</span>
          </div>
        </div>
        <div className="ps-tabs">
          <button
            className={`ps-tab${view === 'shelter' ? ' active' : ''}`}
            onClick={() => { setSimPlaying(false); setView('shelter'); setDetailOpen(false); }}
          >
            <Building2 className="w-4 h-4" /> 避难场所
          </button>
          <button
            className={`ps-tab${view === 'sim' ? ' active' : ''}`}
            onClick={() => { setView('sim'); setDetailOpen(false); }}
          >
            <Route className="w-4 h-4" /> 疏散仿真
          </button>
          <button
            className={`ps-tab${view === 'knowledge' ? ' active' : ''}`}
            onClick={() => { setSimPlaying(false); setView('knowledge'); setDetailOpen(false); }}
          >
            <BookOpen className="w-4 h-4" /> 知识科普
          </button>
        </div>
      </div>

      {view === 'shelter' ? renderShelter() : view === 'sim' ? renderSim() : renderKnowledge()}

      {/* 底部提示 */}
      <div className="ps-footer-note">
        <HeartHandshake className="w-4 h-4" />
        <span>
          {view === 'sim'
            ? '仿真说明：按各人防工程最新状态估算可用余量（开放=全额、拥挤=约35%、维护=不可用），优先匹配可完整承接且距离最近的工程；转移路线基于 OpenStreetMap 实际步行路网计算（遇河道、铁路自动绕行桥梁/通道），底图由高德地图提供并完成坐标纠偏；实际以现场指引与导航为准。'
            : '人防设施为常态化监管与应急开放并重，场所开放状态以现场指引牌为准；导航服务由高德地图提供。'}
        </span>
      </div>

      {/* 场所详情抽屉（含简介 / 导航） */}
      {renderDetail()}
    </div>
  );
}