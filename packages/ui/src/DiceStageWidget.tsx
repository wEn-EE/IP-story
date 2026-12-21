import React, { useEffect, useState } from 'react';

export interface DiceStageWidgetProps {
  seed: number;
  rollValue?: number;
  label?: string;
  rolling?: boolean;
  onRoll?: () => void;
}

/**
 * 伪 3D 黄铜朱砂状态机骰子（CSS preserve-3d 旋转立方体，零 WebGL，中端机稳定 60fps）
 */
export const DiceStageWidget: React.FC<DiceStageWidgetProps> = ({
  seed,
  rollValue,
  label,
  rolling = false,
  onRoll,
}) => {
  const [spinCount, setSpinCount] = useState(0);

  useEffect(() => {
    setSpinCount((c) => c + 1);
  }, [seed, rollValue]);

  const faceValue = rollValue !== undefined ? Math.min(6, Math.max(1, Math.ceil(rollValue * 6))) : ((seed % 6) + 1);
  const rotX = (spinCount * 180 + faceValue * 90) % 720;
  const rotY = (spinCount * 270 + (seed % 4) * 90) % 720;

  return (
    <div
      onClick={onRoll}
      title="点击掷出状态机骰子"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '10px 14px',
        borderRadius: 12,
        background: 'linear-gradient(135deg, #161822 0%, #101118 100%)',
        border: '1px solid rgba(212, 166, 90, 0.35)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        cursor: onRoll ? 'pointer' : 'default',
        color: '#f2ece1',
      }}
    >
      <div style={{ width: 42, height: 42, perspective: 260, flexShrink: 0 }}>
        <div
          style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rolling ? rotX + 360 : rotX}deg) rotateY(${rolling ? rotY + 360 : rotY}deg)`,
            transition: 'transform 0.72s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {[
            { face: '壹', tf: 'translateZ(21px)' },
            { face: '贰', tf: 'rotateY(90deg) translateZ(21px)' },
            { face: '叁', tf: 'rotateY(180deg) translateZ(21px)' },
            { face: '肆', tf: 'rotateY(-90deg) translateZ(21px)' },
            { face: '伍', tf: 'rotateX(90deg) translateZ(21px)' },
            { face: '陆', tf: 'rotateX(-90deg) translateZ(21px)' },
          ].map((f, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(145deg, #27221b 0%, #141210 100%)',
                border: '1.5px solid #d4a65a',
                borderRadius: 7,
                transform: f.tf,
                fontFamily: 'var(--ip-font-serif)',
                fontWeight: 700,
                fontSize: 15,
                color: i === 0 || i === 5 ? '#e46858' : '#efd29c',
                boxShadow: 'inset 0 0 10px rgba(212, 166, 90, 0.22)',
                backfaceVisibility: 'hidden',
              }}
            >
              {f.face}
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 12, lineHeight: 1.45 }}>
        <div style={{ fontWeight: 700, color: '#f3d79e', letterSpacing: 0.4 }}>
          状态机黄铜骰 · #{seed}
        </div>
        <div style={{ color: '#bfb5a5', fontSize: 11 }}>
          {label || (rollValue !== undefined ? `Roll ${rollValue.toFixed(3)} · 可复现` : '点击触发受控随机分支')}
        </div>
      </div>
    </div>
  );
};
