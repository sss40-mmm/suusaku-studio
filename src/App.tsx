import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  BookCheck,
  ClipboardList,
  CopyPlus,
  Dices,
  Eye,
  FileText,
  FolderPlus,
  Plus,
  Scale,
  Sparkles,
  Trash2,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  GradeLevel,
  PaperLayout,
  QuestionItem,
  TestDocument,
} from './types/test';
import {
  createId,
  createStarterExamDocument,
  generateQuestionByRecipe,
} from './engine/mathGenerator';
import {
  generateBVersionTest,
  rebalancePointsToTarget,
} from './engine/autoTestBuilder';
import {
  loadActiveTestId,
  loadAllTests,
  saveActiveTestId,
  saveAllTests,
} from './utils/storage';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';
import {
  loadOrInitTeacherProfile,
  publishQuestionToCityBank,
  TeacherProfile,
} from './utils/cloudBank';
import { AppView, TopBar } from './components/TopBar';
import { ExamPaperPreview } from './components/ExamPaperPreview';
import { AnswerSheetPreview } from './components/AnswerSheetPreview';
import { ModelAnswerPreview } from './components/ModelAnswerPreview';
import { RubricSummaryPreview } from './components/RubricSummaryPreview';
import { QuestionEditor } from './components/QuestionEditor';
import { GeneratorModal } from './components/GeneratorModal';
import { AutoTestBuilderModal } from './components/AutoTestBuilderModal';
import { WordExportModal } from './components/WordExportModal';
import { MyTestsView } from './components/MyTestsView';
import { CityBankView } from './components/CityBankView';
import { RoadmapGuideView } from './components/RoadmapGuideView';

type PreviewTab = 'paper' | 'answer_sheet' | 'model_answer' | 'rubric';

