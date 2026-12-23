import { CheckCircle2, Info, AlertTriangle, XCircle } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

const ICONS = { info: Info, success: CheckCircle2, warn: AlertTriangle, error: XCircle } as const;
const COLORS = { info: '#00d4ff', success: '#10b981', warn: '#f59e0b', error: '#ef4444' } as const;

/** 全局 Toast 通知 */
export default function Toast() {
  const toasts = useToastStore((s) => s.toasts);
  const remove = useToastStore((s) => s.remove);

  return (
    <div
      style={{
        position: 'fixed',
        top: 76,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.type];
        return (
          <div
            key={t.id}
            onClick={() => remove(t.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 8,
              background: 'var(--zhfr-popover)',
              border: '1px solid var(--zhfr-border)',
              color: 'var(--zhfr-foreground)',
              fontSize: 13,
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              cursor: 'pointer',
              animation: 'toast-in 0.25s ease',
            }}
          >
            <Icon className="w-4 h-4" style={{ color: COLORS[t.type] }} />
            <span>{t.text}</span>
          </div>
        );
      })}
    </div>
  );
}
