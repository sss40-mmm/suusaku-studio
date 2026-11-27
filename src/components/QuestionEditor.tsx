import React, { useRef } from 'react';
import { Dices, Plus, Share2, Trash2 } from 'lucide-react';
import { AssessmentCategory, Difficulty, QuestionItem } from '../types/test';
import { FormulaPalette } from './FormulaPalette';
import { DiagramParamEditor } from './DiagramParamEditor';
import { MATH_RECIPES } from '../engine/mathGenerator';

interface QuestionEditorProps {
  question: QuestionItem;
  sectionIndex: number;
  questionIndex: number;
  onChange: (updated: QuestionItem) => void;
  onReroll: () => void;
  onDelete: () => void;
  onShareToCityBank?: () => void;
}

export const QuestionEditor: React.FC<QuestionEditorProps> = ({
  question,
  sectionIndex,
  questionIndex,
  onChange,
  onReroll,
  onDelete,
  onShareToCityBank,
}) => {
  const promptRef = useRef<HTMLTextAreaElement | null>(null);
  const recipeDef = MATH_RECIPES.find((r) => r.id === question.recipeId);
  const canReroll = question.recipeId !== 'custom';

  const insertAtCursor = (snippet: string) => {
    const el = promptRef.current;
    if (!el) {
      onChange({ ...question, prompt: question.prompt + snippet });
      return;
    }
    const start = el.selectionStart ?? question.prompt.length;
    const end = el.selectionEnd ?? question.prompt.length;
    const next =
      question.prompt.slice(0, start) + snippet + question.prompt.slice(end);
    onChange({ ...question, prompt: next });
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const toggleBoxedBlock = () => {
    if (question.boxedBlock) {
      const next = { ...question };
      delete next.boxedBlock;
      onChange(next);
    } else {
      onChange({
        ...question,
        boxedBlock: {
          title: '説明',
          content: 'ここに枠内の本文や途中式を入力します。穴埋め枠は [[blank:あ]] と書きます。',
          answerAreaLabel: 'あ',
        },
      });
    }
  };

  const toggleChoices = () => {
    if (question.choices && question.choices.length > 0) {
      const next = { ...question };
      delete next.choices;
      onChange(next);
    } else {
      onChange({
        ...question,
        choicesLayout: 'horizontal',
        choices: [
          { label: 'ア', content: '$x = 1$' },
          { label: 'イ', content: '$x = 2$' },
          { label: 'ウ', content: '$x = 3$' },
          { label: 'エ', content: '$x = 4$' },
        ],
      });
    }
  };

  const updateChoice = (idx: number, content: string) => {
    if (!question.choices) return;
    const nextChoices = question.choices.map((ch, i) =>
      i === idx ? { ...ch, content } : ch
    );
    onChange({ ...question, choices: nextChoices });
  };

  const addChoice = () => {
    const labels = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];
    const current = question.choices ?? [];
    const nextLabel = labels[current.length] ?? `${current.length + 1}`;
    onChange({
      ...question,
      choices: [...current, { label: nextLabel, content: '' }],
    });
  };

  const removeChoice = (idx: number) => {
    if (!question.choices) return;
    const next = question.choices.filter((_, i) => i !== idx);
    onChange({ ...question, choices: next.length > 0 ? next : undefined });
  };

  return (
    <div className="bg-white border border-[#DCE3EA] rounded-md p-4 space-y-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5EBF1]">
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#111827] truncate">
            問{sectionIndex + 1} ({questionIndex + 1}) を編集中
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            中{question.grade} · {question.unitName} ·{' '}
            {canReroll ? '自動生成対応' : '自由編集'}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canReroll && (
            <button
              type="button"
              onClick={onReroll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#1E40AF] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <Dices className="w-3.5 h-3.5" />
              数値ガチャ
            </button>
          )}
          {onShareToCityBank && (
            <button
              type="button"
              onClick={onShareToCityBank}
              title="この小問を市内共有問題バンクへ投稿"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-[#CBD5E1] rounded transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              市内共有
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            title="この小問を削除"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 rounded transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            削除
          </button>
        </div>
      </div>

      {recipeDef?.supportsIntegerToggle && (
        <label className="flex items-center gap-2 text-xs text-slate-700 bg-[#F8FAFC] px-3 py-2 rounded border border-[#E5EBF1] cursor-pointer">
          <input
            type="checkbox"
            checked={question.generatorOptions?.integerOnly ?? true}
            onChange={(e) =>
              onChange({
                ...question,
                generatorOptions: {
                  ...question.generatorOptions,
                  integerOnly: e.target.checked,
                },
              })
            }
            className="rounded border-slate-300 text-[#1E40AF]"
          />
          <span>数値ガチャ時に「きれいな整数解のみ」を保証する</span>
        </label>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">配点</label>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={1}
              max={50}
              value={question.points}
              onChange={(e) =>
                onChange({
                  ...question,
                  points: Math.max(1, Math.min(50, Number(e.target.value) || 1)),
                })
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
            />
            <span className="text-xs text-slate-500">点</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">評価の観点</label>
          <select
            value={question.category}
            onChange={(e) =>
              onChange({
                ...question,
                category: e.target.value as AssessmentCategory,
              })
            }
            className="w-full px-2 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
          >
            <option value="knowledge">知識・技能</option>
            <option value="thinking">思考・判断・表現</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">難易度</label>
          <select
            value={question.difficulty}
            onChange={(e) =>
              onChange({
                ...question,
                difficulty: e.target.value as Difficulty,
              })
            }
            className="w-full px-2 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
          >
            <option value="basic">基礎</option>
            <option value="standard">標準</option>
            <option value="advanced">応用</option>
          </select>
        </div>
      </div>

      <FormulaPalette onInsert={insertAtCursor} />

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">
          問題文（数式は $...$ で囲むと自動で美しく組版されます）
        </label>
        <textarea
          ref={promptRef}
          rows={3}
          value={question.prompt}
          onChange={(e) => onChange({ ...question, prompt: e.target.value })}
          className="w-full px-3 py-2 text-xs leading-relaxed font-sans bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
          placeholder="問題文を入力..."
        />
      </div>

      {/* Step 2: Interactive Diagram & Graph Parameter Editor */}
      <DiagramParamEditor
        diagram={question.diagram}
        diagramLabel={question.diagramLabel}
        onChangeDiagram={(diagram) => onChange({ ...question, diagram })}
        onChangeLabel={(diagramLabel) => onChange({ ...question, diagramLabel })}
        onSyncAnswer={(answer, explanation) =>
          onChange({ ...question, answer, explanation })
        }
      />

      {/* Boxed Block & Choices toggles */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={toggleBoxedBlock}
          className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
            question.boxedBlock
              ? 'bg-slate-800 text-white border-slate-800'
              : 'bg-white text-slate-700 border-[#CBD5E1] hover:border-slate-400'
          }`}
        >
          {question.boxedBlock ? '✓ 枠付き説明・証明ブロック ON' : '＋ 枠付き〔説明/証明〕を追加'}
        </button>

        <button
          type="button"
          onClick={toggleChoices}
          className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
            question.choices && question.choices.length > 0
              ? 'bg-slate-800 text-white border-slate-800'
              : 'bg-white text-slate-700 border-[#CBD5E1] hover:border-slate-400'
          }`}
        >
          {question.choices && question.choices.length > 0
            ? '✓ 選択肢［ア〜エ］ON'
            : '＋ 選択肢［ア〜エ］を追加'}
        </button>
      </div>

      {question.boxedBlock && (
        <div className="p-3 bg-[#F8FAFC] border border-[#DCE3EA] rounded space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                枠の見出し（例：説明、証明、会話文）
              </label>
              <input
                type="text"
                value={question.boxedBlock.title}
                onChange={(e) =>
                  onChange({
                    ...question,
                    boxedBlock: { ...question.boxedBlock!, title: e.target.value },
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                記述欄ラベル（空欄なら非表示）
              </label>
              <input
                type="text"
                value={question.boxedBlock.answerAreaLabel ?? ''}
                placeholder="例：え"
                onChange={(e) =>
                  onChange({
                    ...question,
                    boxedBlock: {
                      ...question.boxedBlock!,
                      answerAreaLabel: e.target.value || undefined,
                    },
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">枠内の文章</label>
            <textarea
              rows={3}
              value={question.boxedBlock.content}
              onChange={(e) =>
                onChange({
                  ...question,
                  boxedBlock: { ...question.boxedBlock!, content: e.target.value },
                })
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded"
            />
          </div>
        </div>
      )}

      {question.choices && question.choices.length > 0 && (
        <div className="p-3 bg-[#F8FAFC] border border-[#DCE3EA] rounded space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">選択肢リスト</span>
            <div className="flex items-center gap-2">
              <select
                value={question.choicesLayout ?? 'horizontal'}
                onChange={(e) =>
                  onChange({
                    ...question,
                    choicesLayout: e.target.value as 'horizontal' | 'vertical',
                  })
                }
                className="px-2 py-1 text-xs bg-white border border-[#CBD5E1] rounded"
              >
                <option value="horizontal">横並び</option>
                <option value="vertical">縦並び</option>
              </select>
              <button
                type="button"
                onClick={addChoice}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#1E40AF] bg-white border border-[#CBD5E1] rounded hover:bg-blue-50 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                追加
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {question.choices.map((ch, idx) => (
              <div key={ch.label} className="flex items-center gap-2">
                <span className="w-6 text-center text-xs font-bold text-slate-700">
                  {ch.label}
                </span>
                <input
                  type="text"
                  value={ch.content}
                  onChange={(e) => updateChoice(idx, e.target.value)}
                  className="flex-1 px-2.5 py-1 text-xs bg-white border border-[#CBD5E1] rounded"
                />
                <button
                  type="button"
                  onClick={() => removeChoice(idx)}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  title="削除"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 pt-2 border-t border-[#E5EBF1]">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">模範解答</label>
          <input
            type="text"
            value={question.answer}
            onChange={(e) => onChange({ ...question, answer: e.target.value })}
            className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">途中式・解説メモ</label>
          <textarea
            rows={2}
            value={question.explanation}
            onChange={(e) => onChange({ ...question, explanation: e.target.value })}
            className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
          />
        </div>
      </div>
    </div>
  );
};
