// 公众便民服务 · 疏散仿真算法
// 按人防工程最新状态与可用余量，为所有居住点 / 商业点自动匹配人防设施并生成步行转移路线
import {
  SHELTERS,
  ORIGIN_POINTS,
  type Shelter,
  type OriginPoint,
} from '@/data/mock/public-service';
import { EVAC_ROUTES } from '@/data/evacRoutes';

export interface SimAssignment {
  origin: OriginPoint;
  shelter: Shelter;
  route: [number, number][];
  distanceKm: number;
  etaMin: number;
  overload: boolean;
}

export interface SimShelterLoad {
  shelter: Shelter;
  capacity: number;    // 额定容量
  available: number;   // 按最新状态估算的可用余量
  assignedPop: number; // 仿真分配人口
  assignedCount: number;
  load: number;        // 负载率（相对可用余量）
  overflow: boolean;
}

export interface SimResult {
  assignments: SimAssignment[];
  loads: SimShelterLoad[];
  loadById: Record<string, SimShelterLoad>;
  totals: {
    originCount: number;
    residentialCount: number;
    commercialCount: number;
    population: number;
    shelterCount: number;
    totalCapacity: number;
    totalAvailable: number;
    avgDistanceKm: number;
    avgEtaMin: number;
    utilization: number;
    overflowShelters: number;
  };
}

/** 拥挤状态下按剩余约 35% 余量估算，维护中不可用 */
const BUSY_AVAILABLE_RATIO = 0.35;
const WALK_SPEED_M_PER_MIN = 80; // 约 4.8km/h（应急疏散步行速度）

function parseCapacity(s: Shelter): number {
  return parseInt(s.capacity.replace(/[^0-9]/g, ''), 10) || 0;
}

export function availableCapacity(s: Shelter): number {
  const cap = parseCapacity(s);
  if (s.status === 'maintain') return 0;
  if (s.status === 'busy') return Math.floor(cap * BUSY_AVAILABLE_RATIO);
  return cap;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** 将烘焙的扁平坐标数组 [lat,lng,...] 解码为折线点集 */
function decodeRoute(flat: number[]): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
  return pts;
}

/** 读取指定起止点（键为 `起点ID|工程ID`）的真实道路沿线路径；缺失时回退直线 */
export function getBakedRoute(key: string, from: [number, number], to: [number, number]): [number, number][] {
  const flat = EVAC_ROUTES[key];
  if (!flat || flat.length < 4) return [from, to];
  const route = decodeRoute(flat);
  route[0] = from;
  route[route.length - 1] = to;
  return route;
}

/** 折线沿路距离（km） */
function polylineKm(route: [number, number][]): number {
  let km = 0;
  for (let i = 0; i < route.length - 1; i++) km += haversineKm(route[i], route[i + 1]);
  return km;
}

/**
 * 取得真实道路沿线转移路径：
 * 优先使用基于 OpenStreetMap 步行路网烘焙的最短路径；缺失时回退为直线示意。
 */
function resolveRoute(originId: string, shelterId: string, from: [number, number], to: [number, number]) {
  const flat = EVAC_ROUTES[`${originId}|${shelterId}`];
  if (flat && flat.length >= 4) {
    const route = decodeRoute(flat);
    // 起止点严格对齐点位坐标（避免烘焙时的吸附微差）
    route[0] = from;
    route[route.length - 1] = to;
    return { route, distanceKm: polylineKm(route) };
  }
  return { route: [from, to] as [number, number][], distanceKm: haversineKm(from, to) };
}

export function computeEvacSimulation(): SimResult {
  const runtimes = SHELTERS.map((s) => ({
    shelter: s,
    capacity: parseCapacity(s),
    available: availableCapacity(s),
  }));
  const remaining = new Map<string, number>(runtimes.map((r) => [r.shelter.id, r.available]));
  const loads: SimShelterLoad[] = runtimes.map((r) => ({
    shelter: r.shelter,
    capacity: r.capacity,
    available: r.available,
    assignedPop: 0,
    assignedCount: 0,
    load: 0,
    overflow: false,
  }));
  const loadById: Record<string, SimShelterLoad> = {};
  for (const l of loads) loadById[l.shelter.id] = l;

  // 人口多的点位优先分配，避免大点位最后无处可去
  const ordered = [...ORIGIN_POINTS].sort(
    (a, b) => b.population - a.population || a.id.localeCompare(b.id),
  );

  const assignmentByOrigin = new Map<string, SimAssignment>();
  for (const origin of ordered) {
    const from: [number, number] = [origin.lat, origin.lng];
    let pick: (typeof runtimes)[number] | null = null;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const rt of runtimes) {
      if (rt.shelter.status === 'maintain') continue;
      const rem = remaining.get(rt.shelter.id) ?? 0;
      const d = haversineKm(from, [rt.shelter.lat, rt.shelter.lng]);
      let score = d;
      if (rem < origin.population) score += 3; // 优先能够完整承接的工程
      if (rem <= 0) score += 50;
      score += (1 - rem / Math.max(rt.available, 1)) * 0.35; // 负载均衡
      if (rt.shelter.status === 'busy') score += 0.35;
      if (score < bestScore) {
        bestScore = score;
        pick = rt;
      }
    }
    if (!pick) continue;

    const { route, distanceKm } = resolveRoute(
      origin.id,
      pick.shelter.id,
      from,
      [pick.shelter.lat, pick.shelter.lng],
    );
    const etaMin = Math.max(1, Math.round((distanceKm * 1000) / WALK_SPEED_M_PER_MIN + 0.4));
    const load = loadById[pick.shelter.id];
    load.assignedPop += origin.population;
    load.assignedCount += 1;
    remaining.set(pick.shelter.id, (remaining.get(pick.shelter.id) ?? 0) - origin.population);
    assignmentByOrigin.set(origin.id, {
      origin,
      shelter: pick.shelter,
      route,
      distanceKm,
      etaMin,
      overload: false,
    });
  }

  for (const l of loads) {
    l.overflow = l.assignedPop > l.available;
    l.load = l.available > 0 ? l.assignedPop / l.available : l.assignedPop > 0 ? 2 : 0;
  }
  const assignments = ORIGIN_POINTS.map((o) => assignmentByOrigin.get(o.id)).filter(
    (a): a is SimAssignment => !!a,
  );
  for (const a of assignments) a.overload = loadById[a.shelter.id].overflow;

  const population = assignments.reduce((s, a) => s + a.origin.population, 0);
  const totalCapacity = runtimes.reduce((s, r) => s + r.capacity, 0);
  const totalAvailable = runtimes.reduce((s, r) => s + r.available, 0);
  const weightedDist = assignments.reduce((s, a) => s + a.distanceKm * a.origin.population, 0);
  const weightedEta = assignments.reduce((s, a) => s + a.etaMin * a.origin.population, 0);
  const usedShelterIds = new Set(assignments.map((a) => a.shelter.id));

  return {
    assignments,
    loads,
    loadById,
    totals: {
      originCount: ORIGIN_POINTS.length,
      residentialCount: ORIGIN_POINTS.filter((o) => o.type === 'residential').length,
      commercialCount: ORIGIN_POINTS.filter((o) => o.type === 'commercial').length,
      population,
      shelterCount: usedShelterIds.size,
      totalCapacity,
      totalAvailable,
      avgDistanceKm: population ? weightedDist / population : 0,
      avgEtaMin: population ? weightedEta / population : 0,
      utilization: totalAvailable ? population / totalAvailable : 0,
      overflowShelters: loads.filter((l) => l.overflow).length,
    },
  };
}

export const EVAC_SIM: SimResult = computeEvacSimulation();
