// 生成演示用的 3DGS .splat 场景（地下人防主通道）
// 运行：node scripts/gen-splat.mjs
// 输出：public/models/corridor.splat
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../public/models/corridor.splat');

let seed = 20261119;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
const splats = [];

/** 写入一个高斯点 */
function push(x, y, z, sx, sy, sz, r, g, b, a = 255) {
  splats.push([x, y, z, sx, sy, sz, clamp255(r), clamp255(g), clamp255(b), clamp255(a)]);
}

// 顶灯位置（沿通道纵深）
const LIGHTS = [6, -2, -10, -18, -26, -32];

/** 简易光照烘焙 */
function shade(x, y, z) {
  let l = 0.27;
  for (const lz of LIGHTS) {
    const dx = x;
    const dy = y - 3.0;
    const dz = z - lz;
    l += 1.55 / (1 + (dx * dx + dy * dy + dz * dz) * 0.24);
  }
  return Math.min(1.45, l);
}

// ============ 地面 ============
for (let z = 8; z > -34; z -= 0.09) {
  for (let x = -2.6; x <= 2.6; x += 0.09) {
    const jx = x + (rand() - 0.5) * 0.06;
    const jz = z + (rand() - 0.5) * 0.06;
    const s = shade(jx, 0, jz);
    const stain = 0.84 + 0.16 * Math.sin(jz * 0.42 + jx * 1.3);
    const n = 0.94 + rand() * 0.12;
    const t = s * stain * n;
    push(jx, (rand() - 0.5) * 0.02, jz, 0.068, 0.018, 0.068, 112 * t, 115 * t, 119 * t);
  }
}

// ============ 顶棚 ============
for (let z = 8; z > -34; z -= 0.1) {
  for (let x = -2.6; x <= 2.6; x += 0.1) {
    const jx = x + (rand() - 0.5) * 0.07;
    const jz = z + (rand() - 0.5) * 0.07;
    const t = shade(jx, 3.2, jz) * (0.92 + rand() * 0.1);
    push(jx, 3.2 - rand() * 0.03, jz, 0.075, 0.018, 0.075, 70 * t, 73 * t, 77 * t);
  }
}

// ============ 两侧墙面 ============
for (const side of [-1, 1]) {
  const x = side * 2.6;
  for (let z = 8; z > -34; z -= 0.09) {
    for (let y = 0; y <= 3.2; y += 0.09) {
      const jz = z + (rand() - 0.5) * 0.06;
      const jy = y + (rand() - 0.5) * 0.06;
      const t = shade(x, jy, jz) * (0.93 + rand() * 0.1);
      let cr;
      let cg;
      let cb;
      if (jy < 1.1) {
        // 下部墙裙
        cr = 92;
        cg = 104;
        cb = 104;
      } else {
        cr = 130;
        cg = 132;
        cb = 134;
      }
      // 横向分缝
      const groove = Math.abs(jy - 1.1) < 0.035 || Math.abs(jy - 2.1) < 0.035 || Math.abs(jy - 3.1) < 0.035;
      const g = groove ? 0.62 : 1;
      // 局部污渍
      const stain = 0.86 + 0.14 * Math.sin(jz * 0.35 + jy * 2.1);
      push(x + (rand() - 0.5) * 0.03, jy, jz, 0.018, 0.07, 0.07, cr * t * g * stain, cg * t * g * stain, cb * t * g * stain);
    }
  }
}

// ============ 地面导向线 ============
for (let z = 8; z > -32; z -= 0.07) {
  for (const x of [-0.06, 0, 0.06]) {
    const t = shade(x, 0, z) * (0.86 + rand() * 0.18);
    push(x + (rand() - 0.5) * 0.02, 0.025, z, 0.05, 0.014, 0.05, 196 * t, 166 * t, 70 * t);
  }
}

// ============ 顶部管道 ============
function pipe(cx, cy, color, zStart = 8, zEnd = -34) {
  for (let z = zStart; z > zEnd; z -= 0.1) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const x = cx + Math.cos(a) * 0.085;
      const y = cy + Math.sin(a) * 0.085;
      const isJoint = Math.abs(((z + 100) % 4)) < 0.12;
      const t = shade(x, y, z) * (isJoint ? 1.6 : 1);
      push(x, y, z, 0.05, 0.05, 0.05, color[0] * t, color[1] * t, color[2] * t);
    }
  }
}
pipe(-1.8, 2.82, [48, 118, 86]);
pipe(1.8, 2.82, [86, 92, 98]);

// ============ 顶部横梁 ============
for (const z of [2, -6, -14, -22, -30]) {
  for (let x = -2.6; x <= 2.6; x += 0.09) {
    for (let y = 3.0; y <= 3.2; y += 0.07) {
      const t = shade(x, y, z) * 0.9;
      push(x, y, z + 0.14, 0.06, 0.05, 0.018, 96 * t, 98 * t, 100 * t);
    }
  }
}

