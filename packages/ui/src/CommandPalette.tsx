import React, { useEffect, useState } from 'react';
import { Input, Modal, Tag } from '@douyinfe/semi-ui';
import { Command, Search, CornerDownLeft } from 'lucide-react';
import type { UID } from '@ip-hua/contracts';

export interface PaletteItem {
  id: string;
  uid?: UID;
  category: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  onSelect: () => void;
}

export interface CommandPaletteProps {
  visible: boolean;
  onClose: () => void;
  onSearch: (query: string) => PaletteItem[];
}

/** 全局 ⌘K / Ctrl+K 唯一命令面板 + 多线头拼音检索 + UID 一键跳转（§8 / §15 反 Frankenstein） */
export const CommandPalette: React.FC<CommandPaletteProps> = ({ visible, onClose, onSearch }) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const items = onSearch(query);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, visible]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && items[activeIdx]) {
        e.preventDefault();
        items[activeIdx].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, items, activeIdx, onClose]);

  return (
    <Modal
      visible={visible}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={620}
      style={{ top: 72 }}
      bodyStyle={{ padding: 0 }}
    >
      <div style={{ padding: 14, borderBottom: '1px solid var(--ip-border-subtle)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Search size={18} style={{ color: 'var(--ip-accent-brass)' }} />
        <Input
          autoFocus
          borderless
          value={query}
          onChange={setQuery}
          placeholder="搜索角色/世界书/节点/地点/UID，或输入拼音首字母（如 szw）、快捷命令…"
        />
        <Tag size="small">
          <Command size={11} /> K
        </Tag>
      </div>
      <div style={{ maxHeight: 400, overflowY: 'auto', padding: 8 }}>
        {items.length === 0 ? (
          <div style={{ padding: 28, textAlign: 'center', color: 'var(--ip-text-muted)', fontSize: 13 }}>
            未找到匹配项，试试拼音首字母或关键词
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => {
                item.onSelect();
                onClose();
              }}
              onMouseEnter={() => setActiveIdx(idx)}
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: idx === activeIdx ? 'rgba(165, 121, 58, 0.13)' : 'transparent',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Tag size="small" color="amber">
                    {item.category}
                  </Tag>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</span>
                  {item.uid && (
                    <span style={{ fontSize: 11, fontFamily: 'var(--ip-font-mono)', color: 'var(--ip-text-muted)' }}>
                      {item.uid}
                    </span>
                  )}
                </div>
                {item.subtitle && (
                  <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginTop: 3 }}>{item.subtitle}</div>
                )}
              </div>
              {idx === activeIdx && <CornerDownLeft size={14} style={{ color: 'var(--ip-accent-brass)' }} />}
            </div>
          ))
        )}
      </div>
    </Modal>
  );
};
