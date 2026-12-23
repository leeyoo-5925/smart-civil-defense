import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface ModelPoint {
  /** 模型包围盒内的归一化坐标 (x, y, z)，范围 0~1 */
  anchor: [number, number, number];
  color: string;
  label: string;
  sys?: string;
  active?: boolean;
}

/**
 * 三维标注体系统一类型：锚点使用模型包围盒内归一化坐标 [x,y,z] 0~1
 * - point：人员/状态点（小圆呼吸光圈）
 * - label：出入口/POI 标签（脉冲圈 + 文字卡片）
 * - path：折线路径（虚线 + 流动动画）
 * - area：多边形色块区域（半透明面 + 边框 + 名称）
 */
export type Annotation =
  | {
      id: string;
      kind: 'point';
      anchor: [number, number, number];
      status: 'safe' | 'evacuating' | 'alert';
    }
  | {
      id: string;
      kind: 'label';
      anchor: [number, number, number];
      text: string;
      color: string;
      variant?: 'door';
      group?: string;
    }
  | {
      id: string;
      kind: 'path';
      points: [number, number, number][];
      color: string;
      dashed?: boolean;
      flow?: boolean;
      thickness?: number;
      group?: string;
    }
  | {
      id: string;
      kind: 'area';
      points: [number, number, number][];
      color: string;
      label?: string;
      group?: string;
    };

interface ModelViewerProps {
  modelUrl: string;
  className?: string;
  onReady?: () => void;
  points?: ModelPoint[];
  onPointClick?: (sys: string) => void;
  annotations?: Annotation[];
  sceneBg?: number;          // 场景背景色，默认 0x0a1420
  gridColor?: number;         // 网格辅助线颜色，默认 0x0a3050
  fogColor?: number;          // 雾颜色，默认 0x0a1420
  hiddenGroups?: string[];    // 需隐藏的标注分组（按 group 过滤）
}

interface PointRuntime {
  point: ModelPoint;
  worldPos: THREE.Vector3;
  screenEl: HTMLDivElement | null;
}

type AnnoWorld =
  | { id: string; kind: 'point'; pos: THREE.Vector3; status: string; screenEl: HTMLDivElement | null }
  | { id: string; kind: 'label'; pos: THREE.Vector3; text: string; color: string; variant?: string; group?: string; screenEl: HTMLDivElement | null }
  | { id: string; kind: 'path'; worldPts: THREE.Vector3[]; color: string; dashed: boolean; thickness: number; group?: string; screenEl: SVGPolylineElement | null; screenSvg?: SVGSVGElement }
  | { id: string; kind: 'area'; worldPts: THREE.Vector3[]; color: string; label?: string; group?: string; screenEl: SVGPolygonElement | null; labelEl?: HTMLDivElement | null; screenSvg?: SVGSVGElement };

const STATUS_COLOR: Record<string, string> = {
  safe: '#10b981',
  evacuating: '#f59e0b',
  alert: '#ef4444',
};

