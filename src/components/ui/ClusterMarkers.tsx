// ============================================================
// ClusterMarkers：随缩放自动聚合的地图标记
//   - zoom >= 15：显示每个单工程标记（带工程名标签 + 悬停详情）
//   - zoom == 14：网格聚合为若干「正常 N / 异常 M」数字标签
//   - zoom <= 13：整个街道汇聚为单个统计标签
// 供大屏(MapView)与监管一张图(SupervisionMap)复用
// ============================================================
import { useEffect, useState, type ReactNode } from 'react';
import { Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';

export interface ClusterPoint {
  key: string;
  name: string;
  lat: number;
  lng: number;
  status: string;
}

interface ClusterNode {
  lat: number;
  lng: number;
  points: ClusterPoint[];
}

const isOk = (s: string) => s === 'success' || s === 'info';
const isBad = (s: string) => s === 'warning' || s === 'error';

const OK_COLOR = '#10b981';
const BAD_COLOR = '#ef4444';

interface ClusterMarkersProps {
  points: ClusterPoint[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  statusColor: (s: string) => string;
  renderTip: (p: any) => ReactNode;
}

/** 单工程标记（脉冲光环 + 状态色圆点 + 工程名标签） */
function singleIcon(point: ClusterPoint, active: boolean, color: string) {
  const short = point.name.length > 8 ? point.name.slice(0, 7) + '…' : point.name;
  return L.divIcon({
    className: 'zhfr-marker-wrap',
    html: `<div class="zhfr-marker${active ? ' zhfr-marker-active' : ''}" style="--mcolor:${color}">
      <div class="zhfr-marker-pulse"></div>
      <div class="zhfr-marker-dot"></div>
    </div>
    <div class="zhfr-marker-label${active ? ' zhfr-marker-label-active' : ''}" style="--mcolor:${color}">
      ${short}
    </div>`,
    iconSize: [34, 60],
    iconAnchor: [17, 56],
  });
}

/** 聚合数字标签 */
function clusterIcon(ok: number, bad: number, total: number, color: string) {
  return L.divIcon({
    className: 'zhfr-cluster-wrap',
    html: `<div class="zhfr-cluster" style="--c:${color}">
      <div class="zhfr-cluster-num">${total}</div>
      <div class="zhfr-cluster-stat">
        <span class="zhfr-cluster-ok">正常 ${ok}</span>
        <span class="zhfr-cluster-bad">异常 ${bad}</span>
      </div>
      <div class="zhfr-cluster-caption">人防工程</div>
    </div>`,
    iconSize: [122, 60],
    iconAnchor: [61, 30],
  });
}

export default function ClusterMarkers({
  points,
  selectedKey,
  onSelect,
  statusColor,
  renderTip,
}: ClusterMarkersProps) {
  const map = useMap();
  const [zoom, setZoom] = useState<number>(map.getZoom());

  useEffect(() => {
    const onZoomEnd = () => setZoom(map.getZoom());
    const onZoom = () => setZoom(map.getZoom());
    map.on('zoomend', onZoomEnd);
    map.on('zoom', onZoom);
    return () => {
      map.off('zoomend', onZoomEnd);
      map.off('zoom', onZoom);
    };
  }, [map]);

  const SINGLE_ZOOM = 15;

  const renderSingle = (p: ClusterPoint) => {
    const color = statusColor(p.status);
    return (
      <Marker
        key={p.key}
        position={[p.lat, p.lng]}
        icon={singleIcon(p, p.key === selectedKey, color)}
        eventHandlers={{ click: () => onSelect(p.key) }}
      >
        <Tooltip direction="top" offset={[0, -48]} opacity={1} className="zhfr-project-tip">
          {renderTip(p)}
        </Tooltip>
      </Marker>
    );
  };

  // 单体模式（高度放大）：逐个显示工程
  if (zoom >= SINGLE_ZOOM) {
    return <>{points.map(renderSingle)}</>;
  }

  // 聚合模式构建节点
  let nodes: ClusterNode[];
  if (zoom <= 13) {
    // 街道级：全部汇聚为一个统计标签（区域质心）
    const center = points.reduce(
      (acc, p) => ({ lat: acc.lat + p.lat / points.length, lng: acc.lng + p.lng / points.length }),
      { lat: 0, lng: 0 }
    );
    nodes = [{ lat: center.lat, lng: center.lng, points: points.slice() }];
  } else {
    // 网格聚合（zoom == 14）
    const cell = 100;
    const cells = new Map<string, ClusterPoint[]>();
    for (const p of points) {
      const c = map.latLngToContainerPoint([p.lat, p.lng]);
      const key = `${Math.floor(c.x / cell)}_${Math.floor(c.y / cell)}`;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key)!.push(p);
    }
    nodes = [];
    for (const ps of cells.values()) {
      if (ps.length === 1) {
        nodes.push({ lat: ps[0].lat, lng: ps[0].lng, points: ps });
        continue;
      }
      const cx = ps.reduce((s, p) => s + map.latLngToContainerPoint([p.lat, p.lng]).x, 0) / ps.length;
      const cy = ps.reduce((s, p) => s + map.latLngToContainerPoint([p.lat, p.lng]).y, 0) / ps.length;
      const ll = map.containerPointToLatLng([cx, cy]);
      nodes.push({ lat: ll.lat, lng: ll.lng, points: ps });
    }
  }

  const renderCluster = (node: ClusterNode) => {
    const ok = node.points.filter((p) => isOk(p.status)).length;
    const bad = node.points.filter((p) => isBad(p.status)).length;
    const color = bad > 0 && bad / node.points.length > 0.3 ? BAD_COLOR : OK_COLOR;
    return (
      <Marker
        key={`c-${node.lat.toFixed(4)}-${node.lng.toFixed(4)}`}
        position={[node.lat, node.lng]}
        icon={clusterIcon(ok, bad, node.points.length, color)}
        eventHandlers={{
          click: () => map.flyTo([node.lat, node.lng], map.getZoom() + 2, { duration: 0.6 }),
        }}
      >
        <Tooltip direction="top" offset={[0, -34]} opacity={1} className="zhfr-project-tip">
          <div className="zhfr-proj-tip">
            <div className="zhfr-proj-tip-header" style={{ borderColor: color }}>
              <span className="zhfr-proj-tip-dot" style={{ background: color }} />
              <span className="zhfr-proj-tip-title">沙河街道 · {node.points.length}处工程</span>
              <span className="zhfr-proj-tip-status" style={{ color }}>
                正常 {ok} / 异常 {bad}
              </span>
            </div>
            <div className="zhfr-proj-tip-body">
              <div className="zhfr-proj-tip-row">
                <span className="zhfr-proj-tip-label">正常</span>
                <span style={{ color: OK_COLOR }}>{ok} 处</span>
              </div>
              <div className="zhfr-proj-tip-row">
                <span className="zhfr-proj-tip-label">异常</span>
                <span style={{ color: BAD_COLOR }}>{bad} 处</span>
              </div>
              <div className="zhfr-proj-tip-desc" style={{ color }}>
                {node.points.length > 8
                  ? `含${node.points.slice(0, 3).map((p) => p.name.replace('人防', '')).join('、')}等`
                  : `含${node.points.map((p) => p.name.replace('人防', '')).join('、')}`}
              </div>
            </div>
          </div>
        </Tooltip>
      </Marker>
    );
  };

  return <>{nodes.map(renderCluster)}</>;
}