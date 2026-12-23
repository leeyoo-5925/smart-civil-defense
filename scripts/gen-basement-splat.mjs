// 生成演示用的 3DGS .splat 场景（地下人防地下室）
// 运行：
//   node scripts/gen-basement-splat.mjs            -> 改造后（停车场）
//   node scripts/gen-basement-splat.mjs --before   -> 改造前（毛坯）
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
/** 改造前：同结构、同相机，但为毛坯状态 */
const BEFORE = process.argv.includes('--before');
const OUT = resolve(__dirname, BEFORE ? '../public/models/basement-before.splat' : '../public/models/basement.splat');

let seed = 20261210;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
const splats = [];

function push(x, y, z, sx, sy, sz, r, g, b, a = 255) {
  splats.push([x, y, z, sx, sy, sz, clamp255(r), clamp255(g), clamp255(b), clamp255(a)]);
}

// 主厅尺寸：x [-10, 10]，z [-9, 9]，层高 3.9 m
const LIGHTS = [];
if (BEFORE) {
  // 改造前：只有四盏老旧灯具，照度低、光斑不均
  for (const x of [-6.5, 6.5]) {
    LIGHTS.push({ x, y: 3.5, z: -2.25, power: 0.4 });
    LIGHTS.push({ x, y: 3.5, z: 6.75, power: 0.35 });
  }
} else {
  // 顶灯（主厅 3 × 4）
  for (const x of [-6.5, 0, 6.5]) {
    for (const z of [-6.75, -2.25, 2.25, 6.75]) LIGHTS.push({ x, y: 3.5, z, power: 0.8 });
  }
  // 滤毒室与转换间补光
  LIGHTS.push({ x: -12.5, y: 3.0, z: -1.5, power: 0.5 });
  LIGHTS.push({ x: 12.4, y: 3.1, z: 3.4, power: 0.4 });
  LIGHTS.push({ x: 0, y: 2.6, z: -13, power: 0.3 });
}

/**
 * 结构面基准亮度：按朝向把地面 / 顶棚 / 墙面 / 柱子分成不同明暗层，
 * 再叠加顶灯光池与高度衰减，让形体边界一眼可分。
 */
function shade(x, y, z, nx = 0, ny = 1, nz = 0) {
  let base;
  if (ny > 0.5) base = 0.7; // 朝上的水平面：地面、梁顶
  else if (ny < -0.5) base = 0.44; // 朝下的水平面：顶棚、梁底
  else if (Math.abs(nx) > 0.5) base = nx > 0 ? 0.86 : 0.8; // 东西朝向的墙面
  else base = nz > 0 ? 0.82 : 0.88; // 南北朝向的墙面

  // 顶灯局部光池（范围收敛，避免整片发白）
  for (const L of LIGHTS) {
    const dx = x - L.x;
    const dy = y - L.y;
    const dz = z - L.z;
    base += (BEFORE ? 0.16 : 0.24) / (1 + (dx * dx + dy * dy + dz * dz) * 0.32);
  }
  // 越靠近顶棚越暗，形成顶部收暗的层次
  base *= 1 - Math.max(0, y - 2.2) * 0.06;
  return Math.min(1.12, base) * (BEFORE ? 0.9 : 1);
}

/** 水平面（地面 / 顶棚） */
function planeY(y, x0, x1, z0, z1, step, colorFn, sx = 0.058, sy = 0.014, sz = 0.058) {
  for (let x = x0; x <= x1; x += step) {
    for (let z = z0; z <= z1; z += step) {
      const jx = x + (rand() - 0.5) * step * 0.35;
      const jz = z + (rand() - 0.5) * step * 0.35;
      const c = colorFn(jx, jz);
      if (!c) continue;
      push(jx, y + (rand() - 0.5) * 0.012, jz, sx, sy, sz, c[0], c[1], c[2], c[3] ?? 255);
    }
  }
}