// ============ 灯具 ============
for (const z of LIGHTS) {
  // 灯壳
  for (let x = -0.55; x <= 0.55; x += 0.08) {
    for (const dz of [-0.13, 0.13]) {
      const t = shade(x, 3.1, z);
      push(x, 3.12, z + dz, 0.05, 0.02, 0.03, 52 * t, 55 * t, 58 * t);
    }
  }
  // 灯管
  for (let x = -0.45; x <= 0.45; x += 0.045) {
    for (let dz = -0.05; dz <= 0.05; dz += 0.05) {
      push(x, 3.03, z + dz, 0.045, 0.012, 0.045, 255, 248, 228, 255);
    }
  }
  // 光晕
  for (let i = 0; i < 70; i++) {
    const r = rand() * 0.75;
    const a = rand() * Math.PI * 2;
    push(
      Math.cos(a) * r,
      3.0 - rand() * 0.45,
      z + Math.sin(a) * r,
      0.16,
      0.16,
      0.16,
      255,
      238,
      205,
      55 + rand() * 60,
    );
  }
}

// ============ 尽端防护密闭门 ============
const DOOR_Z = -33.55;
function rectXZ(z, x0, x1, y0, y1, step, colorFn, sx = 0.05, sy = 0.05, sz = 0.016) {
  for (let x = x0; x <= x1; x += step) {
    for (let y = y0; y <= y1; y += step) {
      const jx = x + (rand() - 0.5) * step * 0.5;
      const jy = y + (rand() - 0.5) * step * 0.5;
      const c = colorFn(jx, jy);
      push(jx, jy, z + (rand() - 0.5) * 0.02, sx, sy, sz, c[0], c[1], c[2]);
    }
  }
}

// 门框
const frameColor = (x, y) => {
  const t = shade(x, y, DOOR_Z) * 1.15;
  return [108 * t, 112 * t, 110 * t];
};
rectXZ(DOOR_Z + 0.1, -1.7, -1.32, 0, 2.72, 0.06, frameColor);
rectXZ(DOOR_Z + 0.1, 1.32, 1.7, 0, 2.72, 0.06, frameColor);
rectXZ(DOOR_Z + 0.1, -1.7, 1.7, 2.46, 2.72, 0.06, frameColor);

// 双扇门体
const doorColor = (x, y) => {
  const t = shade(x, y, DOOR_Z) * 1.05;
  const seam = Math.abs(x) < 0.05 ? 0.45 : 1;
  const border = Math.abs(x) > 1.2 || y > 2.36 || y < 0.08 ? 0.72 : 1;
  const rib = Math.abs(y - 0.82) < 0.03 || Math.abs(y - 1.62) < 0.03 ? 0.78 : 1;
  const f = seam * border * rib;
  return [86 * t * f, 96 * t * f, 102 * t * f];
};
rectXZ(DOOR_Z, -1.3, -0.04, 0.05, 2.42, 0.055, doorColor, 0.045, 0.045, 0.014);
rectXZ(DOOR_Z, 0.04, 1.3, 0.05, 2.42, 0.055, doorColor, 0.045, 0.045, 0.014);

// 手轮
for (let i = 0; i < 160; i++) {
  const a = rand() * Math.PI * 2;
  const r = 0.2 + rand() * 0.035;
  const t = shade(0.55, 1.25, DOOR_Z) * 1.4;
  push(0.55 + Math.cos(a) * r, 1.25 + Math.sin(a) * r, DOOR_Z - 0.04, 0.04, 0.04, 0.03, 150 * t, 156 * t, 158 * t);
}

// ============ 墙面设备 ============
// 应急照明箱（左墙）
for (let y = 1.35; y <= 1.9; y += 0.05) {
  for (let z = -7.25; z <= -6.75; z += 0.05) {
    const t = shade(-2.5, y, z) * 1.1;
    const edge = y < 1.38 || y > 1.87 || z < -7.22 || z > -6.78;
    const f = edge ? 0.55 : 1;
    push(-2.48, y, z, 0.016, 0.045, 0.045, 158 * t * f, 138 * t * f, 82 * t * f);
  }
}
for (let i = 0; i < 12; i++) {
  push(-2.46, 1.62 + (rand() - 0.5) * 0.05, -7 + (rand() - 0.5) * 0.05, 0.025, 0.025, 0.025, 70, 255, 140);
}

// 警报器（右墙）
for (let y = 1.55; y <= 1.95; y += 0.05) {
  for (let z = -12.2; z <= -11.8; z += 0.05) {
    const t = shade(2.5, y, z) * 1.15;
    push(2.48, y, z, 0.016, 0.045, 0.045, 172 * t, 72 * t, 62 * t);
  }
}

// 门楣标识牌（右墙）
for (let y = 2.05; y <= 2.4; y += 0.05) {
  for (let z = -29.3; z <= -28.7; z += 0.05) {
    const t = shade(2.5, y, z) * 1.2;
    push(2.48, y, z, 0.016, 0.045, 0.045, 174 * t, 66 * t, 58 * t);
  }
}

// 入口摄像机（左墙上方）
for (let i = 0; i < 90; i++) {
  const y = 2.62 + (rand() - 0.5) * 0.16;
  const z = 3.9 + (rand() - 0.5) * 0.24;
  const t = shade(-2.5, y, z);
  push(-2.44, y, z, 0.03, 0.03, 0.03, 96 * t, 100 * t, 104 * t);
}
push(-2.4, 2.62, 3.9, 0.035, 0.035, 0.035, 70, 210, 255);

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
  // 单位四元数（w, x, y, z → 0..255 编码）
  buf[o + 28] = 255;
  buf[o + 29] = 128;
  buf[o + 30] = 128;
  buf[o + 31] = 128;
});

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, buf);
console.log(`generated ${splats.length} splats -> ${OUT} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
