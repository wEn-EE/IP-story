import React, { useRef, useState } from 'react';

export interface PaperCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 启用鼠标跟随伪 3D 纸页微倾斜 + 箔金高光扫掠（§8：CSS perspective + preserve-3d，无需 WebGL） */
  tilt?: boolean;
  elevated?: boolean;
  ornate?: boolean;
  darkStage?: boolean;
  accent?: 'none' | 'brass' | 'cinnabar' | 'jade';
  padding?: string | number;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  tilt = true,
  elevated = false,
  ornate = false,
  darkStage = false,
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
  const [transform, setTransform] = useState<string>('perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)');
  const [glare, setGlare] = useState<{ x: number; y: number; active: boolean }>({ x: 50, y: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (!tilt || !ref.current) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const rxPct = (e.clientX - rect.left) / rect.width;
    const ryPct = (e.clientY - rect.top) / rect.height;
    const rotX = (-(ryPct - 0.5) * 6.5).toFixed(2);
    const rotY = ((rxPct - 0.5) * 6.5).toFixed(2);
    setTransform(`perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-3px)`);
    setGlare({ x: Math.round(rxPct * 100), y: Math.round(ryPct * 100), active: true });
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    setTransform('perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)');
    setGlare((g) => ({ ...g, active: false }));
  };

  const accentBorder =
    accent === 'cinnabar'
      ? 'var(--ip-accent-cinnabar)'
      : accent === 'brass'
        ? 'var(--ip-accent-brass)'
        : accent === 'jade'
          ? 'var(--ip-accent-jade)'
          : darkStage
            ? 'rgba(212, 166, 90, 0.24)'
            : 'var(--ip-border-subtle)';

  const bg = darkStage
    ? 'linear-gradient(155deg, #171922 0%, #101218 100%)'
    : elevated
      ? 'var(--ip-bg-surface-raised)'
      : 'var(--ip-bg-surface)';

  return (
    <div
      ref={ref}
      className={`ip-paper-card ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: bg,
        color: darkStage ? '#f2ece1' : undefined,
        border: `1px solid ${glare.active && accent === 'none' ? 'var(--ip-accent-brass)' : accentBorder}`,
        borderRadius: 14,
        padding,
        boxShadow: glare.active
          ? darkStage
            ? '0 16px 40px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(212, 166, 90, 0.35), 0 0 28px rgba(212, 166, 90, 0.14)'
            : 'var(--ip-shadow-card-hover)'
          : darkStage
            ? '0 8px 26px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.06)'
            : 'var(--ip-shadow-card)',
        transform,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, border-color 0.2s ease',
        willChange: tilt ? 'transform' : undefined,
        ...style,
      }}
      {...rest}
    >
      {/* Dynamic specular brass/pearl light sheen overlay */}
      {tilt && (
        <div
          aria-hidden
          style={{
            pointerEvents: 'none',
            position: 'absolute',
            inset: 0,
            opacity: glare.active ? 1 : 0,
            transition: 'opacity 0.25s ease',
            background: darkStage
              ? `radial-gradient(380px circle at ${glare.x}% ${glare.y}%, rgba(212, 166, 90, 0.18), transparent 62%)`
              : `radial-gradient(360px circle at ${glare.x}% ${glare.y}%, rgba(212, 166, 90, 0.14), rgba(255, 255, 255, 0.18) 32%, transparent 65%)`,
            zIndex: 2,
          }}
        />
      )}

      {/* Ornate antique brass corner filigree brackets */}
      {ornate && (
        <>
          <span aria-hidden className="ip-corner-ornament ip-corner-tl" />
          <span aria-hidden className="ip-corner-ornament ip-corner-tr" />
          <span aria-hidden className="ip-corner-ornament ip-corner-bl" />
          <span aria-hidden className="ip-corner-ornament ip-corner-br" />
        </>
      )}

      <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>{children}</div>
    </div>
  );
};
