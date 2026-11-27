import React from 'react';
import { QuestionItem, TestDocument, TestSection } from '../types/test';
import { MathRichText } from './MathRichText';
import { ExamDiagram } from './diagrams/ExamDiagram';

interface ExamPaperPreviewProps {
  doc: TestDocument;
  showAnswersOverlay: boolean;
  selectedQuestionId: string | null;
  onSelectQuestion: (sectionId: string, questionId: string) => void;
  zoomPercent: number;
}

export const ExamPaperPreview: React.FC<ExamPaperPreviewProps> = ({
  doc,
  showAnswersOverlay,
  selectedQuestionId,
  onSelectQuestion,
  zoomPercent,
}) => {
  const totalPoints = doc.sections.reduce(
    (sum, sec) => sum + sec.questions.reduce((s, q) => s + q.points, 0),
    0
  );

  const isA3 = doc.layout === 'A3_PORTRAIT';
  const paperWidth = isA3 ? 960 : 760;
  const paperMinHeight = isA3 ? 1358 : 1075;
  const scale = zoomPercent / 100;

  const renderSectionBlock = (sec: TestSection, secIndex: number) => {
    // Auto-number figures sequentially within each section (図 1, 図 2, ...) matching attached PDF
    let figCounter = 0;

    return (
      <div key={sec.id} className="mb-8 break-inside-avoid-page">
        <div className="flex items-baseline gap-2.5 mb-4">
          <span className="font-exam-gothic font-bold text-[15px] tracking-wide whitespace-nowrap">
            【問 {secIndex + 1}】
          </span>
          <span className="font-exam-serif text-[14.5px] leading-relaxed">
            <MathRichText text={sec.leadText} />
          </span>
        </div>

        <div className="space-y-6 pl-2">
          {sec.questions.map((q, qIdx) => {
            let autoLabel: string | undefined;
            if (q.diagram) {
              if (q.diagramLabel && q.diagramLabel.trim()) {
                autoLabel = q.diagramLabel.trim();
              } else if (
                q.diagram.kind === 'frequency_table' ||
                q.diagram.kind === 'inverse_table'
              ) {
                autoLabel = '表';
              } else if (q.diagram.kind === 'probability') {
                autoLabel = '';
              } else {
                figCounter += 1;
                autoLabel = `図 ${figCounter}`;
              }
            }

            return (
              <QuestionPreviewRow
                key={q.id}
                question={q}
                index={qIdx}
                isCompactColumn={isA3}
                autoDiagramLabel={autoLabel}
                isSelected={selectedQuestionId === q.id}
                showAnswersOverlay={showAnswersOverlay}
                onClick={() => onSelectQuestion(sec.id, q.id)}
              />
            );
          })}
        </div>
      </div>
    );
  };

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
        {/* Entrance-Exam Style Cover Page (Default ON for A4 Portrait) */}
        {doc.includeCoverPage && (
          <div
            style={{ minHeight: `${paperMinHeight}px` }}
            className="exam-paper print-only-sheet print-page-break bg-white text-black border border-[#CBD5E1] shadow-sm px-14 py-12 mb-8 flex flex-col justify-between"
          >
            <div className="text-center pt-6">
              <p className="font-exam-gothic font-bold text-[22px] tracking-wider mb-4">
                {doc.title}
              </p>
              <p className="font-exam-gothic font-bold text-[17px] tracking-wider mb-8">
                {doc.subtitle}（試験時間 {doc.durationMinutes} 分）
              </p>
              <h1 className="font-exam-gothic font-bold text-[44px] tracking-[0.8em] pl-[0.8em] mb-10">
                数学
              </h1>

              {/* Cover Page Student Identification Box */}
              <div className="max-w-[560px] mx-auto mb-8">
                <table className="w-full border-collapse border border-black text-[14px] font-exam-serif">
                  <tbody>
                    <tr>
                      <td className="border border-black px-3 py-2.5 text-center whitespace-nowrap w-[14%]">
                        {doc.grade} 年
                      </td>
                      <td className="border border-black px-3 py-2.5 text-right whitespace-nowrap w-[14%]">
                        組
                      </td>
                      <td className="border border-black px-3 py-2.5 text-right whitespace-nowrap w-[14%]">
                        番
                      </td>
                      <td className="border border-black px-3 py-2.5 bg-neutral-50 text-center whitespace-nowrap w-[14%] font-exam-gothic text-[13px]">
                        氏　名
                      </td>
                      <td className="border border-black py-2.5 w-[44%]" />
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="border border-black px-10 py-7 text-left max-w-[560px] mx-auto font-exam-serif text-[14.5px] leading-8">
                <p className="text-center font-exam-serif tracking-[0.8em] pl-[0.8em] text-[15px] mb-5">
                  注意
                </p>
                <ol className="space-y-3.5 list-none">
                  <li className="flex gap-3">
                    <span className="font-mono-num">1</span>
                    <span>先生の合図があるまで、問題用紙と解答用紙に手をふれてはいけません。</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono-num">2</span>
                    <span>
                      問題は <strong className="font-exam-gothic">【問 1】</strong> から{' '}
                      <strong className="font-exam-gothic">【問 {doc.sections.length}】</strong>{' '}
                      まであります（満点 {totalPoints} 点）。
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono-num">3</span>
                    <span>
                      解答は、すべて解答用紙の{' '}
                      <span className="inline-block w-14 h-5 border border-black align-middle mx-1" />{' '}
                      の中にかき入れなさい。
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono-num">4</span>
                    <span>
                      分数で答えるときは、指示のない限り、それ以上約分できない分数で答えなさい。また、解答に
                      <svg
                        viewBox="0 0 24 16"
                        aria-label="ルート"
                        className="inline-block w-[1.45em] h-[1.0em] mx-1 -mt-0.5 align-middle"
                      >
                        <path
                          d="M 1.5,9.5 L 4.2,9.5 L 7.4,14.5 L 11.4,2.2 L 22.8,2.2"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      を含む場合は、
                      <svg
                        viewBox="0 0 24 16"
                        aria-label="ルート"
                        className="inline-block w-[1.45em] h-[1.0em] mx-1 -mt-0.5 align-middle"
                      >
                        <path
                          d="M 1.5,9.5 L 4.2,9.5 L 7.4,14.5 L 11.4,2.2 L 22.8,2.2"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      の中を最も小さい自然数にして答えなさい。
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono-num">5</span>
                    <span>計算をしたり、図をかいたりすることが必要なときは、問題用紙のあいているところを使いなさい。</span>
                  </li>
                </ol>
              </div>
            </div>

            <div className="text-center font-exam-serif text-[13px] pt-8">― 1 ―</div>
          </div>
        )}

        {/* Main Exam Question Sheet */}
        <div
          style={{ minHeight: `${paperMinHeight}px` }}
          className="exam-paper print-only-sheet bg-white text-black border border-[#CBD5E1] shadow-sm px-12 py-11 flex flex-col justify-between"
        >
          <div>
            {/* A4 Portrait keeps question pages completely clean (title/name live on the cover page); A3 Portrait renders top header */}
            {isA3 && doc.showStudentHeader && (
              <div className="border-b-2 border-black pb-3.5 mb-7">
                <div className="flex items-end justify-between gap-4 mb-2">
                  <div>
                    <div className="font-exam-gothic font-bold text-[19px] tracking-wide">
                      {doc.title}
                    </div>
                    <div className="font-exam-serif text-[13px] text-neutral-700 mt-0.5">
                      {doc.subtitle}　／　時間 {doc.durationMinutes} 分　／　A3縦（二段組）
                    </div>
                  </div>

                  <table className="border-collapse border border-black text-[13px] font-exam-serif">
                    <tbody>
                      <tr>
                        <td className="border border-black px-3 py-1.5 text-center whitespace-nowrap">
                          {doc.grade} 年
                        </td>
                        <td className="border border-black px-5 py-1.5 text-center whitespace-nowrap">
                          　 組
                        </td>
                        <td className="border border-black px-5 py-1.5 text-center whitespace-nowrap">
                          　 番
                        </td>
                        <td className="border border-black px-3 py-1.5 bg-neutral-50 text-center whitespace-nowrap">
                          氏名
                        </td>
                        <td className="border border-black w-36 py-1.5" />
                        <td className="border border-black px-3 py-1.5 bg-neutral-50 text-center whitespace-nowrap">
                          得点
                        </td>
                        <td className="border border-black w-20 py-1.5 text-right pr-2 font-mono-num text-[12px] text-neutral-500">
                          / {totalPoints}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {doc.sections.length === 0 ? (
              <div className="py-24 text-center text-slate-400 font-sans text-sm">
                左パネルの「大問を追加」または「問題を自動生成」から問題を作成してください。
              </div>
            ) : isA3 ? (
              <div className="grid grid-cols-2 gap-0 relative">
                <div className="pr-7 border-r border-neutral-400">
                  {doc.sections
                    .filter((_, idx) => idx % 2 === 0)
                    .map((sec) => {
                      const originalIdx = doc.sections.findIndex((s) => s.id === sec.id);
                      return renderSectionBlock(sec, originalIdx);
                    })}
                </div>
                <div className="pl-7">
                  {doc.sections
                    .filter((_, idx) => idx % 2 === 1)
                    .map((sec) => {
                      const originalIdx = doc.sections.findIndex((s) => s.id === sec.id);
                      return renderSectionBlock(sec, originalIdx);
                    })}
                </div>
              </div>
            ) : (
              <div>{doc.sections.map((sec, idx) => renderSectionBlock(sec, idx))}</div>
            )}
          </div>

          <div className="text-center font-exam-serif text-[13px] pt-10 text-neutral-800">
            ― {doc.includeCoverPage ? 2 : 1} ―
          </div>
        </div>
      </div>
    </div>
  );
};

interface QuestionPreviewRowProps {
  question: QuestionItem;
  index: number;
  isCompactColumn: boolean;
  autoDiagramLabel?: string;
  isSelected: boolean;
  showAnswersOverlay: boolean;
  onClick: () => void;
}

const QuestionPreviewRow: React.FC<QuestionPreviewRowProps> = ({
  question,
  index,
  isCompactColumn,
  autoDiagramLabel,
  isSelected,
  showAnswersOverlay,
  onClick,
}) => {
  const hasDiagram = Boolean(question.diagram);

  return (
    <div
      onClick={onClick}
      className={`group relative rounded px-2.5 py-2 -mx-2.5 transition-colors cursor-pointer ${
        isSelected
          ? 'bg-blue-50/70 ring-1 ring-[#1E40AF]/40 print:bg-transparent print:ring-0'
          : 'hover:bg-slate-50 print:hover:bg-transparent'
      }`}
    >
      <div className="flex items-start gap-2.5 font-exam-serif text-[14.5px] leading-[1.85]">
        <span className="font-exam-serif whitespace-nowrap shrink-0 mt-[1px]">
          ({index + 1})
        </span>

        <div className="flex-1 min-w-0">
          {/* Split question text (Left) + Diagram (Right) on A4; stacked cleanly on narrow A3 2-column */}
          <div
            className={
              hasDiagram && !isCompactColumn
                ? 'flex items-start justify-between gap-5'
                : 'space-y-3'
            }
          >
            <div className="flex-1 min-w-0">
              <div>
                <MathRichText text={question.prompt} />
              </div>

              {/* Boxed Explanation / Proof Block */}
              {question.boxedBlock && (
                <div className="mt-3 border border-black px-4 py-3 bg-white">
                  {question.boxedBlock.title && (
                    <div className="font-exam-gothic font-bold text-[13.5px] mb-1.5">
                      〔{question.boxedBlock.title}〕
                    </div>
                  )}
                  <div className="font-exam-serif text-[14px] leading-[1.85]">
                    <MathRichText text={question.boxedBlock.content} />
                  </div>
                  {question.boxedBlock.answerAreaLabel && (
                    <div className="mt-2.5 border border-dashed border-neutral-600 min-h-[72px] flex items-center justify-center">
                      <span className="font-exam-gothic font-bold text-[14px]">
                        {question.boxedBlock.answerAreaLabel}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Bracketed Choice List */}
              {question.choices && question.choices.length > 0 && (
                <div className="mt-3 relative px-4 py-2">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0 w-2 border-l border-t border-b border-black"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-0 bottom-0 w-2 border-r border-t border-b border-black"
                  />
                  <div
                    className={
                      question.choicesLayout === 'vertical'
                        ? 'space-y-1.5 text-[14px]'
                        : 'flex flex-wrap items-center gap-x-7 gap-y-2 text-[14px]'
                    }
                  >
                    {question.choices.map((ch) => (
                      <div key={ch.label} className="flex items-baseline gap-2">
                        <span className="font-exam-gothic font-bold shrink-0">{ch.label}</span>
                        <span>
                          <MathRichText text={ch.content} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right-column Diagram (Exam PDF Layout) */}
            {question.diagram && (
              <div className={isCompactColumn ? 'pt-1' : 'shrink-0 max-w-[275px]'}>
                <ExamDiagram
                  spec={question.diagram}
                  label={autoDiagramLabel}
                  showSolution={showAnswersOverlay}
                  diagramId={question.id}
                />
              </div>
            )}
          </div>

          {/* Model Answer Overlay */}
          {showAnswersOverlay && (
            <div className="mt-3 px-3 py-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded text-[13px] font-sans text-[#1E3A8A]">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-bold whitespace-nowrap">【模範解答】</span>
                <span className="font-exam-serif text-black">
                  <MathRichText text={question.answer} />
                </span>
                <span className="ml-auto text-xs text-slate-600 font-mono-num">
                  配点 {question.points}点 ·{' '}
                  {question.category === 'knowledge' ? '知識・技能' : '思考・判断・表現'}
                </span>
              </div>
              {question.explanation && (
                <div className="mt-1 text-xs text-slate-700 leading-relaxed">
                  解説：<MathRichText text={question.explanation} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
