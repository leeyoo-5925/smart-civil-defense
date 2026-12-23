import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw } from 'lucide-react';
import { MAP_POINTS, type MapPoint } from '@/data/mock/dashboard';
import MapView from './MapView';

const STATUS_COLOR: Record<MapPoint['status'], string> = {
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#00d4ff',
};

const STATUS_TEXT: Record<MapPoint['status'], string> = {
  success: '正常',
  warning: '预警',
  error: '异常',
  info: '重点',
};

const CENTER_LNG = 104.102;
const CENTER_LAT = 30.655;
const M_LAT = 111320;
const M_LNG = 111320 * Math.cos((CENTER_LAT * Math.PI) / 180);
const HEIGHT_SCALE = 1.35;
const BG_COLOR = '#050b16';
const SINGLE_DISTANCE = 1500;

const ROAD_WIDTH = [17, 12.5, 9.5, 7.5, 5.5, 3.8];
const ROAD_COLOR = ['#356f94', '#2f6689', '#295c7d', '#245272', '#1f4864', '#1c415a'];
const ROAD_CENTER_WIDTH = [1.6, 1.4, 1.2, 1.0, 0, 0];
const ROAD_CENTER_COLOR = '#4f9bc2';

type BasemapMode = 'white' | 'sat' | 'road';
const BASEMAP_OPTIONS: [BasemapMode, string][] = [
  ['white', '白模'],
  ['sat', '影像'],
  ['road', '路网'],
];
const BASEMAP_ATTR: Record<BasemapMode, string> = {
  white: '底图数据 © OpenStreetMap contributors',
  sat: '三维模型 © OpenStreetMap contributors · 实时影像 © 高德地图',
  road: '三维模型 © OpenStreetMap contributors · 实时路网 © 高德地图',
};
const TILE_Z = 15;
const TILE_RANGE = 4;
const TILE_SIZE = 256;
const ROAD_FILTER = 'invert(100%) hue-rotate(180deg) brightness(0.92) contrast(0.95)';

function tileUrl(mode: 'sat' | 'road', z: number, x: number, y: number) {
  const host = ((x + y) % 4) + 1;
  return mode === 'sat'
    ? `https://webst0${host}.is.autonavi.com/appmaptile?style=6&x=${x}&y=${y}&z=${z}`
    : `https://webrd0${host}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`;
}

