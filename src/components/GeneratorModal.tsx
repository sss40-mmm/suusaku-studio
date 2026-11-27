import React, { useState } from 'react';
import { Dices, Plus, X } from 'lucide-react';
import { GradeLevel, MathRecipeId, QuestionItem, RecipeDomain } from '../types/test';
import {
  MATH_RECIPES,
  generateQuestionByRecipe,
  getRecipesFiltered,
} from '../engine/mathGenerator';
import { MathRichText } from './MathRichText';
import { ExamDiagram } from './diagrams/ExamDiagram';

interface GeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddQuestions: (questions: QuestionItem[]) => void;
}

const DOMAIN_TABS: Array<{ id: RecipeDomain | 'all'; label: string }> = [
  { id: 'all', label: '全分野' },
  { id: 'algebra', label: '数式・方程式' },
  { id: 'statistics', label: '統計・確率' },
  { id: 'function', label: '関数・グラフ' },
  { id: 'geometry', label: '平面図形・作図・証明' },
  { id: 'solid', label: '空間図形' },
];

export const GeneratorModal: React.FC<GeneratorModalProps> = ({
  isOpen,
  onClose,
  onAddQuestions,
}) => {
  const [gradeFilter, setGradeFilter] = useState<GradeLevel | 'all'>('all');
  const [domainFilter, setDomainFilter] = useState<RecipeDomain | 'all'>('all');
  const [selectedRecipe, setSelectedRecipe] = useState<MathRecipeId>('g2_boxplot');
  const [integerOnly, setIntegerOnly] = useState(true);
  const [previewItem, setPreviewItem] = useState<QuestionItem>(() =>
    generateQuestionByRecipe('g2_boxplot', { integerOnly: true })
  );

  if (!isOpen) return null;

  const recipes = getRecipesFiltered(gradeFilter, domainFilter);
  const activeDef = MATH_RECIPES.find((r) => r.id === selectedRecipe);

  const handleSelectRecipe = (id: MathRecipeId) => {
    setSelectedRecipe(id);
    setPreviewItem(generateQuestionByRecipe(id, { integerOnly }));
  };

  const handleRerollPreview = () => {
    setPreviewItem(generateQuestionByRecipe(selectedRecipe, { integerOnly }));
  };

  const handleAddSingle = () => {
    onAddQuestions([previewItem]);
    setPreviewItem(generateQuestionByRecipe(selectedRecipe, { integerOnly }));
  };

  const handleAddBatch3 = () => {
    const batch = [
      previewItem,
      generateQuestionByRecipe(selectedRecipe, { integerOnly }),
      generateQuestionByRecipe(selectedRecipe, { integerOnly }),
    ];
    onAddQuestions(batch);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="bg-white border border-[#DCE3EA] rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5EBF1] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111827]">
              問題をランダム自動生成して追加（全分野・図表つき対応）
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              数式・統計図表・関数グラフ・平面図形・作図・空間図形をきれいな答えから逆算して自動作成します。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Domain Filter Strip */}
        <div className="px-5 py-2.5 bg-[#F8FAFC] border-b border-[#E5EBF1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {DOMAIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomainFilter(tab.id)}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  domainFilter === tab.id
                    ? 'bg-[#1E40AF] text-white'
                    : 'bg-white text-slate-600 border border-[#DCE3EA] hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {(['all', 1, 2, 3] as const).map((g) => (
              <button
                key={String(g)}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  gradeFilter === g
                    ? 'bg-slate-800 text-white'
                    : 'bg-white text-slate-600 border border-[#DCE3EA] hover:text-slate-900'
                }`}
              >
                {g === 'all' ? '全学年' : `中${g}`}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left: Recipe List */}
          <div className="md:col-span-5 border-r border-[#E5EBF1] overflow-y-auto divide-y divide-[#EFF3F7]">
            {recipes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                該当する単元がありません。学年または分野フィルタを切り替えてください。
              </div>
            ) : (
              recipes.map((r) => {
                const active = r.id === selectedRecipe;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRecipe(r.id)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold ${active ? 'text-[#1E40AF]' : 'text-[#111827]'}`}>
                        {r.label}
                      </span>
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        中{r.grade} · {r.unitName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{r.description}</p>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Live Paper + SVG Diagram Preview */}
          <div className="md:col-span-7 p-5 flex flex-col justify-between bg-[#F8FAFC] overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">
                  生成プレビュー（本番の紙面・図表そのまま）
                </span>
                <button
                  type="button"
                  onClick={handleRerollPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E40AF] bg-white border border-blue-200 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5" />
                  別の数値をつくる
                </button>
              </div>

              {activeDef?.supportsIntegerToggle && (
                <label className="flex items-center gap-2 text-xs text-slate-700 bg-white px-3 py-2 rounded border border-[#DCE3EA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={integerOnly}
                    onChange={(e) => {
                      setIntegerOnly(e.target.checked);
                      setPreviewItem(
                        generateQuestionByRecipe(selectedRecipe, {
                          integerOnly: e.target.checked,
                        })
                      );
                    }}
                  />
                  <span>整数解のみにする（チェックを外すと分数解も出題）</span>
                </label>
              )}

              <div className="exam-paper bg-white border border-[#CBD5E1] rounded p-5 text-black">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-exam-serif text-[14.5px] leading-relaxed">
                      <MathRichText text={previewItem.prompt} />
                    </div>

                    {previewItem.boxedBlock && (
                      <div className="mt-3 border border-black p-3 text-[13px] font-exam-serif">
                        <div className="font-exam-gothic font-bold mb-1">
                          〔{previewItem.boxedBlock.title}〕
                        </div>
                        <MathRichText text={previewItem.boxedBlock.content} />
                        {previewItem.boxedBlock.answerAreaLabel && (
                          <div className="mt-2 border border-dashed border-neutral-500 py-3 text-center font-exam-gothic font-bold">
                            {previewItem.boxedBlock.answerAreaLabel}
                          </div>
                        )}
                      </div>
                    )}

                    {previewItem.choices && (
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] font-exam-serif border-l-2 border-r-2 border-black px-3 py-1.5">
                        {previewItem.choices.map((ch) => (
                          <span key={ch.label}>
                            <strong className="font-exam-gothic mr-1">{ch.label}</strong>
                            <MathRichText text={ch.content} />
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {previewItem.diagram && (
                    <div className="shrink-0">
                      <ExamDiagram spec={previewItem.diagram} showSolution />
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 text-xs font-sans space-y-1">
                  <div className="text-[#1E40AF] font-semibold">
                    模範解答：
                    <span className="text-black font-exam-serif">
                      <MathRichText text={previewItem.answer} />
                    </span>
                  </div>
                  <div className="text-slate-600">
                    解説：<MathRichText text={previewItem.explanation} />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleAddBatch3}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-[#CBD5E1] hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                同単元を3問まとめて追加
              </button>
              <button
                type="button"
                onClick={handleAddSingle}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                この問題を追加
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
