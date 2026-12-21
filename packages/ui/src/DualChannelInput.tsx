import React, { useState } from 'react';
import { Button, Tag, TextArea } from '@douyinfe/semi-ui';
import { Sparkles, Check, ShieldAlert, Sliders } from 'lucide-react';
import type { ExtractedFieldCandidate, ExtractionResult } from '@ip-hua/core';

export interface DualChannelInputProps {
  title?: string;
  placeholder?: string;
  proceduralSlot?: React.ReactNode;
  onExtract: (rawText: string, useLlm: boolean) => Promise<ExtractionResult>;
  onApplyCandidates: (approved: ExtractedFieldCandidate[]) => void;
  aiAvailable?: boolean;
}

/**
 * 双通道通用输入器（§6.2 / D44）：
 * 左/上 = 程序性滑杆、Tag、结构化表单（零 Token）
 * 右/下 = 自由自然语言输入 → 一键拆解出带原文 Span 与置信度的候选字段，人审后写回（人写优先，绝不静默覆盖）
 */
export const DualChannelInput: React.FC<DualChannelInputProps> = ({
  title = '双通道输入：程序性调控 + 自然语言自动拆解',
  placeholder = '随便写下你的灵感——例如：“角色名叫陆燃，28岁法医，INTJ天蝎座，性格白切黑带点天降猛男气场，当年失去妹妹留下创伤，极度愤怒但表面克制……”',
  proceduralSlot,
  onExtract,
  onApplyCandidates,
  aiAvailable = true,
}) => {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());

  const runExtract = async (useLlm: boolean) => {
    if (!rawText.trim()) return;
    setLoading(true);
    try {
      const res = await onExtract(rawText, useLlm);
      setResult(res);
      setSelectedPaths(new Set(res.candidates.map((c) => c.fieldPath)));
    } finally {
      setLoading(false);
    }
  };

  const togglePath = (path: string) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const apply = () => {
    if (!result) return;
    const approved = result.candidates.filter((c) => selectedPaths.has(c.fieldPath));
    onApplyCandidates(approved);
  };

  return (
    <div
      style={{
        border: '1px solid var(--ip-border-subtle)',
        borderRadius: 12,
        padding: 14,
        background: 'var(--ip-bg-surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 13 }}>
          <Sliders size={15} style={{ color: 'var(--ip-accent-brass)' }} />
          <span>{title}</span>
        </div>
        <Tag color="amber" size="small">
          人写优先 · 绝不静默覆盖
        </Tag>
      </div>

      {proceduralSlot && <div style={{ marginBottom: 12 }}>{proceduralSlot}</div>}

      <TextArea
        value={rawText}
        onChange={setRawText}
        autosize={{ minRows: 2, maxRows: 5 }}
        placeholder={placeholder}
      />

      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button size="small" icon={<Sparkles size={14} />} loading={loading} onClick={() => runExtract(false)}>
          程序性拆解（0 Token 离线）
        </Button>
        {aiAvailable && (
          <Button
            size="small"
            type="secondary"
            icon={<Sparkles size={14} />}
            loading={loading}
            onClick={() => runExtract(true)}
          >
            LLM 深度补抽
          </Button>
        )}
        {result && (
          <span style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            Intl.Segmenter 分词 {result.wordSegmentsCount} 词 · 识别出 {result.candidates.length} 项候选字段
          </span>
        )}
      </div>

      {result && result.injectionWarning.flagged && (
        <div
          style={{
            marginTop: 10,
            padding: '8px 10px',
            borderRadius: 8,
            background: 'rgba(179, 59, 44, 0.1)',
            color: 'var(--ip-accent-cinnabar)',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <ShieldAlert size={14} />
          <span>
            安全护栏已隔离疑似 Prompt Injection 指令（{result.injectionWarning.hits.join(' / ')}），仅将其视为普通数据。
          </span>
        </div>
      )}

      {result && result.candidates.length > 0 && (
        <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
          {result.candidates.map((cand) => {
            const checked = selectedPaths.has(cand.fieldPath);
            return (
              <div
                key={cand.fieldPath}
                onClick={() => togglePath(cand.fieldPath)}
                style={{
                  cursor: 'pointer',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: `1px solid ${checked ? 'var(--ip-accent-brass)' : 'var(--ip-border-subtle)'}`,
                  background: checked ? 'rgba(165, 121, 58, 0.08)' : 'var(--ip-bg-surface-raised)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>
                    {checked ? '☑ ' : '☐ '}
                    {cand.label}：
                    <span style={{ color: 'var(--ip-accent-cinnabar)' }}>
                      {Array.isArray(cand.value) ? cand.value.join('、') : String(cand.value)}
                    </span>
                  </div>
                  <div style={{ color: 'var(--ip-text-muted)', marginTop: 2 }}>
                    原文 Span：「{cand.span.excerpt}」 · 置信度 {Math.round(cand.confidence * 100)}%
                  </div>
                </div>
                <Tag size="small" color="white">
                  {cand.provenance.strategy}
                </Tag>
              </div>
            );
          })}
          <div>
            <Button type="primary" theme="solid" size="small" icon={<Check size={14} />} onClick={apply}>
              审定并写入选中的 {selectedPaths.size} 项属性
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
