import React, { useMemo, useState } from 'react';
import { CheckSquare, Square, Wand2, X } from 'lucide-react';
import {
  GradeLevel,
  MathRecipeId,
  PaperLayout,
  RecipeDomain,
  TestDocument,
} from '../types/test';
import { MATH_RECIPES } from '../engine/mathGenerator';
import {
  AutoTestMode,
  buildAutoTestDocument,
  DifficultyPreset,
  getDomainLabel,
} from '../engine/autoTestBuilder';

interface AutoTestBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTest: (doc: TestDocument) => void;
}

const DOMAINS: RecipeDomain[] = ['algebra', 'statistics', 'function', 'geometry', 'solid'];

export const AutoTestBuilderModal: React.FC<AutoTestBuilderModalProps> = ({
  isOpen,
  onClose,
  onCreateTest,
}) => {
  const [grade, setGrade] = useState<GradeLevel>(3);
  const [mode, setMode] = useState<AutoTestMode>('regular_50');
  const [layout, setLayout] = useState<PaperLayout>('A4_PORTRAIT');
  const [difficultyPreset, setDifficultyPreset] = useState<DifficultyPreset>('balanced');
  const [includePrior, setIncludePrior] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('令和8年度 第2回 定期テスト');
  const [subtitle, setSubtitle] = useState<string>('第3学年 数学');

  // Available recipes filtered by grade / cumulative flag
  const availableRecipes = useMemo(() => {
    return MATH_RECIPES.filter((r) => (includePrior ? r.grade <= grade : r.grade === grade));
  }, [grade, includePrior]);

  const [selectedIds, setSelectedIds] = useState<MathRecipeId[]>(() =>
    MATH_RECIPES.filter((r) => r.grade === 3).map((r) => r.id)
  );

  // Keep selections synced when grade or cumulative mode changes
  const handleGradeChange = (nextGrade: GradeLevel) => {
    setGrade(nextGrade);
    setSubtitle(`第${nextGrade}学年 数学`);
    const nextAvail = MATH_RECIPES.filter((r) =>
      includePrior ? r.grade <= nextGrade : r.grade === nextGrade
    );
    setSelectedIds(nextAvail.map((r) => r.id));
  };

  const handleModeChange = (nextMode: AutoTestMode) => {
    setMode(nextMode);
    if (nextMode === 'exam_prep_50') {
      setIncludePrior(true);
      setDifficultyPreset('advanced_focus');
      setLayout('A4_PORTRAIT');
      setTitle('令和8年度 実力・入試対策テスト');
      setSelectedIds(MATH_RECIPES.filter((r) => r.grade <= grade).map((r) => r.id));
    } else if (nextMode === 'quiz_20') {
      setIncludePrior(false);
      setDifficultyPreset('basic_focus');
      setTitle(`単元確認小テスト（中${grade}）`);
      setSelectedIds(MATH_RECIPES.filter((r) => r.grade === grade).map((r) => r.id));
    } else {
      setIncludePrior(false);
      setDifficultyPreset('balanced');
      setTitle('令和8年度 定期テスト');
      setSelectedIds(MATH_RECIPES.filter((r) => r.grade === grade).map((r) => r.id));
    }
  };

  const handleTogglePrior = (checked: boolean) => {
    setIncludePrior(checked);
    const nextAvail = MATH_RECIPES.filter((r) =>
      checked ? r.grade <= grade : r.grade === grade
    );
    setSelectedIds(nextAvail.map((r) => r.id));
  };

  const toggleRecipe = (id: MathRecipeId) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAllAvailable = () => {
    const allIds = availableRecipes.map((r) => r.id);
    const allSelected = allIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : allIds);
  };

  if (!isOpen) return null;

  const activeSelectedCount = availableRecipes.filter((r) =>
    selectedIds.includes(r.id)
  ).length;

  const targetPoints = mode === 'quiz_20' ? 50 : 100;
  const targetCount = mode === 'quiz_20' ? 7 : mode === 'exam_prep_50' ? 14 : 13;

  const handleGenerate = () => {
    const validSelected = availableRecipes
      .filter((r) => selectedIds.includes(r.id))
      .map((r) => r.id);

    const doc = buildAutoTestDocument({
      title,
      subtitle,
      grade,
      mode,
      layout,
      difficultyPreset,
      selectedRecipeIds: validSelected,
      includeAllPriorGrades: includePrior,
    });
    onCreateTest(doc);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="bg-white border border-[#DCE3EA] rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#DCE3EA] flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <h2 className="text-base font-bold text-[#111827]">
              30秒おまかせテスト自動作成
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              学年・テスト種別・出題範囲を選ぶだけで、配点と観点を自動調整したテスト一式を作成します。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Step 1: Grade & Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                1. 対象学年
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {([1, 2, 3] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeChange(g)}
                    className={`py-2 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                      grade === g
                        ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                        : 'bg-white text-slate-700 border-[#CBD5E1] hover:bg-slate-50'
                    }`}
                  >
                    中学{g}年
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                2. テストの種類
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'regular_50', label: '50分 定期', sub: '100点' },
                    { id: 'exam_prep_50', label: '50分 実力', sub: '100点' },
                    { id: 'quiz_20', label: '20分 小テスト', sub: '50点' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id)}
                    className={`py-1.5 px-2 text-center rounded border transition-colors cursor-pointer ${
                      mode === m.id
                        ? 'bg-[#EFF6FF] text-[#1E40AF] border-[#1E40AF]'
                        : 'bg-white text-slate-700 border-[#CBD5E1] hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{m.label}</div>
                    <div className="text-[10.5px] font-mono-num opacity-80">{m.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 2: Title, Layout & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                テスト名
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                用紙レイアウト
              </label>
              <select
                value={layout}
                onChange={(e) => setLayout(e.target.value as PaperLayout)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded"
              >
                <option value="A4_PORTRAIT">A4縦（表紙つき入試）</option>
                <option value="A3_PORTRAIT">A3縦（定期2段組）</option>
              </select>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                難易度バランス
              </label>
              <select
                value={difficultyPreset}
                onChange={(e) => setDifficultyPreset(e.target.value as DifficultyPreset)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded"
              >
                <option value="balanced">標準（基礎40 · 標準40 · 応用20）</option>
                <option value="basic_focus">基礎重視（基礎60 · 標準30 · 応用10）</option>
                <option value="advanced_focus">入試対策（基礎25 · 標準45 · 応用30）</option>
              </select>
            </div>
          </div>

          {/* Step 3: Unit/Recipe Selection */}
          <div className="border border-[#DCE3EA] rounded-md overflow-hidden">
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DCE3EA] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-700">
                  3. 出題する単元・問題タイプ（{activeSelectedCount}件選択中）
                </span>
                {grade > 1 && (
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includePrior}
                      onChange={(e) => handleTogglePrior(e.target.checked)}
                    />
                    <span>前学年までの復習も含める</span>
                  </label>
                )}
              </div>
              <button
                type="button"
                onClick={toggleAllAvailable}
                className="text-xs font-semibold text-[#1E40AF] hover:underline cursor-pointer"
              >
                {activeSelectedCount === availableRecipes.length ? 'すべて解除' : 'すべて選択'}
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[280px] overflow-y-auto">
              {DOMAINS.map((domain) => {
                const items = availableRecipes.filter((r) => r.domain === domain);
                if (items.length === 0) return null;
                return (
                  <div key={domain}>
                    <div className="text-[11.5px] font-bold text-slate-500 mb-1.5">
                      {getDomainLabel(domain)}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {items.map((r) => {
                        const checked = selectedIds.includes(r.id);
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => toggleRecipe(r.id)}
                            className={`flex items-start gap-2 text-left px-2.5 py-2 rounded border transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[#EFF6FF]/80 border-[#93C5FD] text-[#111827]'
                                : 'bg-white border-[#E5E7EB] text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">{r.label}</div>
                              <div className="text-[10.5px] text-slate-500 font-mono-num">
                                中{r.grade} · {r.unitName} ·{' '}
                                {r.defaultCategory === 'knowledge' ? '知識' : '思考'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#DCE3EA] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 font-mono-num">
            作成内容：約 <strong>{targetCount}問</strong> · 合計{' '}
            <strong className="text-[#1E40AF]">{targetPoints}点</strong> に自動配点 · 4点セット同時生成
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-[#CBD5E1] hover:bg-slate-50 rounded cursor-pointer"
            >
              キャンセル
            </button>
            <button
              type="button"
              disabled={activeSelectedCount === 0}
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] disabled:opacity-40 rounded transition-colors cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              この条件でテストを自動作成
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
