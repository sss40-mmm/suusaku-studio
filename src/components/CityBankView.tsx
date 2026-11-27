import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Download,
  Eye,
  LogIn,
  LogOut,
  PlusCircle,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { allowedEmailDomain, isFirebaseConfigured } from '../firebase';
import {
  deleteOwnCityQuestion,
  incrementSharedQuestionUseCount,
  saveTeacherProfile,
  SharedQuestionRecord,
  signInWithTeacherGoogle,
  signOutTeacher,
  subscribeCityQuestions,
  TeacherProfile,
} from '../utils/cloudBank';
import { GradeLevel, QuestionItem } from '../types/test';
import { MathRichText } from './MathRichText';
import { ExamDiagram } from './diagrams/ExamDiagram';

interface CityBankViewProps {
  user: User | null;
  profile: TeacherProfile | null;
  onProfileUpdated: (profile: TeacherProfile) => void;
  onImportQuestion: (question: QuestionItem) => void;
  onNotify: (msg: string) => void;
  onGoToStudio: () => void;
}

const DIFFICULTY_LABELS: Record<string, string> = {
  basic: '基礎',
  standard: '標準',
  advanced: '応用',
};

const SETUP_STEPS = [
  {
    step: 1,
    title: '教育委員会のGoogleアカウントでFirebaseにログイン',
    detail:
      '個人アカウント（Gmail等）ではなく、教育委員会から支給されたGoogleアカウントで「Firebase Console（console.firebase.google.com）」を開き、「プロジェクトを作成」をクリックします。料金プランは無料の「Sparkプラン」のままで十分運用できます。',
  },
  {
    step: 2,
    title: 'Googleログイン（Authentication）を有効化',
    detail:
      '左メニューの「構築」→「Authentication」→「始める」を押し、ログインプロバイダから「Google」を有効にして保存します。',
  },
  {
    step: 3,
    title: 'Cloud Firestoreデータベースを作成（東京リージョン）',
    detail:
      '左メニューの「構築」→「Firestore Database」→「データベースを作成」を選び、ロケーションに「asia-northeast1（東京）」を指定して本番環境モードで作成します。',
  },
  {
    step: 4,
    title: 'セキュリティルール（firestore.rules）を設定・確認',
    detail:
      'Firestoreの「ルール」タブに、本プロジェクトの「firestore.rules」の内容を貼り付けて公開します。市内限定にするため、ルール内の isCityTeacher() に教育委員会メールドメイン制限を設定してから運用してください。',
  },
  {
    step: 5,
    title: 'ウェブアプリを登録し、環境変数（.env.local）を設定',
    detail:
      '「プロジェクトの設定」→「マイアプリ」からウェブアプリ（</>）を登録すると発行される6つの値（apiKey / authDomain / projectId など）を、プロジェクト内の「.env.example」をコピーした「.env.local」に記入します。',
  },
  {
    step: 6,
    title: 'Firebase Hostingへ公開し、固定URL1つだけi-FILTERホワイトリスト申請',
    detail:
      'ビルド（npm run build）後に「firebase deploy」を実行すると、「https://<プロジェクトID>.web.app」という固定URLが発行されます。この1つのURLだけを教育委員会の情報担当へホワイトリスト登録依頼すれば、市内全校の職員PCから安定して利用できます。',
  },
];