function lngToTileX(lng: number, z: number) {
  return ((lng + 180) / 360) * Math.pow(2, z);
}
function latToTileY(lat: number, z: number) {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * Math.pow(2, z);
}
function tileXToLng(x: number, z: number) {
  return (x / Math.pow(2, z)) * 360 - 180;
}
function tileYToLat(y: number, z: number) {
  const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

interface CityData {
  meta: { center: [number, number]; attribution: string };
  buildings: number[][];
  roads: number[][];
  rivers: number[][];
  water: number[][];
  green: number[][];
  labels?: [string, number, number, string][];
}

interface Map3DViewProps {
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
}

interface FlyState {
  start: number;
  dur: number;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
}

function toWorld(lat: number, lng: number) {
  return { x: (lng - CENTER_LNG) * M_LNG, z: -(lat - CENTER_LAT) * M_LAT };
}

function h01(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function projectTipHtml(p: MapPoint) {
  const c = STATUS_COLOR[p.status];
  return `<div class="zhfr-proj-tip">` +
    `<div class="zhfr-proj-tip-header" style="border-color:${c}">` +
    `<span class="zhfr-proj-tip-dot" style="background:${c}"></span>` +
    `<span class="zhfr-proj-tip-title">${p.name}</span>` +
    `<span class="zhfr-proj-tip-status" style="color:${c}">${STATUS_TEXT[p.status]}</span>` +
    `</div>` +
    `<div class="zhfr-proj-tip-body">` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">区域</span><span>${p.district}</span></div>` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">类型</span><span>${p.projectType}</span></div>` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">等级</span><span>${p.level}</span></div>` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">容量</span><span class="zhfr-proj-tip-highlight">${p.capacity}</span></div>` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">负责人</span><span>${p.manager} · ${p.phone}</span></div>` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">巡检</span><span>${p.lastCheck}</span></div>` +
    `<div class="zhfr-proj-tip-desc" style="color:${c}">${p.statusText}</div>` +
    `</div></div>`;
}

function clusterTipHtml(total: number, ok: number, bad: number, color: string, names: string[]) {
  const desc = total > 8 ? `含${names.slice(0, 3).join('、')}等` : `含${names.join('、')}`;
  return `<div class="zhfr-proj-tip">` +
    `<div class="zhfr-proj-tip-header" style="border-color:${color}">` +
    `<span class="zhfr-proj-tip-dot" style="background:${color}"></span>` +
    `<span class="zhfr-proj-tip-title">沙河街道 · ${total}处工程</span>` +
    `<span class="zhfr-proj-tip-status" style="color:${color}">正常 ${ok} / 异常 ${bad}</span>` +
    `</div>` +
    `<div class="zhfr-proj-tip-body">` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">正常</span><span style="color:#10b981">${ok} 处</span></div>` +
    `<div class="zhfr-proj-tip-row"><span class="zhfr-proj-tip-label">异常</span><span style="color:#ef4444">${bad} 处</span></div>` +
    `<div class="zhfr-proj-tip-desc" style="color:${color}">${desc}</div>` +
    `</div></div>`;
}

function makeGroundTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.03, size / 2, size / 2, size * 0.55);
  g.addColorStop(0, '#13293f');
  g.addColorStop(0.35, '#0d1e32');
  g.addColorStop(0.7, '#081422');
  g.addColorStop(1, '#050b16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 平铺多边形（绿地 / 水面），写入非索引顶点数组 */
function fillFlatPolygons(polys: number[][], y: number, colorHex: string, pos: number[], col: number[]) {
  const base = new THREE.Color(colorHex);
  for (const flat of polys) {
    const contour: THREE.Vector2[] = [];
    for (let i = 0; i + 1 < flat.length; i += 2) contour.push(new THREE.Vector2(flat[i], flat[i + 1]));
    if (contour.length < 3) continue;
    let faces: number[][] = [];
    try {
      faces = THREE.ShapeUtils.triangulateShape(contour, []);
    } catch {
      continue;
    }
    for (const f of faces) {
      for (const idx of f) {
        const p = contour[idx];
        pos.push(p.x, y, p.y);
        col.push(base.r, base.g, base.b);
      }
    }
  }
}

/** 折线带状路面（道路 / 河流），写入非索引顶点数组 */
function fillRibbons(
  ribbons: { pts: number[]; width: number }[],
  y: number,
  colorHex: string,
  pos: number[],
  col: number[],
) {
  const base = new THREE.Color(colorHex);
  for (const { pts, width } of ribbons) {
    const n = pts.length / 2;
    for (let i = 0; i < n - 1; i++) {
      const x1 = pts[i * 2];
      const z1 = pts[i * 2 + 1];
      const x2 = pts[(i + 1) * 2];
      const z2 = pts[(i + 1) * 2 + 1];
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.01) continue;
      const hw = width / 2;
      const ux = dx / len;
      const uz = dz / len;
      // 两端稍微外延，填补转折处的缝隙
      const ext = hw * 0.55;
      const sx1 = x1 - ux * ext;
      const sz1 = z1 - uz * ext;
      const sx2 = x2 + ux * ext;
      const sz2 = z2 + uz * ext;
      const nx = -uz * hw;
      const nz = ux * hw;
      const ax = sx1 + nx;
      const az = sz1 + nz;
      const bx = sx1 - nx;
      const bz = sz1 - nz;
      const cx = sx2 + nx;
      const cz = sz2 + nz;
      const dx2 = sx2 - nx;
      const dz2 = sz2 - nz;
      const quad = [ax, az, cx, cz, dx2, dz2, ax, az, dx2, dz2, bx, bz];
      for (let k = 0; k < quad.length; k += 2) {
        pos.push(quad[k], y, quad[k + 1]);
        col.push(base.r, base.g, base.b);
      }
    }
  }
}

/** 挤压白模建筑：顶部亮色 + 侧面按朝向明暗 + 底部渐暗 */
function fillBuildings(list: number[][], pos: number[], col: number[]) {
  const capBase = new THREE.Color('#e8eef6');
  const wallBase = new THREE.Color('#8096ae');
  const lx = -0.42;
  const lz = 0.72;
  const ll = Math.hypot(lx, lz);
  const lnx = lx / ll;
  const lnz = lz / ll;

  for (let bi = 0; bi < list.length; bi++) {
    const row = list[bi];
    const h = Math.min(row[0] * HEIGHT_SCALE, 200);
    const n = (row.length - 1) / 2;
    if (n < 3) continue;
    const jitter = 0.9 + 0.16 * h01(bi * 17.31);
    const contour: THREE.Vector2[] = [];
    for (let i = 0; i < n; i++) contour.push(new THREE.Vector2(row[1 + i * 2], row[2 + i * 2]));

    let faces: number[][] = [];
    try {
      faces = THREE.ShapeUtils.triangulateShape(contour, []);
    } catch {
      faces = [];
    }
    const capR = capBase.r * jitter;
    const capG = capBase.g * jitter;
    const capB = capBase.b * jitter;
    for (const f of faces) {
      for (const idx of f) {
        const p = contour[idx];
        pos.push(p.x, h, p.y);
        col.push(capR, capG, capB);
      }
    }

    let cz = 0;
    let cx = 0;
    for (const p of contour) {
      cx += p.x;
      cz += p.y;
    }
    cx /= n;
    cz /= n;

    for (let i = 0; i < n; i++) {
      const p = contour[i];
      const q = contour[(i + 1) % n];
      const ex = q.x - p.x;
      const ez = q.y - p.y;
      const len = Math.hypot(ex, ez);
      if (len < 0.05) continue;
      let nx = ez / len;
      let nz = -ex / len;
      const mx = (p.x + q.x) / 2 - cx;
      const mz = (p.y + q.y) / 2 - cz;
      if (nx * mx + nz * mz < 0) {
        nx = -nx;
        nz = -nz;
      }
      const dot = Math.max(0, nx * lnx + nz * lnz);
      const shade = (0.62 + 0.4 * dot) * jitter;
      const tr = wallBase.r * shade;
      const tg = wallBase.g * shade;
      const tb = wallBase.b * shade;
      const br = tr * 0.72;
      const bg2 = tg * 0.72;
      const bb = tb * 0.72;
      // 底面(暗) -> 顶面(亮) 的侧面四边形
      pos.push(p.x, 0, p.y, q.x, 0, q.y, q.x, h, q.y, p.x, 0, p.y, q.x, h, q.y, p.x, h, p.y);
      col.push(br, bg2, bb, br, bg2, bb, tr, tg, tb, br, bg2, bb, tr, tg, tb, tr, tg, tb);
    }
  }
}

function createMarkerEl(point: MapPoint, lone: boolean) {
  const color = STATUS_COLOR[point.status];
  const wrap = document.createElement('div');
  wrap.className = `m3d-marker-wrap zhfr-marker-wrap m3d-single${lone ? ' m3d-lone' : ''}`;
  const marker = document.createElement('div');
  marker.className = 'zhfr-marker';
  marker.style.setProperty('--mcolor', color);
  const pulse = document.createElement('div');
  pulse.className = 'zhfr-marker-pulse';
  const dot = document.createElement('div');
  dot.className = 'zhfr-marker-dot';
  marker.append(pulse, dot);
  const label = document.createElement('div');
  label.className = 'zhfr-marker-label';
  label.style.setProperty('--mcolor', color);
  label.textContent = point.name.length > 8 ? `${point.name.slice(0, 7)}…` : point.name;
  wrap.append(marker, label);
  return { wrap, marker, label };
}

/** 首页三维白模底图（Three.js，数据来自 OpenStreetMap） */
export default function Map3DView({ selectedKey, onSelect }: Map3DViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{
    select: (key: string | null) => void;
    reset: () => void;
    zoom: (factor: number) => void;
    setBasemap: (mode: BasemapMode) => void;
  } | null>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [basemap, setBasemap] = useState<BasemapMode>('white');
  const basemapRef = useRef<BasemapMode>('white');
  basemapRef.current = basemap;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disposed = false;
    let cleaned = false;
    let raf = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let fly: FlyState | null = null;
    const disposables: { dispose: () => void }[] = [];
    const cleanupFns: (() => void)[] = [];

    const teardown = () => {
      if (cleaned) return;
      cleaned = true;
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      for (const fn of cleanupFns) fn();
      for (const d of disposables) d.dispose();
      controls?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
        renderer = null;
      }
      apiRef.current = null;
    };

    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}map3d/shahai-city.json`);
        if (!res.ok) throw new Error(`三维底图数据加载失败 (${res.status})`);
        const data = (await res.json()) as CityData;
        if (disposed) return;

        const width = Math.max(1, root.clientWidth);
        const height = Math.max(1, root.clientHeight);
        const view = { w: width, h: height };

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(BG_COLOR);
        scene.fog = new THREE.Fog(BG_COLOR, 1500, 5600);

        const camera = new THREE.PerspectiveCamera(42, width / height, 5, 30000);
        const HOME_TARGET = new THREE.Vector3(0, 0, 0);
        // 参考高德 3D 地图示例：pitch 50°、rotation -15°
        const HOME_POS = new THREE.Vector3(-674, 2185, 2516);
        camera.position.copy(HOME_POS);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        root.prepend(renderer.domElement);

        // ---------- 城市底模 ----------
        const city = new THREE.Group();
        scene.add(city);

        const groundTex = makeGroundTexture();
        const groundGeo = new THREE.PlaneGeometry(16000, 16000);
        const groundMat = new THREE.MeshBasicMaterial({
          map: groundTex,
          color: groundTex ? '#ffffff' : '#0a1a2c',
          fog: true,
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.3;
        city.add(ground);
        disposables.push(groundGeo, groundMat);
        if (groundTex) disposables.push(groundTex);

        // 风格化底图要素（绿地 / 水系 / 路网），切换到真实地图底图时隐藏
        const styled = new THREE.Group();
        city.add(styled);

        const addLayer = (pos: number[], col: number[], parent: THREE.Group = styled) => {
          if (pos.length === 0) return;
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
          const mat = new THREE.MeshBasicMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
            fog: true,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.frustumCulled = false;
          parent.add(mesh);
          disposables.push(geo, mat);
        };

        {
          const pos: number[] = [];
          const col: number[] = [];
          fillFlatPolygons(data.green || [], 0.05, '#0e3433', pos, col);
          addLayer(pos, col);
        }
        {
          const pos: number[] = [];
          const col: number[] = [];
          fillFlatPolygons(data.water || [], 0.1, '#12406a', pos, col);
          addLayer(pos, col);
        }
        if (data.rivers && data.rivers.length > 0) {
          const pos: number[] = [];
          const col: number[] = [];
          const ribbons = data.rivers.map((row) => ({ width: row[0], pts: row.slice(1) }));
          fillRibbons(ribbons, 0.13, '#0c3152', pos, col);
          addLayer(pos, col);
        }
        // 道路：按等级分层，主干道叠加中线
        for (let cls = 0; cls < ROAD_WIDTH.length; cls++) {
          const pos: number[] = [];
          const col: number[] = [];
          const ribbons = data.roads
            .filter((row) => row[0] === cls)
            .map((row) => ({ width: ROAD_WIDTH[cls], pts: row.slice(1) }));
          if (ribbons.length === 0) continue;
          fillRibbons(ribbons, 0.24 + cls * 0.03, ROAD_COLOR[cls], pos, col);
          addLayer(pos, col);
          if (ROAD_CENTER_WIDTH[cls] > 0) {
            const cpos: number[] = [];
            const ccol: number[] = [];
            fillRibbons(
              ribbons.map((r) => ({ width: ROAD_CENTER_WIDTH[cls], pts: r.pts })),
              0.44,
              ROAD_CENTER_COLOR,
              cpos,
              ccol,
            );
            addLayer(cpos, ccol);
          }
        }
        {
          const pos: number[] = [];
          const col: number[] = [];
          fillBuildings(data.buildings || [], pos, col);
          addLayer(pos, col, city);
        }

        // ---------- 相机控制 ----------
        controls = new OrbitControls(camera, renderer.domElement);
        controls.target.copy(HOME_TARGET);
        controls.enableDamping = true;
        controls.dampingFactor = 0.09;
        controls.rotateSpeed = 0.55;
        controls.zoomSpeed = 0.9;
        controls.panSpeed = 1.0;
        controls.screenSpacePanning = false;
        controls.minDistance = 420;
        controls.maxDistance = 4300;
        controls.minPolarAngle = THREE.MathUtils.degToRad(16);
        controls.maxPolarAngle = THREE.MathUtils.degToRad(73);
        controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
        controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
        controls.update();

        // ---------- 视角动画 ----------
        const flyToPos = (toTarget: THREE.Vector3, toPos: THREE.Vector3, dur = 950) => {
          fly = {
            start: performance.now(),
            dur,
            fromPos: camera.position.clone(),
            toPos,
            fromTarget: controls!.target.clone(),
            toTarget: toTarget.clone(),
          };
        };
        const flyToPoint = (target: THREE.Vector3, distance: number) => {
          const offset = camera.position.clone().sub(controls!.target);
          offset.setLength(THREE.MathUtils.clamp(distance, controls!.minDistance, controls!.maxDistance));
          const toPos = target.clone().add(offset);
          if (toPos.y < 140) toPos.y = 140;
          flyToPos(target, toPos);
        };
        const zoomBy = (factor: number) => {
          const offset = camera.position.clone().sub(controls!.target);
          offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls!.minDistance, controls!.maxDistance));
          const toPos = controls!.target.clone().add(offset);
          if (toPos.y < 140) toPos.y = 140;
          flyToPos(controls!.target.clone(), toPos, 360);
        };
        const cancelFly = () => {
          fly = null;
        };
        renderer.domElement.addEventListener('pointerdown', cancelFly);
        renderer.domElement.addEventListener('wheel', cancelFly, { passive: true });
        // 参考高德 3D：Ctrl + 左键拖动也可以旋转/倾斜（在捕获阶段拦截，避免与左键平移冲突）
        const onCtrlPointerDown = (e: PointerEvent) => {
          if (!(e.ctrlKey || e.metaKey) || e.button !== 0 || e.target !== renderer!.domElement) return;
          e.preventDefault();
          e.stopPropagation();
          fly = null;
          const sph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls!.target));
          const start = { x: e.clientX, y: e.clientY, theta: sph.theta, phi: sph.phi, id: e.pointerId };
          const onMove = (ev: PointerEvent) => {
            if (ev.pointerId !== start.id) return;
            const radius = camera.position.distanceTo(controls!.target);
            const theta = start.theta - (ev.clientX - start.x) * 0.004;
            const phi = THREE.MathUtils.clamp(start.phi - (ev.clientY - start.y) * 0.004, controls!.minPolarAngle, controls!.maxPolarAngle);
            const sinPhi = Math.sin(phi);
            camera.position.set(
              controls!.target.x + radius * sinPhi * Math.sin(theta),
              controls!.target.y + radius * Math.cos(phi),
              controls!.target.z + radius * sinPhi * Math.cos(theta),
            );
            controls!.update();
          };
          const onUp = (ev: PointerEvent) => {
            if (ev.pointerId !== start.id) return;
            window.removeEventListener('pointermove', onMove, true);
            window.removeEventListener('pointerup', onUp, true);
          };
          window.addEventListener('pointermove', onMove, true);
          window.addEventListener('pointerup', onUp, true);
        };
        window.addEventListener('pointerdown', onCtrlPointerDown, true);
        cleanupFns.push(() => {
          renderer?.domElement.removeEventListener('pointerdown', cancelFly);
          renderer?.domElement.removeEventListener('wheel', cancelFly);
          window.removeEventListener('pointerdown', onCtrlPointerDown, true);
        });

        // ---------- 点位标记 / 聚合 ----------
        const overlay = root.querySelector<HTMLDivElement>('.m3d-overlay');
        const tipEl = root.querySelector<HTMLDivElement>('.m3d-tooltip');
        if (!overlay) throw new Error('三维底图容器缺失');

        overlay.innerHTML = '';
        let hover: { x: number; z: number; offset: number } | null = null;
        const showTip = (html: string, x: number, z: number, offset: number) => {
          if (!tipEl) return;
          tipEl.innerHTML = html;
          hover = { x, z, offset };
          tipEl.classList.add('visible');
        };
        const hideTip = () => {
          hover = null;
          if (tipEl) tipEl.classList.remove('visible');
        };

        // 贪心空间聚合
        const clusters: { x: number; z: number; points: MapPoint[] }[] = [];
        for (const p of MAP_POINTS) {
          const w = toWorld(p.lat, p.lng);
          let target: (typeof clusters)[number] | null = null;
          let best = 760;
          for (const c of clusters) {
            const d = Math.hypot(c.x - w.x, c.z - w.z);
            if (d < best) {
              best = d;
              target = c;
            }
          }
          if (target) {
            const n = target.points.length;
            target.x = (target.x * n + w.x) / (n + 1);
            target.z = (target.z * n + w.z) / (n + 1);
            target.points.push(p);
          } else {
            clusters.push({ x: w.x, z: w.z, points: [p] });
          }
        }
        const loneKeys = new Set<string>();
        for (const c of clusters) {
          if (c.points.length === 1) loneKeys.add(c.points[0].key);
        }

        const singleRefs: { key: string; wrap: HTMLDivElement; marker: HTMLDivElement; label: HTMLDivElement; x: number; z: number }[] = [];
        for (const p of MAP_POINTS) {
          const w = toWorld(p.lat, p.lng);
          const { wrap, marker, label } = createMarkerEl(p, loneKeys.has(p.key));
          wrap.addEventListener('mouseenter', () => showTip(projectTipHtml(p), w.x, w.z, 6));
          wrap.addEventListener('mouseleave', hideTip);
          wrap.addEventListener('click', (e) => {
            e.stopPropagation();
            selectRef.current(p.key);
          });
          overlay.appendChild(wrap);
          singleRefs.push({ key: p.key, wrap, marker, label, x: w.x, z: w.z });
        }

        const clusterRefs: { wrap: HTMLDivElement; x: number; z: number }[] = [];
        for (const c of clusters) {
          if (c.points.length < 2) continue;
          const total = c.points.length;
          const ok = c.points.filter((p) => p.status === 'success' || p.status === 'info').length;
          const bad = total - ok;
          const color = bad > 0 && bad / total > 0.3 ? '#ef4444' : '#10b981';
          const wrap = document.createElement('div');
          wrap.className = 'm3d-cluster-wrap zhfr-cluster-wrap';
          const inner = document.createElement('div');
          inner.className = 'zhfr-cluster';
          inner.style.setProperty('--c', color);
          inner.innerHTML =
            `<div class="zhfr-cluster-num">${total}</div>` +
            `<div class="zhfr-cluster-stat"><span class="zhfr-cluster-ok">正常 ${ok}</span><span class="zhfr-cluster-bad">异常 ${bad}</span></div>` +
            `<div class="zhfr-cluster-caption">人防工程</div>`;
          wrap.appendChild(inner);
          wrap.addEventListener('mouseenter', () =>
            showTip(
              clusterTipHtml(total, ok, bad, color, c.points.map((p) => p.name.replace('人防', ''))),
              c.x,
              c.z,
              10,
            ),
          );
          wrap.addEventListener('mouseleave', hideTip);
          wrap.addEventListener('click', (e) => {
            e.stopPropagation();
            const cur = camera.position.distanceTo(controls!.target);
            flyToPoint(new THREE.Vector3(c.x, 0, c.z), Math.min(cur, 1050));
          });
          overlay.appendChild(wrap);
          clusterRefs.push({ wrap, x: c.x, z: c.z });
        }

        // 悬停在点位/聚合标签上时滚轮仍可缩放
        const onOverlayWheel = (e: WheelEvent) => {
          if (!renderer) return;
          renderer.domElement.dispatchEvent(new WheelEvent('wheel', e));
        };
        overlay.addEventListener('wheel', onOverlayWheel, { passive: true });
        cleanupFns.push(() => overlay.removeEventListener('wheel', onOverlayWheel));

        // ---------- 片区名称标注（街道名） ----------
        const labelRefs: { el: HTMLDivElement; x: number; z: number }[] = [];
        for (const lb of data.labels || []) {
          const [text, x, z, kind] = lb;
          if (kind !== 'place' || !text.endsWith('街道')) continue;
          if (Math.hypot(x, z) > 2700) continue;
          const el = document.createElement('div');
          el.className = 'm3d-label';
          el.textContent = text;
          overlay.appendChild(el);
          labelRefs.push({ el, x, z });
        }

        // ---------- 真实地图底图（高德影像 / 路网瓦片，按需加载叠加；近景自动加载 z16 高清细节） ----------
        const TILE_MODES: ('sat' | 'road')[] = ['sat', 'road'];
        const tileMeshes: Partial<Record<'sat' | 'road', THREE.Mesh>> = {};
        const tileReady: Partial<Record<'sat' | 'road', boolean>> = {};
        const detailMeshes: Partial<Record<'sat' | 'road', THREE.Mesh>> = {};
        const detailLoading: Partial<Record<'sat' | 'road', boolean>> = {};
        let currentBasemap: BasemapMode = 'white';

        const syncBasemapView = () => {
          const m = currentBasemap;
          const useTile = m !== 'white' && !!tileReady[m];
          styled.visible = !useTile;
          overlay.classList.toggle('m3d-labels-hidden', useTile);
          for (const key of TILE_MODES) {
            const base = tileMeshes[key];
            if (base) base.visible = useTile && key === m;
            const detail = detailMeshes[key];
            if (detail) detail.visible = useTile && key === m;
          }
        };

        const createTilePlane = (
          mode: 'sat' | 'road',
          z: number,
          range: number,
          yPos: number,
          onReady: (mesh: THREE.Mesh) => void,
        ) => {
          const cx = lngToTileX(CENTER_LNG, z);
          const cy = latToTileY(CENTER_LAT, z);
          const txMin = Math.floor(cx) - range;
          const txMax = Math.floor(cx) + range;
          const tyMin = Math.floor(cy) - range;
          const tyMax = Math.floor(cy) + range;
          const cols = txMax - txMin + 1;
          const rows = tyMax - tyMin + 1;
          const canvas = document.createElement('canvas');
          canvas.width = cols * TILE_SIZE;
          canvas.height = rows * TILE_SIZE;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.fillStyle = mode === 'sat' ? '#0a1622' : '#0b1626';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(8, renderer!.capabilities.getMaxAnisotropy());

          const xL = (tileXToLng(txMin, z) - CENTER_LNG) * M_LNG;
          const xR = (tileXToLng(txMax + 1, z) - CENTER_LNG) * M_LNG;
          const zN = -(tileYToLat(tyMin, z) - CENTER_LAT) * M_LAT;
          const zS = -(tileYToLat(tyMax + 1, z) - CENTER_LAT) * M_LAT;
          const geo = new THREE.PlaneGeometry(xR - xL, zS - zN);
          const mat = new THREE.MeshBasicMaterial({
            map: tex,
            fog: true,
            color: mode === 'sat' ? '#c7d2e0' : '#e6edf5',
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.position.set((xL + xR) / 2, yPos, (zN + zS) / 2);
          mesh.visible = false;
          city.add(mesh);
          disposables.push(geo, mat, tex);

          const queue: [number, number][] = [];
          for (let ty = tyMin; ty <= tyMax; ty++) {
            for (let tx = txMin; tx <= txMax; tx++) queue.push([tx, ty]);
          }
          let active = 0;
          let left = queue.length;
          const pump = () => {
            if (disposed) return;
            while (active < 8 && queue.length > 0) {
              const [tx, ty] = queue.shift()!;
              active++;
              const img = new Image();
              img.crossOrigin = 'anonymous';
              const done = (ok: boolean) => {
                active--;
                left--;
                if (ok) {
                  const dx = (tx - txMin) * TILE_SIZE;
                  const dy = (ty - tyMin) * TILE_SIZE;
                  if (mode === 'road') ctx.filter = ROAD_FILTER;
                  ctx.drawImage(img, dx, dy, TILE_SIZE, TILE_SIZE);
                  ctx.filter = 'none';
                }
                if (left <= 0) {
                  tex.needsUpdate = true;
                  onReady(mesh);
                } else {
                  pump();
                }
              };
              img.onload = () => done(true);
              img.onerror = () => done(false);
              img.src = tileUrl(mode, z, tx, ty);
            }
          };
          pump();
        };

        const loadTileLayer = (mode: 'sat' | 'road') => {
          createTilePlane(mode, TILE_Z, TILE_RANGE, 0.03, (mesh) => {
            tileMeshes[mode] = mesh;
            tileReady[mode] = true;
            syncBasemapView();
          });
        };

        const loadDetailLayer = (mode: 'sat' | 'road') => {
          detailLoading[mode] = true;
          createTilePlane(mode, 16, 3, 0.04, (mesh) => {
            detailMeshes[mode] = mesh;
            syncBasemapView();
          });
        };

        const applyBasemap = (mode: BasemapMode) => {
          currentBasemap = mode;
          if (mode !== 'white' && !tileMeshes[mode] && !tileReady[mode]) {
            loadTileLayer(mode);
          }
          syncBasemapView();
        };

        const applySelected = (key: string | null) => {
          for (const ref of singleRefs) {
            const active = ref.key === key;
            ref.marker.classList.toggle('zhfr-marker-active', active);
            ref.label.classList.toggle('zhfr-marker-label-active', active);
            ref.wrap.style.zIndex = active ? '6' : '';
          }
        };
        const select = (key: string | null) => {
          applySelected(key);
          if (!key) return;
          const p = MAP_POINTS.find((x) => x.key === key);
          if (!p) return;
          const w = toWorld(p.lat, p.lng);
          const cur = camera.position.distanceTo(controls!.target);
          flyToPoint(new THREE.Vector3(w.x, 0, w.z), Math.min(cur, 1100));
        };
        const reset = () => {
          hideTip();
          flyToPos(HOME_TARGET, HOME_POS);
        };
        apiRef.current = { select, reset, zoom: zoomBy, setBasemap: applyBasemap };
        applyBasemap(basemapRef.current);

        // ---------- 高德风格控制条：罗盘（拖动旋转/倾斜，点击回正北） ----------
        const compassEl = root.querySelector<HTMLDivElement>('.m3d-compass');
        const dialEl = root.querySelector<SVGSVGElement>('.m3d-compass-dial');
        if (compassEl) {
          let drag: { x: number; y: number; theta: number; phi: number; moved: boolean; id: number } | null = null;
          const onCompassDown = (e: PointerEvent) => {
            e.preventDefault();
            e.stopPropagation();
            fly = null;
            try {
              compassEl.setPointerCapture(e.pointerId);
            } catch {
              /* ignore */
            }
            const sph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls!.target));
            drag = { x: e.clientX, y: e.clientY, theta: sph.theta, phi: sph.phi, moved: false, id: e.pointerId };
          };
          const onCompassMove = (e: PointerEvent) => {
            if (!drag || e.pointerId !== drag.id) return;
            const dx = e.clientX - drag.x;
            const dy = e.clientY - drag.y;
            if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
            const radius = camera.position.distanceTo(controls!.target);
            const theta = drag.theta + dx * 0.009;
            const phi = THREE.MathUtils.clamp(drag.phi + dy * 0.006, controls!.minPolarAngle, controls!.maxPolarAngle);
            const sinPhi = Math.sin(phi);
            camera.position.set(
              controls!.target.x + radius * sinPhi * Math.sin(theta),
              controls!.target.y + radius * Math.cos(phi),
              controls!.target.z + radius * sinPhi * Math.cos(theta),
            );
            controls!.update();
          };
          const onCompassUp = (e: PointerEvent) => {
            if (!drag || e.pointerId !== drag.id) return;
            const wasClick = !drag.moved;
            drag = null;
            try {
              compassEl.releasePointerCapture(e.pointerId);
            } catch {
              /* ignore */
            }
            if (wasClick) {
              // 点击罗盘：保持俯仰与距离，转回正北
              const off = camera.position.clone().sub(controls!.target);
              const radius = off.length();
              const phi = Math.acos(THREE.MathUtils.clamp(off.y / radius, -1, 1));
              const toPos = controls!.target
                .clone()
                .add(new THREE.Vector3(0, Math.cos(phi), Math.sin(phi)).multiplyScalar(radius));
              flyToPos(controls!.target.clone(), toPos, 520);
            }
          };
          compassEl.addEventListener('pointerdown', onCompassDown);
          compassEl.addEventListener('pointermove', onCompassMove);
          compassEl.addEventListener('pointerup', onCompassUp);
          compassEl.addEventListener('pointercancel', onCompassUp);
          cleanupFns.push(() => {
            compassEl.removeEventListener('pointerdown', onCompassDown);
            compassEl.removeEventListener('pointermove', onCompassMove);
            compassEl.removeEventListener('pointerup', onCompassUp);
            compassEl.removeEventListener('pointercancel', onCompassUp);
          });
        }

        // ---------- 尺寸自适应 ----------
        resizeObserver = new ResizeObserver(() => {
          if (!renderer) return;
          const w = Math.max(1, root.clientWidth);
          const h = Math.max(1, root.clientHeight);
          view.w = w;
          view.h = h;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        });
        resizeObserver.observe(root);

        // ---------- 渲染循环 ----------
        const tmp = new THREE.Vector3();
        let lastMode = '';
        let lastDialDeg = 9999;
        const animate = () => {
          if (disposed || !renderer) return;
          raf = requestAnimationFrame(animate);

          if (fly) {
            const t = Math.min(1, (performance.now() - fly.start) / fly.dur);
            const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            camera.position.lerpVectors(fly.fromPos, fly.toPos, e);
            controls!.target.lerpVectors(fly.fromTarget, fly.toTarget, e);
            if (t >= 1) fly = null;
          }
          controls!.update();
          controls!.target.x = THREE.MathUtils.clamp(controls!.target.x, -2600, 2600);
          controls!.target.z = THREE.MathUtils.clamp(controls!.target.z, -2600, 2600);
          controls!.target.y = 0;

          if (dialEl) {
            const offX = camera.position.x - controls!.target.x;
            const offZ = camera.position.z - controls!.target.z;
            const deg = (Math.atan2(offX, offZ) * 180) / Math.PI;
            if (Math.abs(deg - lastDialDeg) > 0.1) {
              lastDialDeg = deg;
              dialEl.style.transform = `rotate(${deg.toFixed(1)}deg)`;
            }
          }

          renderer.render(scene, camera);

          const dist = camera.position.distanceTo(controls!.target);
          const curBm = currentBasemap;
          if (curBm !== 'white' && tileReady[curBm] && !detailMeshes[curBm] && !detailLoading[curBm] && dist < 1700) {
            loadDetailLayer(curBm);
          }
          const mode = dist < SINGLE_DISTANCE ? 'single' : 'cluster';
          if (mode !== lastMode) {
            lastMode = mode;
            overlay.dataset.mode = mode;
            if (mode === 'single') hideTip();
          }

          const w = view.w;
          const h = view.h;
          const sxOf = (v: THREE.Vector3) => (v.x * 0.5 + 0.5) * w;
          const syOf = (v: THREE.Vector3) => (-v.y * 0.5 + 0.5) * h;

          for (const ref of singleRefs) {
            tmp.set(ref.x, 0, ref.z).project(camera);
            const visible = tmp.z > -1 && tmp.z < 1 && tmp.x > -1.12 && tmp.x < 1.12 && tmp.y > -1.12 && tmp.y < 1.12;
            if (!visible) {
              if (ref.wrap.style.visibility !== 'hidden') ref.wrap.style.visibility = 'hidden';
              continue;
            }
            if (ref.wrap.style.visibility === 'hidden') ref.wrap.style.visibility = '';
            const sx = sxOf(tmp);
            const sy = syOf(tmp);
            ref.wrap.style.transform = `translate3d(${(sx - 10).toFixed(1)}px, ${(sy - 10).toFixed(1)}px, 0)`;
          }
          for (const ref of clusterRefs) {
            tmp.set(ref.x, 0, ref.z).project(camera);
            const visible = tmp.z > -1 && tmp.z < 1 && tmp.x > -1.12 && tmp.x < 1.12 && tmp.y > -1.12 && tmp.y < 1.12;
            if (!visible) {
              if (ref.wrap.style.visibility !== 'hidden') ref.wrap.style.visibility = 'hidden';
              continue;
            }
            if (ref.wrap.style.visibility === 'hidden') ref.wrap.style.visibility = '';
            ref.wrap.style.transform = `translate3d(${sxOf(tmp).toFixed(1)}px, ${syOf(tmp).toFixed(1)}px, 0)`;
          }
          for (const ref of labelRefs) {
            tmp.set(ref.x, 0, ref.z).project(camera);
            const visible = tmp.z > -1 && tmp.z < 1 && tmp.x > -1.05 && tmp.x < 1.05 && tmp.y > -1.05 && tmp.y < 1.05;
            if (!visible) {
              if (ref.el.style.visibility !== 'hidden') ref.el.style.visibility = 'hidden';
              continue;
            }
            if (ref.el.style.visibility === 'hidden') ref.el.style.visibility = '';
            ref.el.style.transform = `translate3d(${sxOf(tmp).toFixed(1)}px, ${syOf(tmp).toFixed(1)}px, 0) translate(-50%, -50%)`;
          }
          if (hover && tipEl) {
            tmp.set(hover.x, 0, hover.z).project(camera);
            if (tmp.z > -1 && tmp.z < 1) {
              const tx = sxOf(tmp);
              const ty = Math.max(84, syOf(tmp) - 34 + hover.offset);
              tipEl.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) translate(-50%, -100%)`;
            }
          }
        };
        animate();
        if (!disposed) setLoading(false);
      } catch (error) {
        if (disposed) return;
        console.error('[Map3DView] 初始化失败', error);
        teardown();
        setFailed(true);
      }
    })();

    return teardown;
  }, []);

  useEffect(() => {
    apiRef.current?.select(selectedKey);
  }, [selectedKey]);

  if (failed) {
    return <MapView selectedKey={selectedKey} onSelect={onSelect} />;
  }

  return (
    <div className="m3d-root" ref={rootRef}>
      <div className="m3d-overlay" />
      <div className="m3d-tooltip" />
      <div className="m3d-ctrl">
        <div className="m3d-compass" title="拖动旋转 / 倾斜，点击回正北">
          <span className="m3d-chev m3d-chev-u" />
          <span className="m3d-chev m3d-chev-d" />
          <span className="m3d-chev m3d-chev-l" />
          <span className="m3d-chev m3d-chev-r" />
          <svg className="m3d-compass-dial" viewBox="0 0 48 48" aria-hidden="true">
            <polygon points="24,6 31,26 24,22 17,26" fill="#ff7a59" />
            <polygon points="24,42 31,26 24,30 17,26" fill="#9fb3c8" />
            <circle cx="24" cy="24" r="2.2" fill="#0a1628" stroke="#dbe7f3" strokeWidth="1" />
          </svg>
        </div>
        <div className="m3d-zoombar">
          <button type="button" title="放大" onClick={() => apiRef.current?.zoom(0.8)}>
            +
          </button>
          <button type="button" title="缩小" onClick={() => apiRef.current?.zoom(1.25)}>
            −
          </button>
        </div>
      </div>
      <div className="m3d-hud">
        <div className="m3d-basemap" role="group" aria-label="底图模式">
          {BASEMAP_OPTIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`m3d-bm-btn${basemap === value ? ' active' : ''}`}
              onClick={() => {
                setBasemap(value);
                apiRef.current?.setBasemap(value);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="m3d-hint">左键平移 · 右键 / Ctrl+左键旋转倾斜 · 滚轮缩放</span>
        <span className="m3d-attr">{BASEMAP_ATTR[basemap]}</span>
        <button type="button" className="m3d-reset" onClick={() => apiRef.current?.reset()}>
          <RotateCcw className="w-3 h-3" /> 复位视角
        </button>
      </div>
      {loading && <div className="m3d-loading">正在加载三维底图…</div>}
    </div>
  );
}
