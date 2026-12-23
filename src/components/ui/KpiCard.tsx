import { AlertTriangle, ClipboardList, CheckCircle2, Activity } from 'lucide-react';
import type { Kpi } from '@/data/mock/dashboard';
import { useCountUp } from '@/hooks/useCountUp';

const ICONS = {
  'alert-triangle': AlertTriangle,
  'clipboard-list': ClipboardList,
  'check-circle-2': CheckCircle2,
  activity: Activity,
} as const;

/** KPI 卡片（含数字滚动动画） */
export default function KpiCard({ kpi, onClick }: { kpi: Kpi; onClick?: () => void }) {
  const val = useCountUp(kpi.value, 900);
  const Icon = ICONS[kpi.icon];

  return (
    <div
      className={`kpi-card${onClick ? ' kpi-card--clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div>
        <div className="kpi-label">{kpi.label}</div>
        <div className="kpi-value" style={{ color: kpi.color }}>
          {Math.round(val)}
          {kpi.unit ?? ''}
        </div>
      </div>
      <Icon className="w-8 h-8" style={{ color: kpi.color }} />
    </div>
  );
}