/** 垂直面（法线 x） */
function planeX(x, z0, z1, y0, y1, step, colorFn, sx = 0.014, sy = 0.052, sz = 0.052) {
  for (let z = z0; z <= z1; z += step) {
    for (let y = y0; y <= y1; y += step) {
      const jz = z + (rand() - 0.5) * step * 0.35;
      const jy = y + (rand() - 0.5) * step * 0.35;
      const c = colorFn(jz, jy);
      if (!c) continue;
      push(x + (rand() - 0.5) * 0.016, jy, jz, sx, sy, sz, c[0], c[1], c[2], c[3] ?? 255);
    }
  }
}

/** 垂直面（法线 z） */
function planeZ(z, x0, x1, y0, y1, step, colorFn, sx = 0.052, sy = 0.052, sz = 0.014) {
  for (let x = x0; x <= x1; x += step) {
    for (let y = y0; y <= y1; y += step) {
      const jx = x + (rand() - 0.5) * step * 0.35;
      const jy = y + (rand() - 0.5) * step * 0.35;
      const c = colorFn(jx, jy);
      if (!c) continue;
      push(jx, jy, z + (rand() - 0.5) * 0.016, sx, sy, sz, c[0], c[1], c[2], c[3] ?? 255);
    }
  }
}

/** 简单长方体表面采样 */
function box(cx, cy, cz, dx, dy, dz, step, colorFn) {
  const s = step * 0.5;
  const x0 = cx - dx / 2;
  const x1 = cx + dx / 2;
  const y0 = cy - dy / 2;
  const y1 = cy + dy / 2;
  const z0 = cz - dz / 2;
  const z1 = cz + dz / 2;
  for (let x = x0; x <= x1; x += step) {
    for (let z = z0; z <= z1; z += step) {
      const c = colorFn('top', x, y1, z);
      push(x, y1, z, s, 0.012, s, c[0], c[1], c[2]);
      const cb = colorFn('bottom', x, y0, z);
      push(x, y0, z, s, 0.012, s, cb[0], cb[1], cb[2]);
    }
  }
  for (let y = y0; y <= y1; y += step) {
    for (let z = z0; z <= z1; z += step) {
      const c = colorFn('side', x0, y, z);
      push(x0, y, z, 0.012, s, s, c[0], c[1], c[2]);
      const c2 = colorFn('side', x1, y, z);
      push(x1, y, z, 0.012, s, s, c2[0], c2[1], c2[2]);
    }
    for (let x = x0; x <= x1; x += step) {
      const c = colorFn('end', x, y, z0);
      push(x, y, z0, s, s, 0.012, c[0], c[1], c[2]);
      const c2 = colorFn('end', x, y, z1);
      push(x, y, z1, s, s, 0.012, c2[0], c2[1], c2[2]);
    }
  }
}

// ============ 主厅地面 ============
planeY(0, -10, 10, -9, 9, 0.1, (x, z) => {
  const t = shade(x, 0, z, 0, 1, 0);
  if (BEFORE) {
    // 毛坯水泥地：土灰底色、油污、积水痕迹与裂缝
    const oil = Math.max(0, Math.sin(x * 0.7 + 1.3) * Math.sin(z * 0.55 - 0.6));
    const patch = 0.82 + 0.18 * Math.sin(x * 1.7 + z * 0.9);
    const crack = Math.abs(Math.sin(x * 0.6) + Math.cos(z * 0.45)) < 0.055 ? 0.6 : 1;
    const f = t * patch * (1 - oil * 0.3) * crack * (0.97 + rand() * 0.06);
    return [104 * f, 99 * f, 92 * f];
  }
  // 车道与车位区做轻微明暗区分，强化停车布置的读图性
  const lane = Math.abs(x) < 3.4 ? 1.04 : 0.96;
  const tire = Math.abs(x) < 2.8 ? 0.94 + 0.06 * Math.sin(z * 2.2) : 1;
  const stain = 0.9 + 0.1 * Math.sin(x * 0.9 + z * 0.55);
  const n = 0.98 + rand() * 0.04;
  const f = t * lane * tire * stain * n;
  return [96 * f, 100 * f, 104 * f];
});

