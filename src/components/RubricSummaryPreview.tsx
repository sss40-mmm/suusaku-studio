import React, { useMemo } from 'react';
import { TestDocument } from '../types/test';

interface RubricSummaryPreviewProps {
  doc: TestDocument;
  zoomPercent: number;
}

const DIFFICULTY_LABEL: Record<string, string> = {
  basic: '基礎',
  standard: '標準',
  advanced: '応用',
};

export const RubricSummaryPreview: React.FC<RubricSummaryPreviewProps> = ({
  doc,
  zoomPercent,
}) => {
  const summary = useMemo(() => {
    let total = 0;
    let knowledge = 0;
    let thinking = 0;
    let basic = 0;
    let standard = 0;
    let advanced = 0;
    let count = 0;
    const unitMap = new Map<string, { knowledge: number; thinking: number; count: number }>();

    for (const sec of doc.sections) {
      for (const q of sec.questions) {
        count++;
        total += q.points;
        if (q.category === 'knowledge') knowledge += q.points;
        else thinking += q.points;

        if (q.difficulty === 'basic') basic += q.points;
        else if (q.difficulty === 'standard') standard += q.points;
        else advanced += q.points;

        const cur = unitMap.get(q.unitName) ?? { knowledge: 0, thinking: 0, count: 0 };
        cur.count++;
        if (q.category === 'knowledge') cur.knowledge += q.points;
        else cur.thinking += q.points;
        unitMap.set(q.unitName, cur);
      }
    }

    const pct = (val: number) => (total > 0 ? Math.round((val / total) * 100) : 0);

    return {
      total,
      knowledge,
      thinking,
      basic,
      standard,
      advanced,
      count,
      knowledgePct: pct(knowledge),
      thinkingPct: pct(thinking),
      basicPct: pct(basic),
      standardPct: pct(standard),
      advancedPct: pct(advanced),
      units: Array.from(unitMap.entries()),
    };
  }, [doc]);

  const paperWidth = 760;
  const paperMinHeight = 1075;
  const scale = zoomPercent / 100;

  return (
    <div className="flex flex-col items-center gap-8 pb-16">
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          width: `${paperWidth}px`,
        }}
        className="transition-transform duration-150 ease-out"
      >
        <div
          style={{ minHeight: `${paperMinHeight}px` }}
          className="exam-paper print-only-sheet bg-white text-black border border-[#CBD5E1] shadow-sm px-11 py-10 flex flex-col justify-between"
        >
          <div>
            {/* Header */}
            <div className="border-b-2 border-black pb-3 mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="font-exam-gothic text-[12px] text-neutral-700 mb-0.5">
                  {doc.subtitle}　／　試験時間 {doc.durationMinutes} 分
                </div>
                <h1 className="font-exam-gothic font-bold text-[19px] tracking-wide">
                  {doc.title}　観点別配点・出題集計表
                </h1>
              </div>
              <div className="text-right font-exam-gothic text-[12px] font-mono-num">
                全 {summary.count} 問　／　合計 {summary.total} 点
              </div>
            </div>

            {/* 2-Perspective & Difficulty Summary Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6 font-exam-gothic">
              <div className="border border-black p-3.5">
                <div className="text-[12px] font-bold mb-2 border-b border-neutral-300 pb-1">
                  評価の観点別 配点内訳
                </div>
                <div className="space-y-2 text-[12.5px] font-mono-num">
                  <div className="flex items-center justify-between">
                    <span>知識・技能</span>
                    <span>
                      <strong>{summary.knowledge}点</strong>（{summary.knowledgePct}%）
                    </span>
                  </div>
                  <div className="h-2 bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-[#1E40AF]"
                      style={{ width: `${summary.knowledgePct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span>思考・判断・表現</span>
                    <span>
                      <strong>{summary.thinking}点</strong>（{summary.thinkingPct}%）
                    </span>
                  </div>
                  <div className="h-2 bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full bg-emerald-700"
                      style={{ width: `${summary.thinkingPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="border border-black p-3.5">
                <div className="text-[12px] font-bold mb-2 border-b border-neutral-300 pb-1">
                  難易度別 配点バランス
                </div>
                <table className="w-full text-[12px] font-mono-num">
                  <tbody>
                    <tr className="border-b border-neutral-200">
                      <td className="py-1.5">基礎（定着確認）</td>
                      <td className="py-1.5 text-right font-bold">{summary.basic}点</td>
                      <td className="py-1.5 text-right text-neutral-600 w-14">
                        {summary.basicPct}%
                      </td>
                    </tr>
                    <tr className="border-b border-neutral-200">
                      <td className="py-1.5">標準（定期テスト標準）</td>
                      <td className="py-1.5 text-right font-bold">{summary.standard}点</td>
                      <td className="py-1.5 text-right text-neutral-600">
                        {summary.standardPct}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5">応用（思考・入試レベル）</td>
                      <td className="py-1.5 text-right font-bold">{summary.advanced}点</td>
                      <td className="py-1.5 text-right text-neutral-600">
                        {summary.advancedPct}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Unit Summary Table */}
            <div className="mb-6">
              <h2 className="font-exam-gothic font-bold text-[13px] mb-2">
                1. 単元別 集計
              </h2>
              <table className="w-full border-collapse border border-black text-[12px] font-exam-gothic font-mono-num">
                <thead>
                  <tr className="bg-neutral-100">
                    <th className="border border-black py-1.5 px-3 text-left">単元名</th>
                    <th className="border border-black py-1.5 px-2 text-center w-16">問数</th>
                    <th className="border border-black py-1.5 px-2 text-right w-24">知識・技能</th>
                    <th className="border border-black py-1.5 px-2 text-right w-28">
                      思考・判断・表現
                    </th>
                    <th className="border border-black py-1.5 px-2 text-right w-20">小計</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.units.map(([unit, info]) => (
                    <tr key={unit}>
                      <td className="border border-black py-1.5 px-3">{unit}</td>
                      <td className="border border-black py-1.5 px-2 text-center">{info.count}</td>
                      <td className="border border-black py-1.5 px-2 text-right">
                        {info.knowledge}点
                      </td>
                      <td className="border border-black py-1.5 px-2 text-right">
                        {info.thinking}点
                      </td>
                      <td className="border border-black py-1.5 px-2 text-right font-bold">
                        {info.knowledge + info.thinking}点
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-neutral-50 font-bold">
                    <td className="border border-black py-1.5 px-3">合計</td>
                    <td className="border border-black py-1.5 px-2 text-center">
                      {summary.count}
                    </td>
                    <td className="border border-black py-1.5 px-2 text-right">
                      {summary.knowledge}点
                    </td>
                    <td className="border border-black py-1.5 px-2 text-right">
                      {summary.thinking}点
                    </td>
                    <td className="border border-black py-1.5 px-2 text-right">
                      {summary.total}点
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Itemized Question Table */}
            <div>
              <h2 className="font-exam-gothic font-bold text-[13px] mb-2">
                2. 小問別 配点・観点一覧
              </h2>
              <table className="w-full border-collapse border border-black text-[12px] font-exam-gothic font-mono-num">
                <thead>
                  <tr className="bg-neutral-100">
                    <th className="border border-black py-1.5 px-2 text-center w-20">大問</th>
                    <th className="border border-black py-1.5 px-2 text-center w-14">小問</th>
                    <th className="border border-black py-1.5 px-2 text-center w-14">学年</th>
                    <th className="border border-black py-1.5 px-3 text-left">出題単元</th>
                    <th className="border border-black py-1.5 px-2 text-center w-28">観点</th>
                    <th className="border border-black py-1.5 px-2 text-center w-16">難易度</th>
                    <th className="border border-black py-1.5 px-2 text-right w-16">配点</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.sections.map((sec, secIdx) =>
                    sec.questions.map((q, qIdx) => (
                      <tr key={q.id}>
                        {qIdx === 0 && (
                          <td
                            rowSpan={sec.questions.length}
                            className="border border-black py-1.5 px-2 text-center font-bold bg-neutral-50/60"
                          >
                            【問 {secIdx + 1}】
                          </td>
                        )}
                        <td className="border border-black py-1.5 px-2 text-center">({qIdx + 1})</td>
                        <td className="border border-black py-1.5 px-2 text-center">中{q.grade}</td>
                        <td className="border border-black py-1.5 px-3">{q.unitName}</td>
                        <td className="border border-black py-1.5 px-2 text-center">
                          {q.category === 'knowledge' ? '知識・技能' : '思考・判断・表現'}
                        </td>
                        <td className="border border-black py-1.5 px-2 text-center">
                          {DIFFICULTY_LABEL[q.difficulty] ?? q.difficulty}
                        </td>
                        <td className="border border-black py-1.5 px-2 text-right font-bold">
                          {q.points}点
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-center font-exam-serif text-[12px] pt-8 text-neutral-700">
            {doc.title}　観点別配点・出題集計表
          </div>
        </div>
      </div>
    </div>
  );
};
