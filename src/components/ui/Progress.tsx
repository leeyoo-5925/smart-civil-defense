/** 进度条 */
export function ProgressBar({ value, color }: { value: number; color?: string }) {
  return (
    <div className="progress-track">
      <div className="progress-fill" style={{ width: `${value}%`, background: color ?? undefined }} />
    </div>
  );
}

/** 半圆环形进度（设计稿同款） */
export function Ring({ value, label }: { value: number; label: string }) {
  const r = 100;
  const arcLength = Math.PI * r; // 半圆弧长 ≈ 314
  const filled = (value / 100) * arcLength;

  return (
    <svg viewBox="0 0 280 140" className="w-full h-full">
      <path
        d="M 40 120 A 100 100 0 1 1 240 120"
        fill="none"
        stroke="var(--zhfr-muted)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M 40 120 A 100 100 0 1 1 240 120"
        fill="none"
        stroke="var(--zhfr-primary)"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray={`${filled} ${arcLength}`}
      />
      <text
        x="140"
        y="95"
        textAnchor="middle"
        fontSize="32"
        fontWeight="700"
        fill="var(--zhfr-primary)"
        fontFamily="var(--zhfr-font-mono)"
      >
        {value}%
      </text>
      <text x="140" y="120" textAnchor="middle" fontSize="12" fill="var(--zhfr-muted-foreground)">
        {label}
      </text>
    </svg>
  );
}