// 停车位标线与挡车器（改造后新增）
if (!BEFORE) {
// 停车位黄色标线（左右两排）
const stallZs = [-8, -5.5, -3, -0.5, 2, 4.5, 7];
for (const z of stallZs) {
  for (const xr of [[-9.8, -4.9], [4.9, 9.8]]) {
    for (let x = xr[0]; x <= xr[1]; x += 0.055) {
      const t = shade(x, 0, z, 0, 1, 0) * (0.95 + rand() * 0.1);
      push(x, 0.02, z + (rand() - 0.5) * 0.015, 0.038, 0.01, 0.038, 236 * t, 198 * t, 72 * t);
    }
  }
}
for (const x of [-4.9, 4.9]) {
  for (let z = -8.2; z <= 7.2; z += 0.055) {
    const t = shade(x, 0, z, 0, 1, 0) * (0.95 + rand() * 0.1);
    push(x, 0.02, z, 0.038, 0.01, 0.038, 236 * t, 198 * t, 72 * t);
  }
}

// 车位挡车器（每格末端），强化“停车场”结构辨识
for (const z of stallZs.map((v, i, arr) => (i === 0 ? (v + arr[1]) / 2 : (v + arr[i - 1]) / 2))) {
  for (const x of [-9.3, 9.3]) {
    box(x, 0.07, z, 0.22, 0.14, 1.1, 0.11, (part, px, py, pz) => {
      const t = shade(px, py, pz, 0, part === 'top' ? 1 : 0, 0) * (part === 'top' ? 1 : 0.78);
      return [188 * t, 190 * t, 194 * t];
    });
  }
}
}

// ============ 主厅顶棚 ============
planeY(3.9, -10, 10, -9, 9, 0.11, (x, z) => {
  const t = shade(x, 3.9, z, 0, -1, 0) * (0.985 + rand() * 0.03);
  if (BEFORE) {
    // 改造前：顶板未做涂装，返潮发霉、积灰
    const damp = 0.7 + 0.3 * Math.max(0, Math.sin(x * 0.8) * Math.cos(z * 0.6));
    return [90 * t * damp, 86 * t * damp, 78 * t * damp];
  }
  return [96 * t, 99 * t, 103 * t];
}, 0.058, 0.014, 0.058);

// ============ 四周墙体 ============
function wallColor(x, y, z, nx, nz) {
  const t = shade(x, y, z, nx, 0, nz) * (0.985 + rand() * 0.03);
  if (BEFORE) {
    // 改造前：原结构混凝土 + 老旧涂料，返潮、霉斑，无墙裙分色
    const damp = 0.76 + 0.24 * Math.max(0, Math.sin(z * 0.9 + y * 1.4) * Math.sin(x * 0.6));
    const mold = Math.max(0, Math.sin(z * 1.7 + x * 1.1 + y * 0.8)) > 0.86 ? 0.7 : 1;
    const k = t * damp * mold * (0.94 + rand() * 0.08);
    return [106 * k, 101 * k, 90 * k];
  }
  const groove = Math.abs(y - 1.15) < 0.035 || Math.abs(y - 2.35) < 0.035;
  // 墙裙深色、上墙浅色，形成清楚的横向分层
  const band = y < 1.15 ? [74, 82, 88] : [118, 121, 124];
  // 预制墙板竖缝，让大面积墙面有尺度参照
  const seamAxis = Math.abs(nx) > 0.5 ? z : x;
  const seam = Math.abs(((seamAxis % 2.4) + 2.4) % 2.4) < 0.055 ? 0.86 : 1;
  // 墙脚压暗，让墙体“落地”
  const skirt = y < 0.16 ? 0.7 : 1;
  const stain = 0.92 + 0.08 * Math.sin(z * 0.5 + y * 1.7);
  const g = groove ? 0.68 : 1;
  const k = t * g * seam * skirt * stain;
  return [band[0] * k, band[1] * k, band[2] * k];
}

