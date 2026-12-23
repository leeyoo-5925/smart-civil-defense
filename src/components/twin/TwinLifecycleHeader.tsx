import { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Activity,
  X,
  ArrowRight,
  Clock,
  MapPin,
  Building2,
} from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

/**
 * 工程级生命周期状态机头栏（对应规格 P-04 头部：
 * 工程标识 + 健康指数仪表 + 生命周期时间线 + 状态机操作，带二次确认闭环）
 */

export type LifeStage = '在建' | '竣工备案' | '在用' | '停用' | '拆除报废';

interface LifeCycleNode {
  stage: LifeStage;
  time?: string;
  hint: string;
}

/** 生命周期步进（线性状态机） */
const LIFE_CYCLE: LifeCycleNode[] = [
  { stage: '在建', time: '2023-11-02', hint: '主体完工' },
  { stage: '竣工备案', time: '2025-03-18', hint: '验收备案' },
  { stage: '在用', time: '2025-06-01', hint: '日常使用' },
  { stage: '停用', hint: '待启用' },
  { stage: '拆除报废', hint: '终态' },
];

/** 当前工程档案 */
const TWIN_PROFILE = {
  name: '锦沙人防掩蔽工程',
  type: '附建式 · 人员掩蔽',
  code: 'RF-510104-015',
  health: 92,
  address: '锦江区沙河街道 · 秀水街 88 号',
  useUnit: '天府置业集团',
};

/** 各阶段允许的状态机操作 */
type StageAction = { label: string; next: LifeStage; color: string };
const STAGE_ACTIONS: Record<LifeStage, StageAction[]> = {
  在建: [{ label: '标记竣工备案', next: '竣工备案', color: '#00d4ff' }],
  竣工备案: [{ label: '转入在用', next: '在用', color: '#10b981' }],
  在用: [
    { label: '转入停用', next: '停用', color: '#f59e0b' },
    { label: '启动拆除', next: '拆除报废', color: '#ef4444' },
  ],
  停用: [{ label: '恢复在用', next: '在用', color: '#10b981' }],
  拆除报废: [],
};

