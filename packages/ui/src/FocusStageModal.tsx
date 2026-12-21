import React, { useState } from 'react';
import { Button } from '@douyinfe/semi-ui';
import { Minimize2, Sparkles, CheckCircle2 } from 'lucide-react';

export interface FocusStageModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  value: string;
  onChange: (val: string) => void;
  onClose: () => void;
  onGenerateCandidates?: () => void;
  aiFlavorScore?: number;
}

/**
 * 沉浸聚焦模式（§8 / 学 Scrivener Composition Mode）：
 * 当前对象全屏、深墨压暗舞台（#0f1014 禁纯黑）、底部浮动工具栏鼠标移开自动淡隐。
 */
export const FocusStageModal: React.FC<FocusStageModalProps> = ({
  visible,
  title,
  subtitle,
  value,
  onChange,
  onClose,
  onGenerateCandidates,
  aiFlavorScore,
}) => {
  const [toolbarHover, setToolbarHover] = useState(false);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'var(--ip-stage-bg, #101115)',
        color: '#efe9dd',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '44px 24px 92px',
        overflowY: 'auto',
      }}
    >
      <div style={{ width: '100%', maxWidth: 780 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 12, color: '#b7a68a', letterSpacing: 1.5 }}>沉浸聚焦舞台 · COMPOSITION MODE</div>
            <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--ip-font-serif)', fontSize: 26, color: '#f6f0e4' }}>
              {title}
            </h2>
            {subtitle && <div style={{ fontSize: 13, color: '#9c9284', marginTop: 4 }}>{subtitle}</div>}
          </div>
          <Button
            theme="borderless"
            icon={<Minimize2 size={16} />}
            style={{ color: '#e6d8be' }}
            onClick={onClose}
          >
            退出聚焦 (Esc)
          </Button>
        </div>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="在静谧的墨色纸页上写下你的章节正文……"
          style={{
            width: '100%',
            minHeight: '62vh',
            padding: '28px 32px',
            borderRadius: 14,
            background: 'var(--ip-stage-surface, #181a20)',
            border: '1px solid rgba(255,255,255,0.09)',
            color: '#f2ece1',
            fontFamily: 'var(--ip-font-serif)',
            fontSize: 18,
            lineHeight: 2,
            outline: 'none',
            resize: 'vertical',
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.45)',
          }}
        />
      </div>

      {/* 底部浮动工具栏：鼠标移开淡隐，保持创作者专注力 */}
      <div
        onMouseEnter={() => setToolbarHover(true)}
        onMouseLeave={() => setToolbarHover(false)}
        style={{
          position: 'fixed',
          bottom: 22,
          padding: '8px 18px',
          borderRadius: 999,
          background: 'rgba(26, 29, 36, 0.92)',
          border: '1px solid rgba(212, 166, 90, 0.28)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          opacity: toolbarHover ? 1 : 0.32,
          transition: 'opacity 0.25s ease',
          fontSize: 12,
          color: '#d8cbb4',
        }}
      >
        <span>字数：{value.replace(/\s+/g, '').length}</span>
        {typeof aiFlavorScore === 'number' && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={13} style={{ color: aiFlavorScore < 30 ? '#4ca68d' : '#de5b4a' }} />
            AI味扫描：{aiFlavorScore}/100（0 Token）
          </span>
        )}
        {onGenerateCandidates && (
          <Button size="small" icon={<Sparkles size={13} />} onClick={onGenerateCandidates}>
            拉出平行 3 稿
          </Button>
        )}
      </div>
    </div>
  );
};