// 西墙（x=-10），滤毒室门洞
planeX(-10, -9, 9, 0, 3.9, 0.095, (z, y) => {
  if (z > -2.9 && z < -0.5 && y < 2.3) return null;
  return wallColor(-10, y, z, -1, 0);
});
// 东墙（x=10），转换间门洞
planeX(10, -9, 9, 0, 3.9, 0.095, (z, y) => {
  if (z > 1.7 && z < 3.9 && y < 2.4) return null;
  return wallColor(10, y, z, 1, 0);
});
// 北墙（z=-9），通道门洞
planeZ(-9, -10, 10, 0, 3.9, 0.095, (x, y) => {
  if (x > -2.2 && x < 2.2 && y < 2.8) return null;
  return wallColor(x, y, -9, 0, -1);
});
// 南墙（z=9），坡道洞口
planeZ(9, -10, 10, 0, 3.9, 0.095, (x, y) => {
  if (x > -3 && x < 3 && y < 3.0) return null;
  return wallColor(x, y, 9, 0, 1);
});

// 门洞钢制门套
const steelFrame = (x, y, z, nx, nz) => {
  const t = shade(x, y, z, nx, 0, nz) * 1.25;
  return [118 * t, 124 * t, 128 * t];
};
// 滤毒室门套
planeX(-10, -3.05, -2.9, 0, 2.4, 0.045, (z, y) => steelFrame(-10, y, z, -1, 0));
planeX(-10, -0.5, -0.35, 0, 2.4, 0.045, (z, y) => steelFrame(-10, y, z, -1, 0));
planeX(-10, -3.05, -0.35, 2.3, 2.45, 0.045, (z, y) => steelFrame(-10, y, z, -1, 0));
// 转换间门套
planeX(10, 1.55, 1.7, 0, 2.5, 0.045, (z, y) => steelFrame(10, y, z, 1, 0));
planeX(10, 3.9, 4.05, 0, 2.5, 0.045, (z, y) => steelFrame(10, y, z, 1, 0));
planeX(10, 1.55, 4.05, 2.4, 2.55, 0.045, (z, y) => steelFrame(10, y, z, 1, 0));

// ============ 结构柱（含底部黄黑警示带、棱边暗线、柱脚阴影）============
const COL_HW = 0.325;
function column(cx, cz) {
  const faceColor = (dist, y, nx, nz) => {
    let t = shade(cx, y, cz, nx, 0, nz) * (0.985 + rand() * 0.03);
    // 柱棱暗线：加强方柱的几何边界
    if (dist < 0.03) t *= 0.72;
    // 柱脚阴影 + 柱顶收暗
    if (y < 0.16) t *= 0.7;
    else if (y > 3.6) t *= 0.86;
    if (BEFORE) {
      // 改造前：裸露混凝土柱，无警示带，柱脚剥落、污渍
      const peel = y < 0.42 ? 0.72 : 1;
      const dirt = 0.8 + 0.2 * Math.sin(y * 2.1 + cx * 1.3 + cz);
      const c = 118 * t * peel * dirt;
      return [c, c * 0.98, c * 0.92];
    }
    const stripe = y > 0.32 && y < 0.68;
    const base = stripe ? [236, 198, 68] : [166, 169, 172];
    return [base[0] * t, base[1] * t, base[2] * t];
  };
  for (const dir of [-1, 1]) {
    const x = cx + dir * COL_HW;
    planeX(x, cz - COL_HW, cz + COL_HW, 0, 3.9, 0.07, (z, y) => {
      const dist = Math.min(Math.abs(z - (cz - COL_HW)), Math.abs(z - (cz + COL_HW)));
      return faceColor(dist, y, dir, 0);
    }, 0.012, 0.042, 0.042);
    const z = cz + dir * COL_HW;
    planeZ(z, cx - COL_HW, cx + COL_HW, 0, 3.9, 0.07, (x2, y) => {
      const dist = Math.min(Math.abs(x2 - (cx - COL_HW)), Math.abs(x2 - (cx + COL_HW)));
      return faceColor(dist, y, 0, dir);
    }, 0.042, 0.042, 0.012);
  }
}
for (const cx of [-5, 0, 5]) {
  for (const cz of [-4.5, 0, 4.5]) column(cx, cz);
}