export const CityBankView: React.FC<CityBankViewProps> = ({
  user,
  profile,
  onProfileUpdated,
  onImportQuestion,
  onNotify,
  onGoToStudio,
}) => {
  const [questions, setQuestions] = useState<SharedQuestionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [gradeFilter, setGradeFilter] = useState<GradeLevel | 'all'>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
  const [revealedAnswerIds, setRevealedAnswerIds] = useState<Record<string, boolean>>({});

  // Editable teacher display name & school name
  const [editName, setEditName] = useState(profile?.displayName ?? '');
  const [editSchool, setEditSchool] = useState(profile?.schoolName ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setEditName(profile?.displayName ?? '');
    setEditSchool(profile?.schoolName ?? '');
  }, [profile]);

  useEffect(() => {
    if (!isFirebaseConfigured || !user) {
      setQuestions([]);
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    const unsub = subscribeCityQuestions(
      (items) => {
        setQuestions(items);
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
        setErrorMsg(
          '共有問題バンクの読み込みに失敗しました。Firestoreのルール設定とログイン状態をご確認ください。'
        );
      }
    );
    return () => unsub();
  }, [user]);

  const filteredQuestions = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    const list = questions.filter((item) => {
      if (gradeFilter !== 'all' && item.grade !== gradeFilter) return false;
      if (!kw) return true;
      return (
        item.unitName.toLowerCase().includes(kw) ||
        item.promptSummary.toLowerCase().includes(kw) ||
        item.authorDisplayName.toLowerCase().includes(kw) ||
        item.schoolName.toLowerCase().includes(kw)
      );
    });
    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.useCount - a.useCount || b.createdAtMs - a.createdAtMs);
    }
    return list;
  }, [questions, gradeFilter, searchKeyword, sortBy]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      await signInWithTeacherGoogle();
      onNotify('Googleアカウントでログインしました');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ログインに失敗しました。';
      setErrorMsg(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutTeacher();
      onNotify('ログアウトしました');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user || !profile) return;
    setSavingProfile(true);
    setErrorMsg(null);
    try {
      await saveTeacherProfile(user.uid, editName, editSchool);
      onProfileUpdated({
        ...profile,
        displayName: editName.trim().slice(0, 60),
        schoolName: editSchool.trim().slice(0, 80),
      });
      onNotify('教員プロフィールを保存しました');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'プロフィールの保存に失敗しました。');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleImport = async (record: SharedQuestionRecord) => {
    onImportQuestion(record.question);
    try {
      await incrementSharedQuestionUseCount(record.id, record.useCount);
    } catch {
      // Even if counter update fails, question import succeeded locally
    }
  };

  const handleDelete = async (record: SharedQuestionRecord) => {
    try {
      await deleteOwnCityQuestion(record.id);
      onNotify('投稿した共有問題を削除しました');
    } catch {
      setErrorMsg('削除に失敗しました。投稿者本人のアカウントかご確認ください。');
    }
  };

  // ==========================================
  // Mode A: Firebase NOT yet configured (Local Mode + Board of Education Guide)
  // ==========================================
  if (!isFirebaseConfigured) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#DCE3EA]">
          <div>
            <h1 className="text-xl font-bold text-[#111827]">
              市内教員 共有問題バンク（教育委員会Firebase連携）
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              教育委員会のGoogleアカウントで作成したFirebaseプロジェクトを接続すると、市内の先生方と自作問題を1クリックで共有できます。
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStudio}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            テスト作成画面へ戻る
          </button>
        </div>

        {/* Calm Local-Mode Notice */}
        <div className="bg-white border border-[#DCE3EA] rounded-md p-5 flex items-start gap-3.5">
          <CloudOff className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#111827]">
              現在はローカル保存モードで動作しています（個人アカウントへの自動接続は行いません）
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              テストの自動作成・図表生成・Word（.docx）4点セット出力・ブラウザ内保存は、Firebase未接続のままでもすべて無料でご利用いただけます。教育委員会のアカウントで準備が整ったタイミングで、下記の手順で接続してください。
            </p>
          </div>
        </div>

        {/* 6-Step Beginner Setup Guide */}
        <section className="bg-white border border-[#DCE3EA] rounded-md overflow-hidden">
          <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E5EBF1] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">
                教育委員会アカウントでのFirebase作成・公開手順（全6ステップ・無料Sparkプラン）
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                本プロジェクトには firestore.rules・firebase.json・.env.example がすでに同梱されています。
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              個人情報分離・ドメイン制限対応済み
            </span>
          </div>

          <div className="divide-y divide-[#EFF3F7]">
            {SETUP_STEPS.map((item) => (
              <div key={item.step} className="p-5 flex items-start gap-4">
                <div className="w-7 h-7 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E40AF] font-mono-num text-xs font-bold flex items-center justify-center shrink-0">
                  {item.step}
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#111827]">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Security Notice */}
        <div className="bg-[#F8FAFC] border border-[#DCE3EA] rounded-md p-4 text-xs text-slate-600 leading-relaxed space-y-1.5">
          <div className="font-bold text-[#111827]">
            市内公開前のセキュリティ確認のお願い
          </div>
          <p>
            同梱の <code className="font-mono text-[#1E40AF]">firestore.rules</code>{' '}
            では、メールアドレス等の個人情報を <code className="font-mono">/users/&#123;uid&#125;</code>{' '}
            に分離し本人以外からは一切閲覧できない構成にしていますが、市内の先生方へ展開する前に必ずルール内容をご確認いただき、教育委員会のメールドメイン制限（例：<code className="font-mono">@edu.city.jp</code>）を有効化されることをおすすめします。
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // Mode B: Firebase IS Configured — Live City Shared Bank
  // ==========================================
  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#DCE3EA]">
        <div>
          <h1 className="text-xl font-bold text-[#111827]">市内教員 共有問題バンク</h1>
          <p className="text-sm text-slate-600 mt-1">
            市内の数学科の先生方が投稿した問題を検索し、作成中のテストへ1クリックで取り込めます。
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-[#CBD5E1] hover:bg-slate-50 rounded-md cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              ログアウト
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Googleアカウントでログイン
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-md text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {!user ? (
        <div className="bg-white border border-[#DCE3EA] rounded-md p-8 text-center space-y-3">
          <Cloud className="w-8 h-8 text-[#1E40AF] mx-auto" />
          <h2 className="text-base font-bold text-[#111827]">
            ログインして市内共有問題バンクを利用する
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            {allowedEmailDomain
              ? `@${allowedEmailDomain} の教育委員会Googleアカウントでログインすると、共有問題の閲覧・投稿およびマイテストのクラウド保存が使えます。`
              : '認証済みのGoogleアカウントでログインすると、共有問題の閲覧・投稿およびマイテストのクラウド保存が使えます。'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Googleアカウントでログイン
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Teacher Profile Strip */}
          <section className="bg-white border border-[#DCE3EA] rounded-md p-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3 flex-1 min-w-[260px]">
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  投稿時の表示名（メールアドレスは非公開）
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={60}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
                  placeholder="例：山田 太郎"
                />
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  学校名（任意）
                </label>
                <input
                  type="text"
                  value={editSchool}
                  onChange={(e) => setEditSchool(e.target.value)}
                  maxLength={80}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
                  placeholder="例：○○市立第一中学校"
                />
              </div>
              <button
                type="button"
                disabled={savingProfile}
                onClick={handleSaveProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-blue-100 border border-[#BFDBFE] rounded cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                プロフィール保存
              </button>
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>{user.email}</span>
            </div>
          </section>

          {/* Filter Bar */}
          <section className="bg-white border border-[#DCE3EA] rounded-md p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-0.5 bg-[#EFF3F7] rounded-md border border-[#DCE3EA]">
              {(['all', 1, 2, 3] as const).map((g) => (
                <button
                  key={String(g)}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    gradeFilter === g
                      ? 'bg-white text-[#1E40AF] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g === 'all' ? '全学年' : `中${g}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="単元名・問題文・学校名で検索..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular')}
                className="px-2.5 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded"
              >
                <option value="newest">新着順</option>
                <option value="popular">活用数順</option>
              </select>
            </div>

            <div className="text-xs font-mono-num text-slate-500">
              {filteredQuestions.length}件表示
            </div>
          </section>

          {/* Shared Question Cards */}
          {isLoading ? (
            <div className="bg-white border border-[#DCE3EA] rounded-md p-10 text-center text-xs text-slate-500">
              共有問題バンクを読み込んでいます...
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="bg-white border border-[#DCE3EA] rounded-md p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#111827]">
                条件に一致する共有問題がまだありません
              </p>
              <p className="text-xs text-slate-500">
                「テスト作成」画面で小問を選択し、「市内共有に投稿」ボタンから最初の1問を共有できます。
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQuestions.map((item) => {
                const isOwn = item.authorUid === user.uid;
                const isAnswerShown = Boolean(revealedAnswerIds[item.id]);
                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#DCE3EA] rounded-md p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EFF3F7]">
                      <div className="text-xs text-slate-600 font-mono-num">
                        <strong className="text-[#111827] font-sans">
                          中{item.grade} · {item.unitName}
                        </strong>{' '}
                        · {item.category === 'knowledge' ? '知識・技能' : '思考・判断・表現'} ·{' '}
                        {DIFFICULTY_LABELS[item.difficulty] ?? '標準'} · 推奨{item.points}点
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-3">
                        <span>
                          投稿：{item.authorDisplayName}
                          {item.schoolName ? `（${item.schoolName}）` : ''}
                        </span>
                        <span className="font-mono-num inline-flex items-center gap-1">
                          <Download className="w-3 h-3" />
                          {item.useCount}回活用
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-[#111827] leading-relaxed">
                      <MathRichText text={item.question.prompt} />
                    </div>

                    {item.question.diagram && (
                      <div className="pt-1 max-w-md">
                        <ExamDiagram
                          spec={item.question.diagram}
                          label={item.question.diagramLabel}
                        />
                      </div>
                    )}

                    {isAnswerShown && (
                      <div className="p-3 bg-[#F8FAFC] border border-[#E5EBF1] rounded text-xs space-y-1">
                        <div>
                          <span className="font-bold text-[#1E40AF]">模範解答：</span>
                          <MathRichText text={item.question.answer} />
                        </div>
                        {item.question.explanation && (
                          <div className="text-slate-600">
                            <span className="font-semibold">解説：</span>
                            <MathRichText text={item.question.explanation} />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAnswerIds((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#111827] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isAnswerShown ? '解答・解説を隠す' : '解答・解説を確認'}
                      </button>

                      <div className="flex items-center gap-2">
                        {isOwn && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            投稿を削除
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleImport(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded transition-colors cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          作成中のテストに追加
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
