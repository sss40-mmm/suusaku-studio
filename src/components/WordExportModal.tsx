import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BarChart3,
  BookCheck,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Info,
  Loader2,
  Printer,
  Scale,
  X,
} from 'lucide-react';
import { TestDocument } from '../types/test';
import { runPreExportChecks } from '../utils/preExportChecker';
import { exportAllFourAsZip, exportSingleDocx } from '../utils/wordExporter';

interface WordExportModalProps {
  isOpen: boolean;
  doc: TestDocument;
  onClose: () => void;
  onAutoBalance100: () => void;
  onDirectPrint: () => void;
  onNotify: (msg: string) => void;
}

type ExportJob = null | 'zip' | 'paper' | 'answer_sheet' | 'model_answer' | 'rubric';

export const WordExportModal: React.FC<WordExportModalProps> = ({
  isOpen,
  doc,
  onClose,
  onAutoBalance100,
  onDirectPrint,
  onNotify,
}) => {
  const [busyJob, setBusyJob] = useState<ExportJob>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const issues = useMemo(() => runPreExportChecks(doc), [doc]);
  const hasBlockingError = issues.some((i) => i.severity === 'error');

  if (!isOpen) return null;

  const handleExportZip = async () => {
    setErrorText(null);
    setBusyJob('zip');
    try {
      await exportAllFourAsZip(doc);
      onNotify('Word 4点セット（ZIP）をダウンロードしました');
    } catch {
      setErrorText('Wordファイルの生成中にエラーが発生しました。もう一度お試しください。');
    } finally {
      setBusyJob(null);
    }
  };

  const handleExportSingle = async (
    target: 'paper' | 'answer_sheet' | 'model_answer' | 'rubric',
    label: string
  ) => {
    setErrorText(null);
    setBusyJob(target);
    try {
      await exportSingleDocx(doc, target);
      onNotify(`「${label}.docx」をダウンロードしました`);
    } catch {
      setErrorText('Wordファイルの生成中にエラーが発生しました。もう一度お試しください。');
    } finally {
      setBusyJob(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="bg-white border border-[#DCE3EA] rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#DCE3EA] bg-[#F8FAFC] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111827]">
              Word（.docx）出力・印刷前チェック
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              数式はWord上で編集可能な数式形式、図表は300dpi高精細画像＋固定枠でズレずに書き出します。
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
          {/* 1. Pre-Export Auto-Check */}
          <section className="space-y-2.5">
            <div className="text-xs font-bold text-slate-600">
              1. 出力前の自動ミス防止チェック
            </div>

            {issues.length === 0 ? (
              <div className="flex items-center gap-2.5 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">
                  すべてのチェックをクリアしました（配点・問題文・解答・図表に問題なし）
                </span>
              </div>
            ) : (
              <div className="border border-[#DCE3EA] rounded-md divide-y divide-[#EFF3F7] bg-[#FAFBFC]">
                {issues.map((item) => (
                  <div
                    key={item.id}
                    className="px-3.5 py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {item.severity === 'error' ? (
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      ) : item.severity === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#111827]">{item.title}</div>
                        <div className="text-[11.5px] text-slate-600 mt-0.5">{item.detail}</div>
                      </div>
                    </div>

                    {item.canAutoFixPoints && (
                      <button
                        type="button"
                        onClick={onAutoBalance100}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1E40AF] bg-[#EFF6FF] hover:bg-blue-100 border border-[#BFDBFE] rounded shrink-0 cursor-pointer whitespace-nowrap"
                      >
                        <Scale className="w-3 h-3" />
                        100点に自動調整
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {errorText && (
            <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-800">
              {errorText}
            </div>
          )}

          {/* 2. 4-Piece Bundle Download */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                2. Word（.docx）ダウンロード
              </span>
              <span className="text-[11.5px] text-slate-500">
                現在の用紙設定：{doc.layout === 'A3_PORTRAIT' ? 'A3縦（二段組）' : 'A4縦（表紙つき入試形式）'}
              </span>
            </div>

            <button
              type="button"
              disabled={hasBlockingError || busyJob !== null}
              onClick={handleExportZip}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] disabled:opacity-45 rounded-md transition-colors cursor-pointer"
            >
              {busyJob === 'zip' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  300dpi図表と4点セットを作成中...
                </>
              ) : (
                <>
                  <Archive className="w-4 h-4" />
                  Word 4点セットをまとめてZIPダウンロード（おすすめ）
                </>
              )}
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {(
                [
                  {
                    id: 'paper',
                    label: '問題用紙',
                    desc:
                      doc.layout === 'A3_PORTRAIT'
                        ? 'A3縦2段組 · 固定枠レイアウト'
                        : 'A4縦 · 表紙＋問題ページ',
                    icon: FileText,
                  },
                  {
                    id: 'answer_sheet',
                    label: '生徒用解答用紙',
                    desc: '氏名欄・作図下図・証明罫線つき',
                    icon: ClipboardList,
                  },
                  {
                    id: 'model_answer',
                    label: '教師用模範解答',
                    desc: '赤字解答・解説・作図青線つき',
                    icon: BookCheck,
                  },
                  {
                    id: 'rubric',
                    label: '観点・配点集計表',
                    desc: '管理職提出用・観点＆難易度集計',
                    icon: BarChart3,
                  },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isBusy = busyJob === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={hasBlockingError || busyJob !== null}
                    onClick={() => handleExportSingle(item.id, item.label)}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-left bg-white hover:bg-[#F8FAFC] disabled:opacity-45 border border-[#CBD5E1] rounded-md transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 text-[#1E40AF] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#111827] truncate">
                          {item.label}.docx
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                      </div>
                    </div>
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 text-[#1E40AF] animate-spin shrink-0" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#DCE3EA] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDirectPrint();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-[#CBD5E1] hover:bg-slate-100 rounded cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Wordを経由せずそのまま印刷 / PDF保存
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