// ============ 顶梁网格（梁底压暗，形成清晰的顶棚网格）============
for (const z of [-4.5, 0, 4.5]) {
  planeY(3.58, -10, 10, z - 0.25, z + 0.25, 0.09, (x) => {
    const t = shade(x, 3.58, z, 0, -1, 0) * 0.78;
    return BEFORE ? [126 * t, 122 * t, 113 * t] : [150 * t, 153 * t, 157 * t];
  }, 0.052, 0.016, 0.052);
}
for (const x of [-5, 0, 5]) {
  planeY(3.66, x - 0.22, x + 0.22, -9, 9, 0.09, (xx) => {
    const t = shade(x, 3.66, xx, 0, -1, 0) * 0.8;
    return BEFORE ? [126 * t, 122 * t, 113 * t] : [150 * t, 153 * t, 157 * t];
  }, 0.052, 0.016, 0.052);
}

// ============ 顶灯 ============
if (BEFORE) {
  // 改造前：锈蚀支架 + 昏暗旧灯管
  for (const L of LIGHTS) {
    for (let dx = -0.55; dx <= 0.55; dx += 0.08) {
      push(L.x + dx, 3.6, L.z - 0.16, 0.05, 0.02, 0.02, 80, 68, 54);
      push(L.x + dx, 3.6, L.z + 0.16, 0.05, 0.02, 0.02, 80, 68, 54);
    }
    for (let dx = -0.45; dx <= 0.45; dx += 0.05) {
      push(L.x + dx, 3.54, L.z, 0.03, 0.012, 0.03, 198, 180, 132, 235);
    }
  }
} else {
for (const L of LIGHTS.slice(0, 12)) {
  const { x, z } = L;
  // 灯壳
  for (let dx = -0.6; dx <= 0.6; dx += 0.07) {
    push(x + dx, 3.62, z - 0.14, 0.05, 0.016, 0.022, 40, 43, 46);
    push(x + dx, 3.62, z + 0.14, 0.05, 0.016, 0.022, 40, 43, 46);
  }
  // 灯管
  for (let dx = -0.5; dx <= 0.5; dx += 0.035) {
    push(x + dx, 3.56, z, 0.032, 0.01, 0.032, 252, 246, 226);
  }
  // 光晕（少量，避免整屏发雾）
  for (let i = 0; i < 10; i++) {
    const r = rand() * 0.42;
    const a = rand() * Math.PI * 2;
    push(Math.cos(a) * r + x, 3.45 - rand() * 0.22, z + Math.sin(a) * r, 0.045, 0.045, 0.045, 246, 238, 214, 10 + rand() * 14);
  }
}
}

// ============ 顶部管线与风管 ============
function pipeX(z, y, color, radius = 0.085) {
  for (let x = -10; x <= 10; x += 0.085) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const py = y + Math.sin(a) * radius;
      const pz = z + Math.cos(a) * radius;
      const t = shade(x, py, pz, 0, Math.sin(a), Math.cos(a)) * 1.05;
      const joint = Math.abs((x + 100) % 4) < 0.1;
      const f = joint ? 1.45 : 1;
      push(x, py, pz, 0.045, 0.045, 0.045, color[0] * t * f, color[1] * t * f, color[2] * t * f);
    }
  }
}
if (BEFORE) {
  // 改造前：锈蚀老管线，无桥架
  pipeX(-7.6, 3.45, [122, 88, 60]); // 锈蚀消防管
  pipeX(-6.9, 3.5, [104, 98, 90]); // 旧电缆
  pipeX(7.4, 3.45, [100, 96, 88]); // 旧给水管
} else {
pipeX(-7.6, 3.45, [176, 68, 62]); // 消防红管
pipeX(-6.9, 3.5, [86, 92, 98]); // 桥架
pipeX(7.4, 3.45, [56, 128, 96]); // 给水绿管
}

