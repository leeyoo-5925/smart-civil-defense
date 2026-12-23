import { useEffect } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { MAP_POINTS, MAP_CENTER, MAP_ZOOM, type MapPoint } from '@/data/mock/dashboard';
import ClusterMarkers from './ClusterMarkers';

const STATUS_COLOR: Record<MapPoint['status'], string> = {
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#00d4ff',
};

export const STATUS_TEXT: Record<MapPoint['status'], string> = {
  success: '正常',
  warning: '预警',
  error: '异常',
  info: '重点',
};

/** 选中点位时平滑飞行定位 */
function FlyTo({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom ?? Math.max(map.getZoom(), 13), { duration: 1 });
  }, [center, zoom, map]);
  return null;
}

interface MapViewProps {
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
  center?: [number, number];
  zoom?: number;
}

/** 沙河街道态势感知地图（Leaflet + 高德底图 + 缩放聚合） */
export default function MapView({ selectedKey, onSelect, center = MAP_CENTER, zoom = MAP_ZOOM }: MapViewProps) {
  const selected = MAP_POINTS.find((p) => p.key === selectedKey) ?? null;

  const renderTip = (p: MapPoint) => (
    <div className="zhfr-proj-tip">
      <div className="zhfr-proj-tip-header" style={{ borderColor: STATUS_COLOR[p.status] }}>
        <span className="zhfr-proj-tip-dot" style={{ background: STATUS_COLOR[p.status] }} />
        <span className="zhfr-proj-tip-title">{p.name}</span>
        <span className="zhfr-proj-tip-status" style={{ color: STATUS_COLOR[p.status] }}>
          {STATUS_TEXT[p.status]}
        </span>
      </div>
      <div className="zhfr-proj-tip-body">
        <div className="zhfr-proj-tip-row">
          <span className="zhfr-proj-tip-label">区域</span>
          <span>{p.district}</span>
        </div>
        <div className="zhfr-proj-tip-row">
          <span className="zhfr-proj-tip-label">类型</span>
          <span>{p.projectType}</span>
        </div>
        <div className="zhfr-proj-tip-row">
          <span className="zhfr-proj-tip-label">等级</span>
          <span>{p.level}</span>
        </div>
        <div className="zhfr-proj-tip-row">
          <span className="zhfr-proj-tip-label">容量</span>
          <span className="zhfr-proj-tip-highlight">{p.capacity}</span>
        </div>
        <div className="zhfr-proj-tip-row">
          <span className="zhfr-proj-tip-label">负责人</span>
          <span>{p.manager} · {p.phone}</span>
        </div>
        <div className="zhfr-proj-tip-row">
          <span className="zhfr-proj-tip-label">巡检</span>
          <span>{p.lastCheck}</span>
        </div>
        <div className="zhfr-proj-tip-desc" style={{ color: STATUS_COLOR[p.status] }}>
          {p.statusText}
        </div>
      </div>
    </div>
  );

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="zhfr-map-root z-0"
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}"
        subdomains="1234"
      />
      <ClusterMarkers
        points={MAP_POINTS}
        selectedKey={selectedKey}
        onSelect={onSelect}
        statusColor={(s) => STATUS_COLOR[s as MapPoint['status']]}
        renderTip={renderTip}
      />
      {selected && <FlyTo center={[selected.lat, selected.lng]} zoom={15} />}
    </MapContainer>
  );
}