export default function ModelViewer({
  modelUrl,
  className,
  onReady,
  points = [],
  onPointClick,
  annotations = [],
  sceneBg = 0x0a1420,
  gridColor = 0x0a3050,
  fogColor = 0x0a1420,
  hiddenGroups = [],
}: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationIdRef = useRef<number>(0);

  const pointRuntimeRef = useRef<PointRuntime[]>([]);
  const annoRuntimeRef = useRef<AnnoWorld[]>([]);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const svgLayerRef = useRef<SVGSVGElement | null>(null);

  const [, forceTick] = useState(0);
  const pointsRef = useRef(points);
  pointsRef.current = points;
  const annoRef = useRef(annotations);
  annoRef.current = annotations;
  const hiddenRef = useRef(hiddenGroups);
  hiddenRef.current = hiddenGroups;

  const handleClickRef = useRef(onPointClick);
  handleClickRef.current = onPointClick;

  // 构建原 ModelPoint 的 HTML 标记节点
  const buildPointMarkers = useCallback(
    (overlay: HTMLDivElement, runtime: PointRuntime[]) => {
      runtime.forEach((rt) => {
        const p = rt.point;
        const wrap = document.createElement('div');
        wrap.className = 'twin3d-marker' + (p.active ? ' twin3d-marker-active' : '');
        wrap.style.setProperty('--mcolor', p.color);
        wrap.style.cssText +=
          ';position:absolute;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer;';
        wrap.title = p.label;
        wrap.dataset.sys = p.sys || p.label;

        const pulse = document.createElement('div');
        pulse.className = 'twin3d-marker-pulse';
        const dot = document.createElement('div');
        dot.className = 'twin3d-marker-dot';
        wrap.appendChild(pulse);
        wrap.appendChild(dot);
        overlay.appendChild(wrap);

        wrap.addEventListener('click', (e) => {
          e.stopPropagation();
          const sys = (e.currentTarget as HTMLElement).dataset.sys;
          if (sys) handleClickRef.current?.(sys);
        });
        rt.screenEl = wrap;
      });
    },
    []
  );

  // 归一化锚点 → 世界坐标（基于模型原始 box+size，应用 scale & 平移）
  const anchorToWorld = (
    a: [number, number, number],
    box: THREE.Box3,
    size: THREE.Vector3,
    scale: number,
    modelPos: THREE.Vector3
  ): THREE.Vector3 => {
    const local = new THREE.Vector3(
      box.min.x + a[0] * size.x,
      box.min.y + a[1] * size.y,
      box.min.z + a[2] * size.z
    );
    local.multiplyScalar(scale);
    return new THREE.Vector3(
      local.x + modelPos.x,
      local.y + modelPos.y,
      local.z + modelPos.z
    );
  };

  // hex → rgb 字符串
  const hexToRgb = (hex: string) => {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return {
      r: parseInt(full.substring(0, 2), 16),
      g: parseInt(full.substring(2, 4), 16),
      b: parseInt(full.substring(4, 6), 16),
    };
  };

  // 构建 annotations 的 DOM 节点
  const buildAnnotationNodes = useCallback(
    (container: HTMLElement, overlay: HTMLDivElement, svgLayer: SVGSVGElement, runtime: AnnoWorld[]) => {
      runtime.forEach((a) => {
        if (a.kind === 'point') {
          const wrap = document.createElement('div');
          wrap.style.cssText =
            'position:absolute;transform:translate(-50%,-50%);width:14px;height:14px;';
          const status = a.status;
          const color = STATUS_COLOR[status] ?? '#10b981';
          const c = hexToRgb(color);

          // 呼吸光圈
          const halo = document.createElement('div');
          halo.style.cssText = `position:absolute;inset:-6px;border-radius:50%;background:rgba(${c.r},${c.g},${c.b},0.18);animation:sim3d-breath 1.8s ease-in-out infinite;`;
          // 中心点（白边 + 发光）
          const dot = document.createElement('div');
          dot.style.cssText = `position:absolute;inset:2px;border-radius:50%;background:${color};border:1px solid rgba(255,255,255,0.7);box-shadow:0 0 6px ${color};`;
          wrap.appendChild(halo);
          wrap.appendChild(dot);
          overlay.appendChild(wrap);
          a.screenEl = wrap;
        } else if (a.kind === 'label') {
          const wrap = document.createElement('div');
          wrap.style.cssText =
            'position:absolute;transform:translate(-50%,-100%);pointer-events:none;';
          if (a.group) wrap.dataset.group = a.group;
          const color = a.color;
          const c = hexToRgb(color);

          // 脉冲圈（中心点）
          const pulse = document.createElement('div');
          pulse.style.cssText = `position:absolute;left:50%;top:100%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:${color};opacity:0.35;animation:marker-pulse 1.8s ease-out infinite;`;

          // 卡片
          const card = document.createElement('div');
          const variantClass =
            a.variant === 'door'
              ? `background:${color};color:#fff;padding:2px 10px;border-radius:4px;box-shadow:0 0 8px rgba(${c.r},${c.g},${c.b},0.45);font-size:10px;font-family:ui-monospace,monospace;font-weight:700;letter-spacing:0.05em;white-space:nowrap;`
              : `background:rgba(15,31,53,0.85);color:${color};padding:2px 8px;border-radius:4px;border:1px solid ${color};font-size:10px;font-family:ui-monospace,monospace;white-space:nowrap;`;
          card.style.cssText = variantClass + ';position:relative;margin-bottom:14px;text-align:center;';
          card.textContent = a.text;

          wrap.appendChild(card);
          wrap.appendChild(pulse);
          overlay.appendChild(wrap);
          a.screenEl = wrap;
        } else if (a.kind === 'path') {
          const svgNS = 'http://www.w3.org/2000/svg';
          const poly = document.createElementNS(svgNS, 'polyline');
          poly.setAttribute('fill', 'none');
          if (a.group) poly.dataset.group = a.group;
          poly.setAttribute('stroke', a.color);
          poly.setAttribute('stroke-width', String(a.thickness || 2));
          poly.setAttribute('stroke-linecap', 'round');
          poly.setAttribute('stroke-linejoin', 'round');
          if (a.dashed) {
            poly.setAttribute('stroke-dasharray', '8 5');
            // 流动：用 CSS 动画 dashoffset
            const c = hexToRgb(a.color);
            poly.style.filter = `drop-shadow(0 0 3px rgba(${c.r},${c.g},${c.b},0.8))`;
            poly.style.animation = 'sim3d-flow 1s linear infinite';
          } else {
            poly.style.opacity = '0.9';
          }
          svgLayer.appendChild(poly);
          a.screenEl = poly;
        } else if (a.kind === 'area') {
          const svgNS = 'http://www.w3.org/2000/svg';
          const polygon = document.createElementNS(svgNS, 'polygon');
          if (a.group) polygon.dataset.group = a.group;
          const c = hexToRgb(a.color);
          polygon.setAttribute('fill', `rgba(${c.r},${c.g},${c.b},0.08)`);
          polygon.setAttribute('stroke', a.color);
          polygon.setAttribute('stroke-width', '1.2');
          polygon.setAttribute('stroke-dasharray', '4 3');
          polygon.style.opacity = '0.9';
          svgLayer.appendChild(polygon);
          a.screenEl = polygon;

          // 区域名标签（挂在区域中心，取平均坐标）
          if (a.label) {
            const sum = a.worldPts.reduce(
              (acc, p) => acc.add(p),
              new THREE.Vector3(0, 0, 0)
            );
            const centroid = sum.multiplyScalar(1 / a.worldPts.length);
            // 计算 topmost 投影点：标签放在区域上边
            a.worldPts.forEach((p) => {
              if (p.y > centroid.y) centroid.y = p.y;
            });
            const lbl = document.createElement('div');
            lbl.style.cssText = `position:absolute;transform:translate(-50%,-50%);color:${a.color};font-size:11px;font-family:ui-monospace,monospace;letter-spacing:0.05em;padding:3px 8px;background:rgba(15,31,53,0.55);border:1px solid rgba(${c.r},${c.g},${c.b},0.35);border-radius:4px;white-space:nowrap;pointer-events:none;`;
            if (a.group) lbl.dataset.group = a.group;
            lbl.textContent = a.label;
            overlay.appendChild(lbl);
            a.labelEl = lbl;
            a.screenSvg = svgLayer;
          }
        }
        void container;
      });
    },
    []
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // HTML overlay 层（点 / 出入口卡片 / 区域文字标签）
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2;';
    overlay.classList.add('twin3d-overlay');
    container.appendChild(overlay);
    overlayRef.current = overlay;

    // SVG overlay 层（path 折线 / area 多边形）
    const svgNS = 'http://www.w3.org/2000/svg';
    const svgLayer = document.createElementNS(svgNS, 'svg');
    svgLayer.setAttribute('width', '100%');
    svgLayer.setAttribute('height', '100%');
    svgLayer.setAttribute('viewBox', '0 0 1 1');
    svgLayer.setAttribute('preserveAspectRatio', 'none');
    svgLayer.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none;overflow:visible;';
    container.appendChild(svgLayer);
    svgLayerRef.current = svgLayer;

    // ===== Scene =====
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(sceneBg);
    scene.fog = new THREE.Fog(fogColor, 15, 60);
    sceneRef.current = scene;

    // ===== Camera =====
    const width = container.clientWidth;
    const height = container.clientHeight;
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.01, 500);
    camera.position.set(8, 6, 10);
    cameraRef.current = camera;

    // ===== Renderer =====
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ===== Lights =====
    const isDark = sceneBg <= 0x2a3a4a;
    const ambientIntensity = isDark ? 0.6 : 1.0;
    const ambient = new THREE.AmbientLight(0x4a6a8a, ambientIntensity);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.2 : 2.0);
    dirLight.position.set(10, 15, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 50;
    dirLight.shadow.camera.left = -15;
    dirLight.shadow.camera.right = 15;
    dirLight.shadow.camera.top = 15;
    dirLight.shadow.camera.bottom = -15;
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0x00aaff, isDark ? 0.4 : 0.6);
    fillLight.position.set(-8, 5, -6);
    scene.add(fillLight);
    const pointLight = new THREE.PointLight(0xffaa44, isDark ? 0.5 : 0.8, 20);
    pointLight.position.set(0, 3, 5);
    scene.add(pointLight);

    // ===== 地面 =====
    const groundGeo = new THREE.PlaneGeometry(60, 60);
    const groundMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x0d1825 : 0xe0e4e8,
      roughness: 0.85,
      metalness: 0.05,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);
    const grid = new THREE.GridHelper(40, 40, gridColor, isDark ? 0x0a2040 : 0x7a8a9a);
    (grid.material as THREE.Material).opacity = isDark ? 0.3 : 0.4;
    (grid.material as THREE.Material).transparent = true;
    scene.add(grid);

    // ===== Controls =====
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.5;
    controls.maxDistance = 100;
    controls.minZoom = 0.1;
    controls.maxZoom = 50;
    controls.maxPolarAngle = Math.PI * 0.9;
    controls.target.set(0, 2, 0);
    controls.update();
    controlsRef.current = controls;

    // ===== 加载 GLB 模型 =====
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(dracoLoader);

    // 可见加载指示器
    const loadingEl = document.createElement('div');
    loadingEl.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:10;background:rgba(0,0,0,0.3);color:#94a3b8;font-size:13px;font-family:ui-monospace,monospace;pointer-events:none;';
    const spinner = document.createElement('div');
    spinner.style.cssText = 'width:28px;height:28px;border:3px solid rgba(148,163,184,0.2);border-top-color:#38bdf8;border-radius:50%;animation:spin 0.8s linear infinite;';
    const label = document.createElement('div');
    label.textContent = '加载模型中... 0%';
    loadingEl.appendChild(spinner);
    loadingEl.appendChild(label);
    container.appendChild(loadingEl);

    // inject keyframes if not present
    if (!document.getElementById('modelviewer-spin')) {
      const style = document.createElement('style');
      style.id = 'modelviewer-spin';
      style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
      document.head.appendChild(style);
    }

    loader.load(
      modelUrl,
      (gltf) => {
        loadingEl.remove();
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxSize = Math.max(size.x, size.y, size.z);
        const scale = 8 / maxSize;
        model.scale.setScalar(scale);
        model.position.x = -center.x * scale;
        model.position.y = -box.min.y * scale;
        model.position.z = -center.z * scale;

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat.color) mat.color.multiplyScalar(1.1);
              mat.envMapIntensity = 0.5;
            }
          }
        });
        scene.add(model);

        // 1) 原 ModelPoints → 世界坐标
        const pts = pointsRef.current;
        const ptRuntime: PointRuntime[] = pts.map((p) => ({
          point: p,
          worldPos: anchorToWorld(p.anchor, box, size, scale, model.position),
          screenEl: null,
        }));
        pointRuntimeRef.current = ptRuntime;
        buildPointMarkers(overlay, ptRuntime);

        // 2) Annotations → 世界坐标
        const anno: AnnoWorld[] = annoRef.current.map((an): AnnoWorld => {
          if (an.kind === 'point') {
            return {
              id: an.id,
              kind: 'point',
              pos: anchorToWorld(an.anchor, box, size, scale, model.position),
              status: an.status,
              screenEl: null,
            };
          }
          if (an.kind === 'label') {
            return {
              id: an.id,
              kind: 'label',
              pos: anchorToWorld(an.anchor, box, size, scale, model.position),
              text: an.text,
              color: an.color,
              variant: an.variant,
              screenEl: null,
            };
          }
          if (an.kind === 'path') {
            return {
              id: an.id,
              kind: 'path',
              worldPts: an.points.map((a) => anchorToWorld(a, box, size, scale, model.position)),
              color: an.color,
              dashed: !!an.dashed,
              thickness: an.thickness ?? 2,
              screenEl: null,
            };
          }
          // area
          return {
            id: an.id,
            kind: 'area',
            worldPts: an.points.map((p) => anchorToWorld(p, box, size, scale, model.position)),
            color: an.color,
            label: an.label,
            screenEl: null,
          };
        });
        annoRuntimeRef.current = anno;
        buildAnnotationNodes(container, overlay, svgLayer, anno);

        // 调整相机对准模型
        const modelBox = new THREE.Box3().setFromObject(model);
        const modelSize = modelBox.getSize(new THREE.Vector3());
        const modelCenter = modelBox.getCenter(new THREE.Vector3());
        controls.target.copy(modelCenter);
        const fitDistance = Math.max(modelSize.x, modelSize.y, modelSize.z) * 1.5;
        camera.position.set(
          modelCenter.x + fitDistance * 0.7,
          modelCenter.y + fitDistance * 0.5,
          modelCenter.z + fitDistance * 0.8
        );
        camera.near = 0.01;
        camera.far = 500;
        camera.updateProjectionMatrix();
        controls.update();

        forceTick((t) => t + 1);
        onReady?.();
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.round((xhr.loaded / xhr.total) * 100);
          container.setAttribute('data-loading', `${pct}%`);
          label.textContent = `加载模型中... ${pct}%`;
        } else {
          const mb = (xhr.loaded / 1024 / 1024).toFixed(1);
          label.textContent = `加载模型中... ${mb} MB`;
        }
      },
      (error) => {
        console.error('GLB 模型加载失败:', error);
        loadingEl.innerHTML = '';
        loadingEl.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:10;background:rgba(0,0,0,0.5);color:#ef4444;font-size:13px;font-family:ui-monospace,monospace;pointer-events:none;';
        const errIcon = document.createElement('div');
        errIcon.textContent = '模型加载失败';
        errIcon.style.cssText = 'font-size:14px;font-weight:600;';
        const errMsg = document.createElement('div');
        errMsg.textContent = String((error as Error)?.message || error || '未知错误');
        errMsg.style.cssText = 'font-size:11px;color:#94a3b8;max-width:280px;text-align:center;word-break:break-all;';
        loadingEl.appendChild(errIcon);
        loadingEl.appendChild(errMsg);
      }
    );

    /** 统一投影：世界坐标 → 屏幕像素 */
    const projectPx = (world: THREE.Vector3, cam: THREE.PerspectiveCamera, w: number, h: number) => {
      const v = world.clone().project(cam);
      const sx = (v.x * (w / 2)) + w / 2;
      const sy = -(v.y * (h / 2)) + h / 2;
      const behind = v.z > 1 || v.z < -1;
      return { sx, sy, behind };
    };

    const updateOverlay = () => {
      if (!container || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;

      // ModelPoints
      for (const rt of pointRuntimeRef.current) {
        if (!rt.screenEl) continue;
        const { sx, sy, behind } = projectPx(rt.worldPos, camera, w, h);
        if (behind || sx < -100 || sx > w + 100 || sy < -100 || sy > h + 100) {
          rt.screenEl.style.display = 'none';
        } else {
          rt.screenEl.style.display = 'block';
          rt.screenEl.style.left = `${sx}px`;
          rt.screenEl.style.top = `${sy}px`;
        }
      }

      // Annotations
      const hidden = hiddenRef.current;
      for (const a of annoRuntimeRef.current) {
        const isHidden = 'group' in a && !!a.group && hidden.includes(a.group!);
        if (a.kind === 'point' || a.kind === 'label') {
          if (!a.screenEl) continue;
          if (isHidden) {
            a.screenEl.style.display = 'none';
            continue;
          }
          const { sx, sy, behind } = projectPx(a.pos, camera, w, h);
          if (behind || sx < -200 || sx > w + 200 || sy < -200 || sy > h + 200) {
            a.screenEl.style.display = 'none';
          } else {
            a.screenEl.style.display = 'block';
            a.screenEl.style.left = `${sx}px`;
            a.screenEl.style.top = `${sy}px`;
          }
        } else if (a.kind === 'path') {
          if (!a.screenEl) continue;
          const parts: string[] = [];
          let anyBehind = false;
          for (const p of a.worldPts) {
            const { sx, sy, behind } = projectPx(p, camera, w, h);
            if (behind) anyBehind = true;
            parts.push(`${sx},${sy}`);
          }
          a.screenEl.setAttribute('points', parts.join(' '));
          a.screenEl.style.display = anyBehind || isHidden ? 'none' : 'block';
        } else if (a.kind === 'area') {
          if (a.screenEl) {
            const parts: string[] = [];
            let anyBehind = false;
            for (const p of a.worldPts) {
              const { sx, sy, behind } = projectPx(p, camera, w, h);
              if (behind) anyBehind = true;
              parts.push(`${sx},${sy}`);
            }
            a.screenEl.setAttribute('points', parts.join(' '));
            a.screenEl.style.display = anyBehind || isHidden ? 'none' : 'block';
          }
          if (a.labelEl) {
            // 质心
            const sum = a.worldPts.reduce(
              (acc, p) => acc.add(p),
              new THREE.Vector3(0, 0, 0)
            );
            const centroid = sum.multiplyScalar(1 / a.worldPts.length);
            // 顶部中心：y 取最高
            a.worldPts.forEach((p) => {
              if (p.y > centroid.y) centroid.y = p.y;
            });
            const { sx, sy, behind } = projectPx(centroid, camera, w, h);
            if (behind || sx < -200 || sx > w + 200 || sy < -200 || sy > h + 200 || isHidden) {
              a.labelEl.style.display = 'none';
            } else {
              a.labelEl.style.display = 'block';
              a.labelEl.style.left = `${sx}px`;
              a.labelEl.style.top = `${sy}px`;
            }
          }
        }
      }
    };

    // ===== 渲染循环 =====
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
      updateOverlay();
    };
    animate();

    // ===== 窗口大小 =====
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // ===== 外部按钮 =====
    const handleZoomIn = () => {
      const dir = camera.position.clone().sub(controls.target).normalize();
      const dist = camera.position.distanceTo(controls.target);
      const newDist = Math.max(controls.minDistance, dist * 0.8);
      camera.position.copy(controls.target).add(dir.multiplyScalar(newDist));
      controls.update();
    };
    const handleZoomOut = () => {
      const dir = camera.position.clone().sub(controls.target).normalize();
      const dist = camera.position.distanceTo(controls.target);
      const newDist = Math.min(controls.maxDistance, dist * 1.25);
      camera.position.copy(controls.target).add(dir.multiplyScalar(newDist));
      controls.update();
    };
    const handleReset = () => {
      const box = new THREE.Box3();
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh && child !== ground) box.expandByObject(child);
      });
      if (!box.isEmpty()) {
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const fitDist = maxDim * 1.5;
        camera.position.set(center.x + fitDist * 0.7, center.y + fitDist * 0.5, center.z + fitDist * 0.8);
        controls.target.copy(center);
        controls.update();
      }
    };
    window.addEventListener('twin-zoom-in', handleZoomIn);
    window.addEventListener('twin-zoom-out', handleZoomOut);
    window.addEventListener('twin-reset-view', handleReset);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('twin-zoom-in', handleZoomIn);
      window.removeEventListener('twin-zoom-out', handleZoomOut);
      window.removeEventListener('twin-reset-view', handleReset);
      cancelAnimationFrame(animationIdRef.current);
      controls.dispose();
      dracoLoader.dispose();
      renderer.dispose();
      if (overlay && container.contains(overlay)) container.removeChild(overlay);
      if (container.contains(svgLayer)) container.removeChild(svgLayer);
      if (container.contains(loadingEl)) container.removeChild(loadingEl);
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      overlayRef.current = null;
      svgLayerRef.current = null;
      pointRuntimeRef.current = [];
      annoRuntimeRef.current = [];
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material?.dispose();
        }
      });
    };
  }, [modelUrl, onReady, buildPointMarkers, buildAnnotationNodes]);

  return <div ref={containerRef} className={className} style={{ width: '100%', height: '100%' }} />;
}