// 矩形风管（沿 x）
for (let x = -10; x <= 10; x += 0.085) {
  for (let z = 5.9; z <= 7.5; z += 0.085) {
    const t = shade(x, 3.5, z, 0, -1, 0) * 0.95;
    push(x, 3.5, z, 0.055, 0.016, 0.055, 138 * t, 142 * t, 146 * t);
  }
  push(x, 3.25, 6.7, 0.055, 0.016, 0.075, 118 * 0.9, 122 * 0.9, 126 * 0.9);
}

// ============ 车辆（示意）============
function car(cx, cz, body, glass) {
  const halfW = 0.75;
  const halfL = 2.15;
  const roofY = 1.45;
  const faceLight = { top: 1.02, side: 0.86, end: 0.9, bottom: 0.5 };
  const bodyColor = (part, x, y, z) => {
    const t = shade(x, y, z, part === 'end' ? 1 : 0, part === 'top' ? 1 : 0, 0) * faceLight[part];
    if (part === 'side' && y > 0.95 && y < 1.38) return [glass[0] * t, glass[1] * t, glass[2] * t];
    return [body[0] * t, body[1] * t, body[2] * t];
  };
  // 车身
  box(cx, 0.78, cz, halfW * 2, 1.1, halfL * 2, 0.1, bodyColor);
  // 车顶
  box(cx, roofY, cz, halfW * 1.7, 0.12, halfL * 1.35, 0.1, (part, x, y, z) => {
    const t = shade(x, y, z, 0, 1, 0) * 1.04;
    return [body[0] * t, body[1] * t, body[2] * t];
  });
  // 车轮
  for (const wx of [cx - 0.68, cx + 0.68]) {
    for (const wz of [cz - 1.35, cz + 1.35]) {
      box(wx, 0.3, wz, 0.18, 0.55, 0.55, 0.09, () => [24, 25, 27]);
    }
  }
}
if (!BEFORE) {
car(-7.3, -5.5, [206, 208, 211], [46, 62, 76]);
car(7.3, 0.8, [42, 68, 116], [34, 46, 60]);
car(-7.3, 4.6, [146, 150, 155], [42, 54, 66]);
} else {
// 改造前：建筑垃圾堆与散落料具
function rubble(cx, cz, radius, height) {
  for (let i = 0; i < 320; i++) {
    const r = Math.sqrt(rand()) * radius;
    const a = rand() * Math.PI * 2;
    const y = rand() * height * (1 - r / radius);
    const t = 0.75 + rand() * 0.4;
    push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, 0.055, 0.045, 0.055, 112 * t, 105 * t, 96 * t);
  }
}
rubble(7.6, 6.6, 1.5, 0.75);
rubble(-8.6, 1.6, 1.1, 0.55);
rubble(1.5, 4.8, 1.25, 0.7);
for (const [x, z] of [[4.2, 5.2], [5.4, 4.6], [-3.4, 6.4], [0.8, 3.2]]) {
  box(x, 0.1, z, 2.4, 0.16, 0.28, 0.12, (part, px, py, pz) => {
    const t = 0.8 + rand() * 0.3;
    return [124 * t, 96 * t, 62 * t];
  });
}
}

// ============ 滤毒室（西侧）============
planeY(0, -15, -10, -5, 1.5, 0.11, (x, z) => {
  const t = shade(x, 0, z, 0, 1, 0);
  return [108 * t, 112 * t, 116 * t];
});
planeY(3.2, -15, -10, -5, 1.5, 0.12, (x, z) => {
  const t = shade(x, 3.2, z, 0, -1, 0) * 0.95;
  return [110 * t, 113 * t, 117 * t];
});
planeX(-15, -5, 1.5, 0, 3.2, 0.1, (z, y) => wallColor(-15, y, z, -1, 0));
planeZ(-5, -15, -10, 0, 3.2, 0.1, (x, y) => wallColor(x, y, -5, 0, -1));
planeZ(1.5, -15, -10, 0, 3.2, 0.1, (x, y) => wallColor(x, y, 1.5, 0, 1));

