import React from 'react';
import type { UID } from '@ip-hua/contracts';
import { Link2 } from 'lucide-react';

export interface UidChipProps {
  uid: UID;
  label?: string;
  backlinkCount?: number;
  onJump?: (uid: UID) => void;
  compact?: boolean;
}

const TYPE_LABEL: Record<string, string> = {
  persona: '角色',
  lore: '世界书',
  faction: '势力',
  poi: '地点',
  node: '节点',
  timeline: '时序',
  assistant: '助手',
  work: '作品',
  pool: '候选池',
  save: '版本',
};

/** 万物 UID 一键超链跳转芯片（§6.1 / §18） */
export const UidChip: React.FC<UidChipProps> = ({ uid, label, backlinkCount, onJump, compact = false }) => {
  const kind = uid.split(':')[1] ?? 'obj';
  const badge = TYPE_LABEL[kind] ?? kind;

  return (
    <button
      type="button"
      onClick={() => onJump?.(uid)}
      title={`点击一键跳转至 ${uid}${backlinkCount !== undefined ? `（被引用 ${backlinkCount} 次）` : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: compact ? '2px 7px' : '3px 9px',
        borderRadius: 999,
        border: '1px solid var(--ip-border-strong)',
        background: 'var(--ip-bg-surface-raised)',
        color: 'var(--ip-text-primary)',
        fontSize: compact ? 11 : 12,
        fontFamily: 'var(--ip-font-sans)',
        cursor: onJump ? 'pointer' : 'default',
        transition: 'transform 0.15s ease, border-color 0.15s ease',
      }}
    >
      <Link2 size={12} style={{ color: 'var(--ip-accent-brass)', flexShrink: 0 }} />
      <span style={{ color: 'var(--ip-accent-brass)', fontWeight: 600 }}>{badge}</span>
      <span>{label || uid.slice(0, 18)}</span>
      {typeof backlinkCount === 'number' && backlinkCount > 0 && (
        <span
          style={{
            fontSize: 10,
            padding: '0 5px',
            borderRadius: 99,
            background: 'rgba(165,121,58,0.14)',
            color: 'var(--ip-accent-brass)',
            fontFamily: 'var(--ip-font-mono)',
          }}
        >
          ←{backlinkCount}
        </span>
      )}
    </button>
  );
};
