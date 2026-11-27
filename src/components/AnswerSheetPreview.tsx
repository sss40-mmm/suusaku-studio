import React from 'react';
import { QuestionItem, TestDocument } from '../types/test';
import { ExamDiagram } from './diagrams/ExamDiagram';

interface AnswerSheetPreviewProps {
  doc: TestDocument;
  zoomPercent: number;
  showPointsInBoxes?: boolean;
}

export const AnswerSheetPreview: React.FC<AnswerSheetPreviewProps> = ({
  doc,
  zoomPercent,
  showPointsInBoxes = true,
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
            {/* Answer Sheet Header */}
            <div className="border-b-2 border-black pb-3.5 mb-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="font-exam-gothic text-[12px] text-neutral-700 mb-0.5">
                    {doc.subtitle}
                  </div>
                  <h1 className="font-exam-gothic font-bold text-[20px] tracking-wider">
                    {doc.title}　解答用紙
                  </h1>
                </div>

                <table className="border-collapse border border-black text-[13px] font-exam-serif">
                  <tbody>
                    <tr>
                      <td className="border border-black px-2.5 py-2 text-center whitespace-nowrap">
                        {doc.grade} 年
                      </td>
                      <td className="border border-black px-4 py-2 text-right whitespace-nowrap">
                        組
                      </td>
                      <td className="border border-black px-4 py-2 text-right whitespace-nowrap">
                        番
                      </td>
                      <td className="border border-black px-2.5 py-2 bg-neutral-50 text-center whitespace-nowrap font-exam-gothic text-[12px]">
                        氏名
                      </td>
                      <td className="border border-black w-36 py-2" />
                      <td className="border border-black px-2.5 py-2 bg-neutral-50 text-center whitespace-nowrap font-exam-gothic text-[12px]">
                        得点
                      </td>
                      <td className="border border-black w-20 py-2 text-right pr-2 font-mono-num text-[12px] text-neutral-500">
                        / {totalPoints}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {doc.sections.length === 0 ? (
              <div className="py-24 text-center text-slate-400 font-sans text-sm">
                問題を追加すると、ここに生徒用解答用紙が自動で作成されます。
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
                        {showPointsInBoxes && (
                          <span className="font-exam-gothic text-[11.5px] text-neutral-600 font-mono-num">
                            （計 {secPoints} 点）
                          </span>
                        )}
                      </div>

                      <SectionAnswerGrid
                        questions={sec.questions}
                        showPointsInBoxes={showPointsInBoxes}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="text-center font-exam-serif text-[12.5px] pt-8 text-neutral-700">
            {doc.title}　解答用紙
          </div>
        </div>
      </div>
    </div>
  );
};

interface SectionAnswerGridProps {
  questions: QuestionItem[];
  showPointsInBoxes: boolean;
}

const SectionAnswerGrid: React.FC<SectionAnswerGridProps> = ({
  questions,
  showPointsInBoxes,
}) => {
  // Group questions into rows cleanly: small/medium sit side-by-side; large/proof/construction span full width
  return (
    <div className="grid grid-cols-12 border-t border-l border-black">
      {questions.map((q, qIdx) => {
        const colSpan =
          q.answerBoxSize === 'proof' ||
          q.answerBoxSize === 'large' ||
          q.answerBoxSize === 'construction'
            ? 'col-span-12'
            : q.answerBoxSize === 'medium'
            ? 'col-span-6'
            : 'col-span-4';

        return (
          <div
            key={q.id}
            className={`${colSpan} border-r border-b border-black flex flex-col bg-white`}
          >
            {/* Cell header strip */}
            <div className="flex items-center justify-between px-2.5 py-1 bg-neutral-50 border-b border-neutral-400 text-[12px] font-exam-gothic">
              <span className="font-bold">({qIdx + 1})</span>
              {showPointsInBoxes && (
                <span className="text-[10.5px] text-neutral-600 font-mono-num">
                  {q.points}点
                </span>
              )}
            </div>

            {/* Answer writing region */}
            {q.answerBoxSize === 'construction' && q.diagram?.kind === 'construction' ? (
              <div className="p-3 min-h-[168px] flex items-center justify-between gap-4">
                <div className="text-[11px] font-exam-serif text-neutral-600 self-start">
                  ※作図に用いた線は消さないこと
                </div>
                <div className="mx-auto">
                  <ExamDiagram
                    spec={q.diagram}
                    label=""
                    showSolution={false}
                    diagramId={`ans-${q.id}`}
                  />
                </div>
              </div>
            ) : q.answerBoxSize === 'proof' ? (
              <div className="px-4 py-3 min-h-[175px] flex flex-col justify-between">
                {[0, 1, 2, 3, 4, 5].map((line) => (
                  <div
                    key={line}
                    className="h-6 border-b border-dashed border-neutral-300"
                  />
                ))}
              </div>
            ) : q.answerBoxSize === 'large' ? (
              <div className="p-3 min-h-[92px]" />
            ) : q.answerBoxSize === 'medium' ? (
              <div className="p-3 min-h-[60px] flex items-end justify-end">
                {q.recipeId === 'g2_simultaneous_eq' && (
                  <span className="font-exam-serif text-[13px] text-neutral-700 tracking-wide">
                    <span className="italic mr-8">x =</span>
                    <span className="italic mr-8">,　y =</span>
                  </span>
                )}
              </div>
            ) : (
              <div className="p-2.5 min-h-[50px]" />
            )}
          </div>
        );
      })}
    </div>
  );
};