function stripTokensForList(prompt: string): string {
  return prompt
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\[\[blank:([^\]]+)\]\]/g, '[$1]')
    .replace(/\[\[u:([^\]]+)\]\]/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\\dfrac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\sqrt\{([^}]+)\}/g, '√$1')
    .replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, '{ $1 }')
    .replace(/\\\\/g, ', ')
    .replace(/\\pm/g, '±')
    .replace(/\\leqq/g, '≦')
    .replace(/\\geqq/g, '≧')
    .replace(/\\div/g, '÷')
    .replace(/\\times/g, '×')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function App() {
  const [tests, setTests] = useState<TestDocument[]>(() => loadAllTests());
  const [activeTestId, setActiveTestId] = useState<string>(() => {
    const initial = loadAllTests();
    return loadActiveTestId(initial[0].id);
  });
  const [activeView, setActiveView] = useState<AppView>('studio');

  const activeDoc = useMemo(
    () => tests.find((t) => t.id === activeTestId) ?? tests[0],
    [tests, activeTestId]
  );

  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    () => activeDoc.sections[0]?.id ?? ''
  );
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    () => activeDoc.sections[0]?.questions[0]?.id ?? null
  );
  const [previewTab, setPreviewTab] = useState<PreviewTab>('paper');
  const [showAnswersOverlay, setShowAnswersOverlay] = useState(false);
  const [showPointsOnAnswerSheet, setShowPointsOnAnswerSheet] = useState(true);
  const [zoomPercent, setZoomPercent] = useState<number>(85);
  const [generatorTargetSectionId, setGeneratorTargetSectionId] = useState<string | null>(
    null
  );
  const [isAutoBuilderOpen, setIsAutoBuilderOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        void loadOrInitTeacherProfile(user)
          .then((prof) => setTeacherProfile(prof))
          .catch(() => {
            setTeacherProfile({
              uid: user.uid,
              displayName: user.displayName || '数学担当',
              schoolName: '',
              email: user.email || '',
            });
          });
      } else {
        setTeacherProfile(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    saveAllTests(tests);
  }, [tests]);

  useEffect(() => {
    if (activeDoc) {
      saveActiveTestId(activeDoc.id);
    }
  }, [activeDoc]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const updateActiveDoc = (updater: (doc: TestDocument) => TestDocument) => {
    setTests((prev) =>
      prev.map((t) =>
        t.id === activeDoc.id
          ? { ...updater(t), updatedAt: new Date().toISOString() }
          : t
      )
    );
  };

  // Compute point totals & assessment breakdown
  const stats = useMemo(() => {
    let total = 0;
    let knowledge = 0;
    let thinking = 0;
    let count = 0;
    for (const sec of activeDoc.sections) {
      for (const q of sec.questions) {
        count++;
        total += q.points;
        if (q.category === 'knowledge') knowledge += q.points;
        else thinking += q.points;
      }
    }
    return { total, knowledge, thinking, count };
  }, [activeDoc]);

  // Locate selected question metadata
  const selectedContext = useMemo(() => {
    for (let sIdx = 0; sIdx < activeDoc.sections.length; sIdx++) {
      const sec = activeDoc.sections[sIdx];
      const qIdx = sec.questions.findIndex((q) => q.id === selectedQuestionId);
      if (qIdx !== -1) {
        return {
          section: sec,
          sectionIndex: sIdx,
          question: sec.questions[qIdx],
          questionIndex: qIdx,
        };
      }
    }
    return null;
  }, [activeDoc, selectedQuestionId]);

  const handleSelectQuestion = (sectionId: string, questionId: string) => {
    setSelectedSectionId(sectionId);
    setSelectedQuestionId(questionId);
  };

  const handleUpdateQuestion = (sectionId: string, updated: QuestionItem) => {
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              questions: sec.questions.map((q) =>
                q.id === updated.id ? updated : q
              ),
            }
          : sec
      ),
    }));
  };

  const handleRerollQuestion = (sectionId: string, question: QuestionItem) => {
    if (question.recipeId === 'custom') return;
    const regenerated = generateQuestionByRecipe(
      question.recipeId,
      question.generatorOptions ?? { integerOnly: true },
      question.id
    );
    // Preserve teacher's customized point allocation
    regenerated.points = question.points;
    regenerated.category = question.category;
    handleUpdateQuestion(sectionId, regenerated);
    showToast('数値を再生成しました（解答・解説も自動更新済み）');
  };

  const handleDeleteQuestion = (sectionId: string, questionId: string) => {
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((sec) =>
        sec.id === sectionId
          ? { ...sec, questions: sec.questions.filter((q) => q.id !== questionId) }
          : sec
      ),
    }));
    if (selectedQuestionId === questionId) {
      setSelectedQuestionId(null);
    }
    showToast('小問を削除しました');
  };

  const handleMoveQuestion = (
    sectionId: string,
    questionIndex: number,
    direction: -1 | 1
  ) => {
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        const target = questionIndex + direction;
        if (target < 0 || target >= sec.questions.length) return sec;
        const copy = [...sec.questions];
        const [moved] = copy.splice(questionIndex, 1);
        copy.splice(target, 0, moved);
        return { ...sec, questions: copy };
      }),
    }));
  };

  const handleAddSection = () => {
    const newSecId = createId('sec');
    const newNum = activeDoc.sections.length + 1;
    updateActiveDoc((doc) => ({
      ...doc,
      sections: [
        ...doc.sections,
        {
          id: newSecId,
          titlePrefix: `【問 ${newNum}】`,
          leadText: '次の各問いに答えなさい。',
          questions: [],
        },
      ],
    }));
    setSelectedSectionId(newSecId);
    showToast(`【問 ${newNum}】を追加しました`);
  };

  const handleDeleteSection = (sectionId: string) => {
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.filter((s) => s.id !== sectionId),
    }));
    if (selectedSectionId === sectionId) {
      setSelectedQuestionId(null);
    }
    showToast('大問を削除しました');
  };

  const handleUpdateSectionLead = (sectionId: string, leadText: string) => {
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.id === sectionId ? { ...s, leadText } : s
      ),
    }));
  };

  const handleAddCustomQuestion = (sectionId: string) => {
    const item = generateQuestionByRecipe('custom');
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.id === sectionId ? { ...s, questions: [...s.questions, item] } : s
      ),
    }));
    setSelectedSectionId(sectionId);
    setSelectedQuestionId(item.id);
    showToast('自由編集の小問を追加しました');
  };

  const handleAddGeneratedQuestions = (items: QuestionItem[]) => {
    const targetSecId =
      generatorTargetSectionId || activeDoc.sections[0]?.id;
    if (!targetSecId) return;
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.id === targetSecId
          ? { ...s, questions: [...s.questions, ...items] }
          : s
      ),
    }));
    const last = items[items.length - 1];
    if (last) {
      setSelectedSectionId(targetSecId);
      setSelectedQuestionId(last.id);
    }
    showToast(`${items.length}問をテストに追加しました`);
  };

  const handleCreateNewTest = () => {
    const fresh = createStarterExamDocument();
    fresh.title = `新しい数学テスト（${new Date().toLocaleDateString('ja-JP')}）`;
    setTests((prev) => [fresh, ...prev]);
    setActiveTestId(fresh.id);
    setSelectedSectionId(fresh.sections[0]?.id ?? '');
    setSelectedQuestionId(fresh.sections[0]?.questions[0]?.id ?? null);
    setActiveView('studio');
    showToast('新しいテストを作成しました');
  };

  const handleDuplicateTest = (id: string) => {
    const orig = tests.find((t) => t.id === id);
    if (!orig) return;
    const now = new Date().toISOString();
    const copy: TestDocument = {
      ...JSON.parse(JSON.stringify(orig)),
      id: createId('test'),
      title: `${orig.title}（コピー）`,
      createdAt: now,
      updatedAt: now,
    };
    setTests((prev) => [copy, ...prev]);
    showToast('テストを複製しました');
  };

  const handleDeleteTest = (id: string) => {
    setTests((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (id === activeTestId && next[0]) {
        setActiveTestId(next[0].id);
        setSelectedSectionId(next[0].sections[0]?.id ?? '');
        setSelectedQuestionId(next[0].sections[0]?.questions[0]?.id ?? null);
      }
      return next;
    });
    showToast('テストを削除しました');
  };

  const handleImportJson = (imported: TestDocument) => {
    const now = new Date().toISOString();
    const sanitized: TestDocument = {
      ...imported,
      id: createId('test'),
      createdAt: now,
      updatedAt: now,
    };
    setTests((prev) => [sanitized, ...prev]);
    setActiveTestId(sanitized.id);
    setSelectedSectionId(sanitized.sections[0]?.id ?? '');
    setSelectedQuestionId(sanitized.sections[0]?.questions[0]?.id ?? null);
    setActiveView('studio');
    showToast('JSONからテストを読み込みました');
  };

  const handlePrint = () => {
    setActiveView('studio');
    window.setTimeout(() => window.print(), 80);
  };

  const handleLayoutChange = (layout: PaperLayout) => {
    updateActiveDoc((doc) => ({
      ...doc,
      layout,
      includeCoverPage: layout === 'A4_PORTRAIT',
      showStudentHeader: layout === 'A3_PORTRAIT',
    }));
    // Adjust default screen zoom nicely for wide A3 vs A4
    setZoomPercent(layout === 'A3_PORTRAIT' ? 72 : 85);
  };

  const handleAutoBalance100 = () => {
    if (stats.count === 0) return;
    updateActiveDoc((doc) => ({
      ...doc,
      sections: rebalancePointsToTarget(doc.sections, 100),
    }));
    showToast('合計100点になるよう全小問の配点を自動調整しました');
  };

  const handleGenerateBVersion = () => {
    const result = generateBVersionTest(activeDoc);
    setTests((prev) => [result.doc, ...prev]);
    setActiveTestId(result.doc.id);
    setSelectedSectionId(result.doc.sections[0]?.id ?? '');
    setSelectedQuestionId(result.doc.sections[0]?.questions[0]?.id ?? null);
    const customNote =
      result.keptCustomCount > 0
        ? `（自由記述 ${result.keptCustomCount}問はそのまま保持）`
        : '';
    showToast(
      `追試用B版を作成しました：${result.rerolledCount}問の数値を自動入替${customNote}`
    );
  };

  const handleCreateAutoTest = (doc: TestDocument) => {
    setTests((prev) => [doc, ...prev]);
    setActiveTestId(doc.id);
    setSelectedSectionId(doc.sections[0]?.id ?? '');
    setSelectedQuestionId(doc.sections[0]?.questions[0]?.id ?? null);
    setPreviewTab('paper');
    setZoomPercent(doc.layout === 'A3_PORTRAIT' ? 72 : 85);
    showToast(`「${doc.title}」を自動作成しました（4点セット準備完了）`);
  };

  const handleImportSharedQuestion = (sharedQuestion: QuestionItem) => {
    const targetSecId = selectedSectionId || activeDoc.sections[0]?.id;
    if (!targetSecId) return;
    const cloned: QuestionItem = {
      ...JSON.parse(JSON.stringify(sharedQuestion)),
      id: createId('q'),
    };
    updateActiveDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.id === targetSecId ? { ...s, questions: [...s.questions, cloned] } : s
      ),
    }));
    setSelectedSectionId(targetSecId);
    setSelectedQuestionId(cloned.id);
    setActiveView('studio');
    showToast('市内共有バンクの問題を作成中のテストへ追加しました');
  };

  const handleShareQuestionToCityBank = async (question: QuestionItem) => {
    if (!isFirebaseConfigured) {
      setActiveView('city-bank');
      showToast('市内共有を使うには「市内共有」タブのFirebase接続手順をご確認ください');
      return;
    }
    if (!firebaseUser || !teacherProfile) {
      setActiveView('city-bank');
      showToast('投稿するには「市内共有」タブで教育委員会アカウントにログインしてください');
      return;
    }
    try {
      await publishQuestionToCityBank(question, teacherProfile);
      showToast('この問題を市内共有問題バンクへ投稿しました');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '共有バンクへの投稿に失敗しました');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F8] text-[#111827]">
      <TopBar
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenExport={() => setIsExportModalOpen(true)}
      />

      {activeView === 'my-tests' && (
        <MyTestsView
          tests={tests}
          activeTestId={activeDoc.id}
          user={firebaseUser}
          onOpenTest={(id) => {
            const target = tests.find((t) => t.id === id);
            setActiveTestId(id);
            setSelectedSectionId(target?.sections[0]?.id ?? '');
            setSelectedQuestionId(target?.sections[0]?.questions[0]?.id ?? null);
            setActiveView('studio');
          }}
          onCreateNew={handleCreateNewTest}
          onDuplicateTest={handleDuplicateTest}
          onDeleteTest={handleDeleteTest}
          onImportJson={handleImportJson}
          onOpenCityBank={() => setActiveView('city-bank')}
          onNotify={showToast}
        />
      )}

      {activeView === 'city-bank' && (
        <CityBankView
          user={firebaseUser}
          profile={teacherProfile}
          onProfileUpdated={setTeacherProfile}
          onImportQuestion={handleImportSharedQuestion}
          onNotify={showToast}
          onGoToStudio={() => setActiveView('studio')}
        />
      )}

      {activeView === 'roadmap' && (
        <RoadmapGuideView onGoToStudio={() => setActiveView('studio')} />
      )}

      {activeView === 'studio' && (
        <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-3.5rem)]">
          {/* LEFT PANE: Test Structure & Quick Edit Deck (42%) */}
          <aside className="no-print w-full lg:w-[44%] xl:w-[42%] bg-[#F4F6F8] border-r border-[#DCE3EA] flex flex-col max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Step 3 Quick Automation Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsAutoBuilderOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">30秒自動テスト作成</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateBVersion}
                  disabled={stats.count === 0}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-[#1E40AF] bg-white border border-[#93C5FD] hover:bg-[#EFF6FF] disabled:opacity-40 rounded-md transition-colors cursor-pointer"
                >
                  <CopyPlus className="w-4 h-4 shrink-0" />
                  <span className="truncate">追試B版を1クリック作成</span>
                </button>
              </div>

              {/* Test Settings Panel */}
              <section className="bg-white border border-[#DCE3EA] rounded-md p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-bold text-slate-500">テスト基本設定</h2>
                  <div className="flex items-center gap-2 text-xs font-mono-num text-slate-600">
                    <span>
                      合計{' '}
                      <strong
                        className={
                          stats.total === 100
                            ? 'text-emerald-700'
                            : 'text-amber-600'
                        }
                      >
                        {stats.total}点
                      </strong>{' '}
                      · 知識 {stats.knowledge} · 思考 {stats.thinking} · {stats.count}問
                    </span>
                    {stats.count > 0 && stats.total !== 100 && (
                      <button
                        type="button"
                        onClick={handleAutoBalance100}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-sans font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-blue-100 border border-[#BFDBFE] rounded cursor-pointer whitespace-nowrap"
                      >
                        <Scale className="w-3 h-3" />
                        100点に自動調整
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      テスト名
                    </label>
                    <input
                      type="text"
                      value={activeDoc.title}
                      onChange={(e) =>
                        updateActiveDoc((doc) => ({ ...doc, title: e.target.value }))
                      }
                      className="w-full px-3 py-1.5 text-sm font-medium bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      サブ表記
                    </label>
                    <input
                      type="text"
                      value={activeDoc.subtitle}
                      onChange={(e) =>
                        updateActiveDoc((doc) => ({ ...doc, subtitle: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      学年
                    </label>
                    <select
                      value={activeDoc.grade}
                      onChange={(e) =>
                        updateActiveDoc((doc) => ({
                          ...doc,
                          grade: Number(e.target.value) as GradeLevel,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
                    >
                      <option value={1}>中学1年</option>
                      <option value={2}>中学2年</option>
                      <option value={3}>中学3年</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      試験時間
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={activeDoc.durationMinutes}
                        onChange={(e) =>
                          updateActiveDoc((doc) => ({
                            ...doc,
                            durationMinutes: Math.max(5, Number(e.target.value) || 50),
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-white border border-[#CBD5E1] rounded"
                      />
                      <span className="text-xs text-slate-500">分</span>
                    </div>
                  </div>

                  {/* Layout Switcher: A4 Portrait (PDF Style) vs A3 Portrait (2-Column) */}
                  <div className="sm:col-span-6">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      用紙レイアウト
                    </label>
                    <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#EFF3F7] rounded-md border border-[#DCE3EA]">
                      <button
                        type="button"
                        onClick={() => handleLayoutChange('A4_PORTRAIT')}
                        className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                          activeDoc.layout === 'A4_PORTRAIT'
                            ? 'bg-white text-[#1E40AF] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        A4縦（入試PDF）
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLayoutChange('A3_PORTRAIT')}
                        className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                          activeDoc.layout === 'A3_PORTRAIT'
                            ? 'bg-white text-[#1E40AF] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        A3縦（二段組）
                      </button>
                    </div>
                  </div>
                </div>

                {/* Paper Options */}
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-700">
                  {activeDoc.layout === 'A4_PORTRAIT' ? (
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeDoc.includeCoverPage}
                        onChange={(e) =>
                          updateActiveDoc((doc) => ({
                            ...doc,
                            includeCoverPage: e.target.checked,
                          }))
                        }
                      />
                      <span>表紙（テスト名・氏名欄・注意書き）を付ける（問題ページにはヘッダーを入れない）</span>
                    </label>
                  ) : (
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeDoc.showStudentHeader}
                        onChange={(e) =>
                          updateActiveDoc((doc) => ({
                            ...doc,
                            showStudentHeader: e.target.checked,
                          }))
                        }
                      />
                      <span>A3用紙上部にテスト名・氏名・得点欄を表示</span>
                    </label>
                  )}
                </div>
              </section>

              {/* Sections & Questions Outline */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold text-slate-600">
                    大問・小問の構成（クリックして編集）
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddSection}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-[#CBD5E1] hover:bg-slate-50 rounded transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    大問を追加
                  </button>
                </div>

                {activeDoc.sections.map((sec, secIdx) => (
                  <div
                    key={sec.id}
                    className="bg-white border border-[#DCE3EA] rounded-md overflow-hidden"
                  >
                    {/* Section header bar */}
                    <div className="px-3.5 py-2.5 bg-[#F8FAFC] border-b border-[#E5EBF1] flex items-center gap-2">
                      <span className="text-xs font-bold text-[#111827] whitespace-nowrap">
                        【問 {secIdx + 1}】
                      </span>
                      <input
                        type="text"
                        value={sec.leadText}
                        onChange={(e) =>
                          handleUpdateSectionLead(sec.id, e.target.value)
                        }
                        className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-[#DCE3EA] rounded focus:outline-none focus:border-[#1E40AF]"
                        placeholder="大問のリード文（例：各問いに答えなさい。）"
                      />
                      {activeDoc.sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          title="大問を削除"
                          className="p-1 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Question rows */}
                    <div className="divide-y divide-[#EFF3F7]">
                      {sec.questions.length === 0 ? (
                        <div className="px-4 py-4 text-xs text-slate-400 text-center">
                          まだ小問がありません。下のボタンから追加してください。
                        </div>
                      ) : (
                        sec.questions.map((q, qIdx) => {
                          const isSelected = q.id === selectedQuestionId;
                          return (
                            <div
                              key={q.id}
                              onClick={() => handleSelectQuestion(sec.id, q.id)}
                              className={`px-3.5 py-2.5 flex items-center gap-2.5 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-blue-50/75'
                                  : 'hover:bg-slate-50/80'
                              }`}
                            >
                              <span
                                className={`text-xs font-mono-num font-bold w-6 shrink-0 ${
                                  isSelected ? 'text-[#1E40AF]' : 'text-slate-500'
                                }`}
                              >
                                ({qIdx + 1})
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium text-[#111827] truncate">
                                  {stripTokensForList(q.prompt)}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5 font-mono-num">
                                  中{q.grade} · {q.unitName} ·{' '}
                                  {q.category === 'knowledge' ? '知識' : '思考'} ·{' '}
                                  {q.points}点
                                </div>
                              </div>

                              <div
                                className="flex items-center gap-0.5 shrink-0"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {q.recipeId !== 'custom' && (
                                  <button
                                    type="button"
                                    title="数値ガチャ（別の数値で再生成）"
                                    onClick={() => handleRerollQuestion(sec.id, q)}
                                    className="p-1.5 text-[#1E40AF] hover:bg-blue-100 rounded transition-colors cursor-pointer"
                                  >
                                    <Dices className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  title="上へ移動"
                                  disabled={qIdx === 0}
                                  onClick={() => handleMoveQuestion(sec.id, qIdx, -1)}
                                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded cursor-pointer"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="下へ移動"
                                  disabled={qIdx === sec.questions.length - 1}
                                  onClick={() => handleMoveQuestion(sec.id, qIdx, 1)}
                                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 rounded cursor-pointer"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Section Footer Actions */}
                    <div className="px-3.5 py-2 bg-[#F8FAFC] border-t border-[#E5EBF1] flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setGeneratorTargetSectionId(sec.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        問題を自動生成して追加
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddCustomQuestion(sec.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-[#CBD5E1] hover:bg-slate-100 rounded transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        自由入力で追加
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              {/* Selected Question Editor */}
              {selectedContext ? (
                <QuestionEditor
                  question={selectedContext.question}
                  sectionIndex={selectedContext.sectionIndex}
                  questionIndex={selectedContext.questionIndex}
                  onChange={(updated) =>
                    handleUpdateQuestion(selectedContext.section.id, updated)
                  }
                  onReroll={() =>
                    handleRerollQuestion(
                      selectedContext.section.id,
                      selectedContext.question
                    )
                  }
                  onDelete={() =>
                    handleDeleteQuestion(
                      selectedContext.section.id,
                      selectedContext.question.id
                    )
                  }
                  onShareToCityBank={() =>
                    void handleShareQuestionToCityBank(selectedContext.question)
                  }
                />
              ) : (
                <div className="bg-white border border-[#DCE3EA] rounded-md p-6 text-center text-xs text-slate-500">
                  上のリストまたは右のプレビューから小問をクリックすると、ここで数式や配点を編集できます。
                </div>
              )}
            </div>
          </aside>

          {/* RIGHT PANE: Real-time 4-Piece Print Paper Preview (58%) */}
          <main className="flex-1 bg-[#E8EDF2] flex flex-col min-w-0 max-h-[calc(100vh-3.5rem)] overflow-hidden">
            {/* Preview Toolbar (4-Piece Bundle Switcher) */}
            <div className="no-print min-h-[2.75rem] px-4 py-1.5 bg-white/95 border-b border-[#DCE3EA] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1 p-0.5 bg-[#EFF3F7] rounded-md border border-[#DCE3EA] overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setPreviewTab('paper')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                    previewTab === 'paper'
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  問題用紙
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('answer_sheet')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                    previewTab === 'answer_sheet'
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  生徒用解答用紙
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('model_answer')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                    previewTab === 'model_answer'
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BookCheck className="w-3.5 h-3.5" />
                  教師用模範解答
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('rubric')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                    previewTab === 'rubric'
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  観点・配点集計表
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-600">
                {previewTab === 'paper' && (
                  <button
                    type="button"
                    onClick={() => setShowAnswersOverlay((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      showAnswersOverlay
                        ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1E40AF]'
                        : 'bg-white border-[#CBD5E1] text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {showAnswersOverlay ? '解答オーバーレイON' : '解答オーバーレイ'}
                  </button>
                )}
                {previewTab === 'answer_sheet' && (
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={showPointsOnAnswerSheet}
                      onChange={(e) => setShowPointsOnAnswerSheet(e.target.checked)}
                    />
                    <span>配点を表示</span>
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => setZoomPercent((z) => Math.max(55, z - 10))}
                  title="縮小"
                  className="p-1 hover:bg-slate-100 rounded cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono-num w-9 text-center font-medium">
                  {zoomPercent}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomPercent((z) => Math.min(115, z + 10))}
                  title="拡大"
                  className="p-1 hover:bg-slate-100 rounded cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Paper Stage */}
            <div className="flex-1 overflow-auto p-6">
              {previewTab === 'paper' && (
                <ExamPaperPreview
                  doc={activeDoc}
                  showAnswersOverlay={showAnswersOverlay}
                  selectedQuestionId={selectedQuestionId}
                  onSelectQuestion={handleSelectQuestion}
                  zoomPercent={zoomPercent}
                />
              )}
              {previewTab === 'answer_sheet' && (
                <AnswerSheetPreview
                  doc={activeDoc}
                  zoomPercent={zoomPercent}
                  showPointsInBoxes={showPointsOnAnswerSheet}
                />
              )}
              {previewTab === 'model_answer' && (
                <ModelAnswerPreview
                  doc={activeDoc}
                  zoomPercent={zoomPercent}
                />
              )}
              {previewTab === 'rubric' && (
                <RubricSummaryPreview
                  doc={activeDoc}
                  zoomPercent={zoomPercent}
                />
              )}
            </div>
          </main>
        </div>
      )}

      {/* Random Auto-Generator Modal (Per-Section) */}
      <GeneratorModal
        isOpen={generatorTargetSectionId !== null}
        onClose={() => setGeneratorTargetSectionId(null)}
        onAddQuestions={handleAddGeneratedQuestions}
      />

      {/* 30-Second Auto-Test Builder Modal (Step 3) */}
      <AutoTestBuilderModal
        isOpen={isAutoBuilderOpen}
        onClose={() => setIsAutoBuilderOpen(false)}
        onCreateTest={handleCreateAutoTest}
      />

      {/* Word (.docx) Export & Pre-Export Auto-Check Modal (Step 4) */}
      <WordExportModal
        isOpen={isExportModalOpen}
        doc={activeDoc}
        onClose={() => setIsExportModalOpen(false)}
        onAutoBalance100={handleAutoBalance100}
        onDirectPrint={handlePrint}
        onNotify={showToast}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-[#111827] text-white text-xs font-medium rounded-md shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
