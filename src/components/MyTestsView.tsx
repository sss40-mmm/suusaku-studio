import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  FilePlus2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { TestDocument } from '../types/test';
import { exportTestAsJsonFile } from '../utils/storage';
import { isFirebaseConfigured } from '../firebase';
import {
  CloudTestSummary,
  deleteCloudTest,
  loadCloudTests,
  syncTestToCloud,
} from '../utils/cloudBank';

interface MyTestsViewProps {
  tests: TestDocument[];
  activeTestId: string;
  user: User | null;
  onOpenTest: (id: string) => void;
  onCreateNew: () => void;
  onDuplicateTest: (id: string) => void;
  onDeleteTest: (id: string) => void;
  onImportJson: (doc: TestDocument) => void;
  onOpenCityBank: () => void;
  onNotify: (msg: string) => void;
}

export const MyTestsView: React.FC<MyTestsViewProps> = ({
  tests,
  activeTestId,
  user,
  onOpenTest,
  onCreateNew,
  onDuplicateTest,
  onDeleteTest,
  onImportJson,
  onOpenCityBank,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cloudTests, setCloudTests] = useState<CloudTestSummary[]>([]);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const refreshCloudTests = async () => {
    if (!isFirebaseConfigured || !user) {
      setCloudTests([]);
      return;
    }
    setLoadingCloud(true);
    try {
      const list = await loadCloudTests(user.uid);
      setCloudTests(list);
    } catch {
      // handled in cloudBank
    } finally {
      setLoadingCloud(false);
    }
  };

  useEffect(() => {
    void refreshCloudTests();
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as TestDocument;
        if (parsed && parsed.title && Array.isArray(parsed.sections)) {
          onImportJson(parsed);
        }
      } catch {
        // invalid json ignored safely
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSyncToCloud = async (doc: TestDocument) => {
    setSyncingId(doc.id);
    try {
      await syncTestToCloud(doc);
      onNotify(`「${doc.title}」をクラウドへバックアップしました`);
      await refreshCloudTests();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'クラウド保存に失敗しました');
    } finally {
      setSyncingId(null);
    }
  };

  const handleDeleteCloud = async (item: CloudTestSummary) => {
    if (!user) return;
    try {
      await deleteCloudTest(user.uid, item.id);
      onNotify(`クラウド上の「${item.title}」を削除しました`);
      await refreshCloudTests();
    } catch {
      onNotify('クラウドからの削除に失敗しました');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#DCE3EA]">
        <div>
          <h1 className="text-xl font-bold text-[#111827]">マイテスト一覧</h1>
          <p className="text-sm text-slate-600 mt-1">
            作成したテストはブラウザ内に自動保存されます。JSONファイルでの受け渡しや、教育委員会Firebase接続時のクラウドバックアップにも対応しています。
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-[#CBD5E1] hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            JSONを読み込む
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            新しいテストを作成
          </button>
        </div>
      </div>

      {/* Local Tests Table */}
      <div className="bg-white border border-[#DCE3EA] rounded-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5EBF1] bg-[#F8FAFC] text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">テスト名（このPC内）</th>
              <th className="py-3 px-4">学年・形式</th>
              <th className="py-3 px-4 text-right">問題数 / 合計点</th>
              <th className="py-3 px-4">最終更新</th>
              <th className="py-3 px-4 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F7] text-sm">
            {tests.map((t) => {
              const qCount = t.sections.reduce((acc, s) => acc + s.questions.length, 0);
              const totalPts = t.sections.reduce(
                (acc, s) => acc + s.questions.reduce((p, q) => p + q.points, 0),
                0
              );
              const isActive = t.id === activeTestId;
              return (
                <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => onOpenTest(t.id)}
                      className="text-left font-semibold text-[#111827] hover:text-[#1E40AF] cursor-pointer"
                    >
                      {t.title}
                    </button>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {t.subtitle}
                      {isActive && ' · 現在編集中'}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    中学{t.grade}年 · {t.layout === 'A3_PORTRAIT' ? 'A3縦（二段組）' : 'A4縦（入試形式）'}
                  </td>
                  <td className="py-3.5 px-4 text-right text-xs font-mono-num text-slate-700 whitespace-nowrap">
                    {qCount}問 / {totalPts}点
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono-num text-slate-500 whitespace-nowrap">
                    {new Date(t.updatedAt).toLocaleString('ja-JP', {
                      month: 'numeric',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenTest(t.id)}
                        className="px-2.5 py-1 text-xs font-semibold text-[#1E40AF] hover:bg-blue-50 rounded cursor-pointer"
                      >
                        開く
                      </button>
                      {isFirebaseConfigured && user && (
                        <button
                          type="button"
                          disabled={syncingId === t.id}
                          onClick={() => handleSyncToCloud(t)}
                          title="クラウドへバックアップ"
                          className="p-1.5 text-[#1E40AF] hover:bg-blue-50 rounded cursor-pointer disabled:opacity-40"
                        >
                          <CloudUpload className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDuplicateTest(t.id)}
                        title="複製"
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => exportTestAsJsonFile(t)}
                        title="JSONファイルとして保存"
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      {tests.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteTest(t.id)}
                          title="削除"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Cloud Backup Section (when signed in) or quiet prompt */}
      {isFirebaseConfigured && user ? (
        <section className="bg-white border border-[#DCE3EA] rounded-md overflow-hidden">
          <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E5EBF1] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
              <Cloud className="w-4 h-4 text-[#1E40AF]" />
              <span>クラウドバックアップ（本人専用・他の先生からは非公開）</span>
            </div>
            <span className="text-xs font-mono-num text-slate-500">
              {loadingCloud ? '読込中...' : `${cloudTests.length}件`}
            </span>
          </div>
          {cloudTests.length === 0 ? (
            <div className="p-5 text-xs text-slate-500">
              まだクラウドに保存されたテストはありません。上のリストのクラウド保存アイコンからバックアップできます。
            </div>
          ) : (
            <div className="divide-y divide-[#EFF3F7]">
              {cloudTests.map((ct) => (
                <div
                  key={ct.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#111827]">{ct.title}</div>
                    <div className="text-slate-500 font-mono-num mt-0.5">
                      中{ct.grade} · {ct.questionCount}問 / {ct.totalPoints}点 ·{' '}
                      {new Date(ct.updatedAtMs).toLocaleString('ja-JP')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onImportJson(ct.doc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-blue-100 rounded cursor-pointer"
                    >
                      <CloudDownload className="w-3.5 h-3.5" />
                      このPCへ復元
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCloud(ct)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      title="クラウドから削除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="bg-[#F8FAFC] border border-[#DCE3EA] rounded-md px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            教育委員会のFirebaseを接続・ログインすると、別の職員PCからも自分のテストをクラウド復元できます。
          </span>
          <button
            type="button"
            onClick={onOpenCityBank}
            className="font-semibold text-[#1E40AF] hover:underline whitespace-nowrap cursor-pointer"
          >
            市内共有・接続手順を開く
          </button>
        </div>
      )}
    </div>
  );
};
