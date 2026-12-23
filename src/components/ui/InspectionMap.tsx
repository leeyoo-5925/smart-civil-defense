import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  ROUTE_POINTS,
  INSPECTION_MAP_CENTER,
  INSPECTION_MAP_ZOOM,
  type RoutePoint,
} from '@/data/mock/inspection';

// ============================================================
// 自定义标记图标
// ============================================================

/** 起点/终点/途经点的圆形标记 */
function waypointIcon(point: RoutePoint) {
  const color =
    point.type === 'start'
      ? '#00d4ff'
      : point.type === 'current'
      ? '#00d4ff'
      : point.type === 'end'
      ? '#64748b'
      : '#00d4ff';

  return L.divIcon({
    className: 'zhfr-marker-wrap',
    html: `<div class="zhfr-marker" style="--mcolor:${color}">
      <div class="zhfr-marker-pulse"></div>
      <div class="zhfr-marker-dot"></div>
    </div>`,
    iconSize: [28, 36],
    iconAnchor: [14, 34],
  });
}

/** 当前位置脉冲标记（更大、更明显） */
function currentIcon() {
  return L.divIcon({
    className: 'zhfr-marker-wrap',
    html: `<div class="zhfr-marker zhfr-marker-active" style="--mcolor:#00d4ff">
      <div class="zhfr-marker-pulse" style="width:40px;height:40px;left:-8px;top:-8px;"></div>
      <div class="zhfr-marker-dot" style="width:14px;height:14px;left:3px;top:3px;"></div>
    </div>`,
    iconSize: [28, 36],
    iconAnchor: [14, 34],
  });
}

/** 地图自适应视图 */
function FitView({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [points, map]);
  return null;
}

// ============================================================
// 巡检地图主组件
// ============================================================

export default function InspectionMap() {
  // 路线点坐标数组
  const routeLatLngs = useMemo<[number, number][]>(
    () => ROUTE_POINTS.map((p) => [p.lat, p.lng]),
    [],
  );

  // 找到当前位置在路线中的索引，用于分割已完成/未完成路线
  const currentIndex = useMemo(
    () => ROUTE_POINTS.findIndex((p) => p.type === 'current'),
    [],
  );

  // 已完成路线（从起点到当前位置）
  const completedLatLngs = useMemo<[number, number][]>(() => {
    if (currentIndex < 0) return [];
    return ROUTE_POINTS.slice(0, currentIndex + 1).map((p) => [p.lat, p.lng]);
  }, [currentIndex]);

  // 未完成路线（从当前位置到终点）
  const remainingLatLngs = useMemo<[number, number][]>(() => {
    if (currentIndex < 0) return [];
    return ROUTE_POINTS.slice(currentIndex).map((p) => [p.lat, p.lng]);
  }, [currentIndex]);

  return (
    <MapContainer
      center={INSPECTION_MAP_CENTER}
      zoom={INSPECTION_MAP_ZOOM}
      className="zhfr-map-root z-0"
      style={{ width: '100%', height: '100%', minHeight: 280 }}
      zoomControl={false}
      attributionControl={false}
      scrollWheelZoom
    >
      <TileLayer
        url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}"
        subdomains="1234"
      />

      {/* 已完成路线 - 青色实线 */}
      {completedLatLngs.length >= 2 && (
        <Polyline
          positions={completedLatLngs}
          pathOptions={{
            color: '#00d4ff',
            weight: 4,
            opacity: 0.9,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
      )}

      {/* 未完成路线 - 灰色虚线 */}
      {remainingLatLngs.length >= 2 && (
        <Polyline
          positions={remainingLatLngs}
          pathOptions={{
            color: '#64748b',
            weight: 3,
            opacity: 0.6,
            dashArray: '6, 6',
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
      )}

      {/* 标记所有巡检点 */}
      {ROUTE_POINTS.map((point) => {
        const isCurrent = point.type === 'current';
        const icon = isCurrent ? currentIcon() : waypointIcon(point);
        return (
          <Marker
            key={point.key}
            position={[point.lat, point.lng]}
            icon={icon}
          >
            <Tooltip
              direction="top"
              offset={[0, -30]}
              opacity={1}
              className="zhfr-tip"
            >
              <div className="zhfr-tip-title">
                {isCurrent ? '📍 ' : ''}
                {point.name}
              </div>
              <div className="zhfr-tip-detail">{point.desc}</div>
            </Tooltip>
          </Marker>
        );
      })}

      {/* 自适应视图 */}
      <FitView points={routeLatLngs} />
    </MapContainer>
  );
}