// 过滤吸收器（立式圆柱）
function filterCylinder(cx, cz, radius, height) {
  for (let y = 0.1; y <= height; y += 0.07) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = cx + Math.cos(a) * radius;
      const z = cz + Math.sin(a) * radius;
      const t = shade(x, y, z, Math.cos(a), 0, Math.sin(a)) * 1.12;
      const band = Math.abs(y - height * 0.55) < 0.08;
      const c = band ? [110, 118, 114] : [44, 118, 82];
      push(x, y, z, 0.042, 0.042, 0.042, c[0] * t, c[1] * t, c[2] * t);
    }
  }
}
if (BEFORE) {
  // 改造前：未安装过滤吸收器，仅有一扇旧木门与杂物
  for (let z = -2.85; z <= -0.55; z += 0.07) {
    for (let y = 0.05; y <= 2.25; y += 0.07) {
      const t = shade(-10, y, z, -1, 0, 0) * (0.95 + rand() * 0.1);
      push(-10.06, y, z, 0.03, 0.05, 0.05, 110 * t, 82 * t, 54 * t);
    }
  }
  for (let i = 0; i < 160; i++) {
    const r = Math.sqrt(rand()) * 0.9;
    const a = rand() * Math.PI * 2;
    const t = 0.75 + rand() * 0.4;
    push(-13.4 + Math.cos(a) * r, rand() * 0.5 * (1 - r / 0.9), -4.2 + Math.sin(a) * r, 0.055, 0.045, 0.055, 108 * t, 102 * t, 94 * t);
  }
} else {
filterCylinder(-12.9, -3.0, 0.55, 1.75);
filterCylinder(-12.9, -0.7, 0.55, 1.75);

// 滤毒室风管
for (let x = -14.8; x <= -10.2; x += 0.09) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const t = shade(x, 2.7, -1.8, 0, Math.sin(a), Math.cos(a)) * 1.05;
    push(x, 2.7 + Math.sin(a) * 0.16, -1.8 + Math.cos(a) * 0.16, 0.05, 0.05, 0.05, 56 * t, 132 * t, 96 * t);
  }
}
// 滤毒室标识灯
for (let i = 0; i < 18; i++) {
  push(-14.9 + rand() * 0.08, 2.35 + rand() * 0.2, -1.7 + rand() * 0.3, 0.035, 0.035, 0.035, 84, 255, 146);
}
}

// ============ 转换间（东侧）============
planeY(0, 10, 14.5, 1.2, 5.6, 0.11, (x, z) => {
  const t = shade(x, 0, z, 0, 1, 0) * 0.98;
  return [112 * t, 116 * t, 120 * t];
});
planeY(3.4, 10, 14.5, 1.2, 5.6, 0.12, (x, z) => {
  const t = shade(x, 3.4, z, 0, -1, 0) * 0.95;
  return [108 * t, 111 * t, 115 * t];
});
planeX(14.5, 1.2, 5.6, 0, 3.4, 0.1, (z, y) => wallColor(14.5, y, z, 1, 0));
planeZ(1.2, 10, 14.5, 0, 3.4, 0.1, (x, y) => wallColor(x, y, 1.2, 0, -1));
planeZ(5.6, 10, 14.5, 0, 3.4, 0.1, (x, y) => wallColor(x, y, 5.6, 0, 1));

if (!BEFORE) {
// 封堵板堆场
for (let i = 0; i < 3; i++) {
  box(12.4, 0.28 + i * 0.34, 4.5, 2.2, 0.12, 1.1, 0.11, (part, x, y, z) => {
    const t = shade(x, y, z, 0, part === 'top' ? 1 : 0, 0) * (part === 'top' ? 1.1 : 0.86);
    return [136 * t, 140 * t, 145 * t];
  });
}
// 转换间警示柱
for (let y = 0; y <= 1.1; y += 0.07) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    push(10.7 + Math.cos(a) * 0.08, y, 2.8 + Math.sin(a) * 0.08, 0.03, 0.03, 0.03, 226, 180, 58);
  }
}
} else {
// 改造前：转换间空置，散放旧模板与积水
for (let i = 0; i < 2; i++) {
  box(12.2, 0.1 + i * 0.16, 3.4, 1.9, 0.12, 0.9, 0.12, (part, x, y, z) => {
    const t = 0.78 + rand() * 0.3;
    return [118 * t, 92 * t, 60 * t];
  });
}
for (let i = 0; i < 180; i++) {
  const r = Math.sqrt(rand()) * 1.2;
  const a = rand() * Math.PI * 2;
  const t = 0.75 + rand() * 0.4;
  push(13.2 + Math.cos(a) * r, rand() * 0.45 * (1 - r / 1.2), 4.9 + Math.sin(a) * r, 0.055, 0.045, 0.055, 110 * t, 104 * t, 96 * t);
}
}

