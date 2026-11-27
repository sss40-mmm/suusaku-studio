import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

interface RoadmapGuideViewProps {
  onGoToStudio: () => void;
}

const STEPS = [
  {
    num: 1,
    status: 'done' as const,
    title: 'Step 1：テスト作成の土台・数式エンジン・A4縦 / A3縦プレビュー',
    desc: '入試PDFに忠実なA4縦と定期テスト向けA3縦の切替、方程式・連立方程式・二次方程式・ルートの自動生成＆ボタン式数式入力、穴埋め枠・選択肢・説明枠まで完成しました。',
    check: '',
  },
  {
    num: 2,
    status: 'done' as const,
    title: 'Step 2：統計図表・関数グラフ・平面図形・作図・証明・空間図形',
    desc: '箱ひげ図・ヒストグラム・度数分布表（網掛け消去対応）・円グラフ・確率イラスト、比例/反比例/一次/二次関数グラフ、角度・作図（コンパス解答図付き）・証明図形・三平方・空間図形（立方体・直方体・円錐・錐・球）が完成しました。',
    check: '',
  },
  {
    num: 3,
    status: 'done' as const,
    title: 'Step 3：「とにかく楽する」30秒自動生成＆4点セット＆追試B版',
    desc: '学年・単元を選ぶだけで100点満点テストを自動生成し、問題用紙・生徒用解答用紙・教師用模範解答・観点別配点集計表の4点セット同時切替、100点自動配点調整、追試B版の1クリック生成が完成しました。',
    check: '',
  },
  {
    num: 4,
    status: 'done' as const,
    title: 'Step 4：ズレないWord（.docx）ダウンロード＆印刷前自動チェック',
    desc: '数式はWord上で直接編集できるOMML形式、図表は300dpi高精細画像＋固定枠（表はWordネイティブ表）でレイアウトズレを防止し、4点セット一括ZIP・個別.docx出力と印刷前自動チェックが完成しました。',
    check: '',
  },
  {
    num: 5,
    status: 'done' as const,
    title: 'Step 5：Firebase接続・市内教員クラウド共有＆バックアップ',
    desc: 'Firebase（Googleログイン＋Cloud Firestore）を接続し、個人情報分離済みのセキュリティルールのもとで、市内共有問題バンクへの投稿・1クリック取込と、個人テストのクラウドバックアップが使えるようになりました。',
    check: '確認ポイント：上部の「市内共有」タブからGoogleログインすると、共有問題バンクとマイテストのクラウド同期をすぐにご利用いただけます。',
  },
];

export const RoadmapGuideView: React.FC<RoadmapGuideViewProps> = ({ onGoToStudio }) => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#DCE3EA]">
        <div>
          <h1 className="text-xl font-bold text-[#111827]">
            スモールステップ作成ガイド（全5ステップ完了）
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Step 1〜5まですべての機能が完成しました。気になる点があればいつでも調整できます。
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

      <div className="bg-white border border-[#DCE3EA] rounded-md divide-y divide-[#EFF3F7]">
        {STEPS.map((step) => (
          <div key={step.num} className="p-5 flex items-start gap-4">
            <div className="mt-0.5 shrink-0">
              {step.status === 'done' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300" />
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-[#111827]">{step.title}</h2>
                <span className="text-xs font-medium text-slate-500">
                  {step.status === 'done'
                    ? '· 完了'
                    : step.status === 'next'
                    ? '· 次のステップ'
                    : '· 予定'}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              {step.check && (
                <p className="text-xs font-semibold text-[#1E40AF] pt-1">{step.check}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
