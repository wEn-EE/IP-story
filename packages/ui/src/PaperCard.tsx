import React, { useRef, useState } from 'react';

export interface PaperCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 启用鼠标跟随伪 3D 纸页微倾斜（§8：CSS perspective + rotateX/Y，无需 WebGL，尊重 reduced-motion） */
  tilt?: boolean;
  elevated?: boolean;
  accent?: 'none' | 'brass' | 'cinnabar' | 'jade';
  padding?: string | number;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  tilt = true,
  elevated = false,
  accent = 'none',
  padding = 18,
  style,
  children,
  onMouseMove,
  onMouseLeave,
  className = '',
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState<string>('perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)');
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (!tilt || !ref.current) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 4.2).toFixed(2);
    const ry = (px * 4.2).toFixed(2);
    setTransform(`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`);
    setHovered(true);
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)');
    setHovered(false);
  };

  const accentBorder =
    accent === 'cinnabar'
      ? 'var(--ip-accent-cinnabar)'
      : accent === 'brass'
        ? 'var(--ip-accent-brass)'
        : accent === 'jade'
          ? 'var(--ip-accent-jade)'
          : 'var(--ip-border-subtle)';

  return (
    <div
      ref={ref}
      className={`ip-paper-card ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        background: elevated ? 'var(--ip-bg-surface-raised)' : 'var(--ip-bg-surface)',
        border: `1px solid ${hovered && accent === 'none' ? 'var(--ip-border-strong)' : accentBorder}`,
        borderRadius: 12,
        padding,
        boxShadow: hovered ? 'var(--ip-shadow-card-hover)' : 'var(--ip-shadow-card)',
        transform,
        transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.2s ease',
        willChange: tilt ? 'transform' : undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
};