// ============ 北侧通道 ============
planeY(0, -2.2, 2.2, -15.5, -9, 0.1, (x, z) => {
  const t = shade(x, 0, z, 0, 1, 0) * 0.94;
  return [104 * t, 108 * t, 112 * t];
});
planeY(2.8, -2.2, 2.2, -15.5, -9, 0.11, (x, z) => {
  const t = shade(x, 2.8, z, 0, -1, 0) * 0.9;
  return [106 * t, 109 * t, 113 * t];
});
planeX(-2.2, -15.5, -9, 0, 2.8, 0.1, (z, y) => wallColor(-2.2, y, z, -1, 0));
planeX(2.2, -15.5, -9, 0, 2.8, 0.1, (z, y) => wallColor(2.2, y, z, 1, 0));
planeZ(-15.5, -2.2, 2.2, 0, 2.8, 0.09, (x, y) => {
  const t = shade(x, y, -15.5, 0, 0, -1) * 1.05;
  return [96 * t, 102 * t, 108 * t];
});
// 通道顶灯
for (let i = 0; i < (BEFORE ? 12 : 40); i++) {
  push((rand() - 0.5) * 0.9, 2.72, -13.5 + (rand() - 0.5) * 0.3, 0.07, 0.012, 0.07,
    ...(BEFORE ? [176, 162, 120] : [255, 246, 222]));
}

// ============ 南侧坡道 ============
for (let z = 9; z <= 15; z += 0.11) {
  const y = (z - 9) * 0.6;
  planeY(y, -3, 3, z, z, 0.11, (x) => {
    const t = shade(x, y, z, 0, 1, 0);
    return [96 * t, 100 * t, 104 * t];
  }, 0.058, 0.014, 0.058);
  for (const x of [-3, 3]) {
    planeX(x, z, z, y, 3.9, 0.11, (zz, yy) => wallColor(x, yy, zz, x < 0 ? -1 : 1, 0));
  }
}
// 坡道中线（改造后施划）
if (!BEFORE) {
for (let z = 9; z <= 15; z += 0.065) {
  const y = (z - 9) * 0.6 + 0.02;
  push(0, y, z, 0.042, 0.01, 0.042, 206, 176, 72);
}
}
// 坡道口自然光
for (let i = 0; i < (BEFORE ? 120 : 220); i++) {
  push((rand() - 0.5) * 5.6, 2.2 + rand() * 2.2, 14.7 + rand() * 0.25, 0.1, 0.1, 0.05, 245, 248, 255, (BEFORE ? 32 : 60) + rand() * 70);
}

// ============ 输出 .splat ============
const buf = Buffer.alloc(splats.length * 32);
splats.forEach((s, i) => {
  const o = i * 32;
  buf.writeFloatLE(s[0], o);
  buf.writeFloatLE(s[1], o + 4);
  buf.writeFloatLE(s[2], o + 8);
  buf.writeFloatLE(s[3], o + 12);
  buf.writeFloatLE(s[4], o + 16);
  buf.writeFloatLE(s[5], o + 20);
  buf[o + 24] = s[6];
  buf[o + 25] = s[7];
  buf[o + 26] = s[8];
  buf[o + 27] = s[9];
  buf[o + 28] = 255;
  buf[o + 29] = 128;
  buf[o + 30] = 128;
  buf[o + 31] = 128;
});

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, buf);
console.log(`generated ${splats.length} splats (${BEFORE ? 'before' : 'after'}) -> ${OUT} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
