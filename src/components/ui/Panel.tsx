import type { CSSProperties, ReactNode } from 'react';

interface PanelProps {
  title?: ReactNode;
  style?: CSSProperties;
  className?: string;
  bodyClassName?: string;
  onClick?: () => void;
  children?: ReactNode;
}

/** 通用面板容器（zhfr-panel 样式） */
export default function Panel({ title, style, className, bodyClassName, onClick, children }: PanelProps) {
  return (
    <div
      className={`panel ${className ?? ''}${onClick ? ' cursor-pointer hover:border-primary transition-colors' : ''}`}
      style={style}
      onClick={onClick}
    >
      {title && <div className="panel-title">{title}</div>}
      <div className={`panel-body ${bodyClassName ?? ''}`}>{children}</div>
    </div>
  );
}
