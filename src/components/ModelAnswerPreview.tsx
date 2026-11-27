import React from 'react';
import { TestDocument } from '../types/test';
import { MathRichText } from './MathRichText';
import { ExamDiagram } from './diagrams/ExamDiagram';

interface ModelAnswerPreviewProps {
  doc: TestDocument;
  zoomPercent: number;
}

export const ModelAnswerPreview: React.FC<ModelAnswerPreviewProps> = ({
  doc,
  zoomPercent,
}) => {
  const totalPoints = doc.sections.reduce(
    (sum, sec) => sum + sec.questions.reduce((s, q) => s + q.points, 0),
    0
  );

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
            {/* Teacher Key Header */}
            <div className="border-b-2 border-black pb-3 mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="font-exam-gothic text-[12px] text-neutral-700 mb-0.5">
                  {doc.subtitle}（教師用）
                </div>
                <h1 className="font-exam-gothic font-bold text-[20px] tracking-wider">
                  {doc.title}　模範解答・解説
                </h1>
              </div>
              <div className="text-right font-exam-gothic text-[12.5px] font-mono-num text-neutral-800">
                満点：{totalPoints} 点
              </div>
            </div>

            {doc.sections.length === 0 ? (
              <div className="py-24 text-center text-slate-400 font-sans text-sm">
                問題を追加すると、ここに教師用の模範解答と解説が自動生成されます。
              </div>
            ) : (
              <div className="space-y-6">
                {doc.sections.map((sec, secIdx) => {
                  const secPoints = sec.questions.reduce((s, q) => s + q.points, 0);
                  return (
                    <div key={sec.id} className="break-inside-avoid-page">
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="font-exam-gothic font-bold text-[14.5px]">
                          【問 {secIdx + 1}】
                        </span>
                        <span className="font-exam-gothic text-[11.5px] text-neutral-600 font-mono-num">
                          （計 {secPoints} 点）
                        </span>
                      </div>

                      <table className="w-full border-collapse border border-black text-[13px]">
                        <thead>
                          <tr className="bg-neutral-100 font-exam-gothic text-[11.5px]">
                            <th className="border border-black py-1.5 px-2 w-12 text-center">
                              番号
                            </th>
                            <th className="border border-black py-1.5 px-3 text-left w-[42%]">
                              模範解答
                            </th>
                            <th className="border border-black py-1.5 px-3 text-left">
                              解説・採点ポイント
                            </th>
                            <th className="border border-black py-1.5 px-2 w-24 text-center">
                              配点・観点
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {sec.questions.map((q, qIdx) => (
                            <tr key={q.id} className="align-top">
                              <td className="border border-black py-2 px-2 text-center font-exam-gothic font-bold">
                                ({qIdx + 1})
                              </td>
                              <td className="border border-black py-2 px-3">
                                <div className="font-exam-serif text-[13.5px] text-[#B91C1C] font-medium leading-relaxed">
                                  <MathRichText text={q.answer} />
                                </div>
                                {q.diagram?.kind === 'construction' && (
                                  <div className="mt-2">
                                    <ExamDiagram
                                      spec={q.diagram}
                                      label="作図解答例"
                                      showSolution={true}
                                      diagramId={`key-${q.id}`}
                                    />
                                  </div>
                                )}
                              </td>
                              <td className="border border-black py-2 px-3 font-exam-serif text-[12.5px] text-neutral-800 leading-relaxed">
                                {q.explanation ? (
                                  <MathRichText text={q.explanation} />
                                ) : (
                                  <span className="text-neutral-400">—</span>
                                )}
                              </td>
                              <td className="border border-black py-2 px-2 text-center font-exam-gothic text-[11.5px]">
                                <div className="font-bold font-mono-num">{q.points}点</div>
                                <div className="text-[10.5px] text-neutral-600 mt-0.5">
                                  {q.category === 'knowledge' ? '知識・技能' : '思考・判断'}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="text-center font-exam-serif text-[12.5px] pt-8 text-neutral-700">
            {doc.title}　模範解答・解説
          </div>
        </div>
      </div>
    </div>
  );
};