/** 环形健康指数仪表 */
function HealthGauge({ value }: { value: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const ratio = value / 100;
  const dash = c * ratio;
  const color = value >= 85 ? '#10b981' : value >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative" style={{ width: 64, height: 64, flexShrink: 0 }}>
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
        <circle
          cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeLinecap="round" strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 32 32)"
          style={{ filter: `drop-shadow(0 0 4px ${color})`, transition: 'stroke-dasharray 0.6s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-bold text-base" style={{ color, lineHeight: 1 }}>{value}</span>
        <span style={{ fontSize: 8, color: 'var(--zhfr-muted-foreground)' }}>健康指数</span>
      </div>
    </div>
  );
}

export default function TwinLifecycleHeader() {
  const push = useToastStore((s) => s.push);
  // 当前到达的周期下标（默认定位到「在用」）
  const [activeIdx, setActiveIdx] = useState<number>(
    () => LIFE_CYCLE.findIndex((s) => s.stage === '在用')
  );
  const [pending, setPending] = useState<StageAction | null>(null);

  const current = LIFE_CYCLE[activeIdx];
  const actions = STAGE_ACTIONS[current.stage] ?? [];

  const confirm = () => {
    if (!pending) return;
    const nextIdx = LIFE_CYCLE.findIndex((s) => s.stage === pending.next);
    setActiveIdx(nextIdx);
    push(`已执行状态迁移：${current.stage} → ${pending.next}（李工 · 已备案）`, 'success');
    setPending(null);
  };

  return (
    <div
      className="twin-lifecycle"
      style={{
        flexShrink: 0, display: 'flex', alignItems: 'center', gap: 20,
        padding: '10px 16px', borderBottom: '1px solid var(--zhfr-border)',
        background: 'linear-gradient(180deg, rgba(0,212,255,0.05), transparent)',
      }}
    >
      {/* ① 工程标识 */}
      <div className="flex items-center gap-3" style={{ minWidth: 210 }}>
        <div
          className="flex items-center justify-center rounded-xl"
          style={{ width: 42, height: 42, background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--zhfr-primary)' }}
        >
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold" style={{ color: 'var(--zhfr-foreground)', whiteSpace: 'nowrap' }}>{TWIN_PROFILE.name}</span>
            <span
              className="px-1.5 py-0.5 rounded text-[10.5px]"
              style={{ background: 'rgba(0,212,255,0.1)', color: 'var(--zhfr-primary)', border: '1px solid rgba(0,212,255,0.3)', whiteSpace: 'nowrap' }}
            >
              {TWIN_PROFILE.type}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--zhfr-muted-foreground)', marginTop: 3 }}>
            <span className="font-mono">{TWIN_PROFILE.code}</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{TWIN_PROFILE.address}</span>
          </div>
        </div>
      </div>

      {/* ② 健康指数仪表 */}
      <div className="flex items-center gap-2" style={{ borderLeft: '1px solid var(--zhfr-border)', paddingLeft: 18 }}>
        <HealthGauge value={TWIN_PROFILE.health} />
      </div>

      {/* ③ 生命周期时间线（步进条） */}
      <div className="flex-1" style={{ minWidth: 360 }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: 'var(--zhfr-muted-foreground)' }}>
            <Activity className="w-3.5 h-3.5" style={{ color: 'var(--zhfr-primary)' }} />
            生命周期状态机
          </span>
          <span className="text-[11px] flex items-center gap-1" style={{ color: 'var(--zhfr-primary)' }}>
            <Clock className="w-3 h-3" /> 当前：{current.stage} · {current.time ?? '—'}
          </span>
        </div>
        <div className="relative flex items-center">
          {/* 连线 */}
          <div
            className="absolute top-2.5 left-0 right-0 h-[3px] rounded"
            style={{ background: 'var(--zhfr-border)' }}
          />
          <div
            className="absolute top-2.5 left-0 h-[3px] rounded transition-all duration-500"
            style={{ width: `${(activeIdx / (LIFE_CYCLE.length - 1)) * 100}%`, background: 'linear-gradient(90deg,#00d4ff,#10b981)' }}
          />
          {LIFE_CYCLE.map((n, i) => {
            const reached = i <= activeIdx;
            const isActive = i === activeIdx;
            return (
              <div key={n.stage} className="flex-1 flex flex-col items-center" style={{ position: 'relative', zIndex: 1 }}>
                <div
                  className="flex items-center justify-center rounded-full transition-all"
                  style={{
                    width: 20, height: 20,
                    background: isActive ? 'rgba(0,212,255,0.2)' : reached ? 'var(--zhfr-primary)' : 'var(--zhfr-input)',
                    border: `2px solid ${isActive ? 'var(--zhfr-primary)' : reached ? 'var(--zhfr-primary)' : 'var(--zhfr-border)'}`,
                    color: reached || isActive ? '#04141c' : 'var(--zhfr-muted-foreground)',
                    boxShadow: isActive ? '0 0 0 4px rgba(0,212,255,0.18)' : undefined,
                  }}
                >
                  {reached ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span style={{ fontSize: 10 }}>{i + 1}</span>}
                </div>
                <span className="mt-1 text-[11px] font-medium" style={{ color: isActive ? 'var(--zhfr-primary)' : reached ? 'var(--zhfr-foreground)' : 'var(--zhfr-muted-foreground)', whiteSpace: 'nowrap' }}>
                  {n.stage}
                </span>
                <span className="text-[9.5px]" style={{ color: 'var(--zhfr-muted-foreground)' }}>
                  {n.time ?? (i === 0 ? '初始' : '未到达')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ④ 状态机操作区 */}
      <div style={{ borderLeft: '1px solid var(--zhfr-border)', paddingLeft: 18, minWidth: 214, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="text-[10.5px]" style={{ color: 'var(--zhfr-muted-foreground)' }}>状态操作 · 责任单位：{TWIN_PROFILE.useUnit}</span>
        <div className="flex items-center gap-2">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => setPending(a)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium transition-all hover:brightness-110"
              style={{ background: `${a.color}`, border: `1px solid ${a.color}`, color: '#04141c' }}
            >
              <ArrowRight className="w-3.5 h-3.5" /> {a.label}
            </button>
          ))}
          {(current.stage === '拆除报废') && (
            <span className="text-xs px-2 py-1 rounded border" style={{ borderColor: 'var(--zhfr-border)', color: 'var(--zhfr-muted-foreground)' }}>
              已归档 · 终态
            </span>
          )}
        </div>
      </div>

      {/* 二次确认浮层 */}
      {pending && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center" style={{ background: 'rgba(2,8,13,0.6)', backdropFilter: 'blur(2px)' }}>
          <div className="rounded-xl border p-5 w-[340px]" style={{ background: 'var(--zhfr-card)', borderColor: 'var(--zhfr-border)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', animation: 'page-enter 0.25s cubic-bezier(0.16,1,0.3,1)' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--zhfr-foreground)' }}>
                <Building2 className="w-4 h-4" style={{ color: 'var(--zhfr-primary)' }} />
                状态迁移确认
              </span>
              <button onClick={() => setPending(null)} style={{ color: 'var(--zhfr-muted-foreground)' }} className="hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 text-sm mb-3">
              <span className="px-2 py-1 rounded" style={{ background: 'var(--zhfr-input)', border: '1px solid var(--zhfr-border)', color: 'var(--zhfr-foreground)' }}>{current.stage}</span>
              <ArrowRight className="w-4 h-4" style={{ color: 'var(--zhfr-muted-foreground)' }} />
              <span className="px-2 py-1 rounded" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.3)', color: 'var(--zhfr-primary)' }}>{pending.next}</span>
            </div>
            <p className="text-xs mb-4" style={{ color: 'var(--zhfr-muted-foreground)', lineHeight: 1.6 }}>
              该操作将记录状态迁移日志（操作人：李工 · {new Date().toLocaleDateString('zh-CN')}），并在履历时间轴中追加节点。关联的监测基线与巡检计划将随之调整。
            </p>
            <div className="flex gap-2 justify-end">
              <button
                className="h-9 px-4 rounded-md text-xs border transition-colors hover:bg-muted"
                style={{ borderColor: 'var(--zhfr-border)', color: 'var(--zhfr-muted-foreground)' }}
                onClick={() => setPending(null)}
              >
                取消
              </button>
              <button
                className="h-9 px-4 rounded-md text-xs font-semibold transition-all hover:brightness-110"
                style={{ background: pending.color, color: '#04141c' }}
                onClick={confirm}
              >
                确认迁移
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}