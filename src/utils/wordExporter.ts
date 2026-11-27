import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Math as DocxMath,
  MathRadical,
  MathRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import JSZip from 'jszip';
import {
  DiagramSpec,
  FrequencyTableDiagram,
  InverseTableDiagram,
  QuestionItem,
  TestDocument,
} from '../types/test';
import {
  buildDocxRichChildren,
  EXAM_FONT_GOTHIC,
  EXAM_FONT_SERIF,
} from './latexToDocxMath';
import { captureDiagramAsPng } from './svgCapture';

// Twips conversion: 1 mm ≈ 56.6929 twips
const mm = (val: number) => Math.round(val * 56.6929);

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
} as const;

const THIN_BLACK_BORDER = {
  top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  right: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
} as const;

const CELL_MARGIN_SM = {
  top: 70,
  bottom: 70,
  left: 110,
  right: 110,
};

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '_').trim() || 'suusaku_test';
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Builds native sharp Microsoft Word table for Frequency Distribution Table diagrams
 * (including 2-group comparison, relative frequency, and hatched/erased masked rows).
 */
function buildFrequencyWordTable(spec: FrequencyTableDiagram): Table {
  const hasB = Boolean(spec.groupBLabel && spec.freqB);
  const showRel = Boolean(spec.showRelativeFreq && !hasB);
  const totalA = spec.freqA.reduce((s, v) => s + v, 0);
  const totalB = (spec.freqB ?? []).reduce((s, v) => s + v, 0);
  const masked = new Set(spec.maskedRows ?? []);

  const headerCells: TableCell[] = [
    new TableCell({
      shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
      borders: THIN_BLACK_BORDER,
      margins: CELL_MARGIN_SM,
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `階級（${spec.unit}）`,
              font: EXAM_FONT_GOTHIC,
              size: 17,
              bold: true,
            }),
          ],
        }),
      ],
    }),
    new TableCell({
      shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
      borders: THIN_BLACK_BORDER,
      margins: CELL_MARGIN_SM,
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: hasB ? `${spec.groupALabel}` : '度数（人）',
              font: EXAM_FONT_GOTHIC,
              size: 17,
              bold: true,
            }),
          ],
        }),
      ],
    }),
  ];

  if (hasB) {
    headerCells.push(
      new TableCell({
        shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
        borders: THIN_BLACK_BORDER,
        margins: CELL_MARGIN_SM,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: spec.groupBLabel ?? 'B組',
                font: EXAM_FONT_GOTHIC,
                size: 17,
                bold: true,
              }),
            ],
          }),
        ],
      })
    );
  } else if (showRel) {
    headerCells.push(
      new TableCell({
        shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
        borders: THIN_BLACK_BORDER,
        margins: CELL_MARGIN_SM,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: '相対度数',
                font: EXAM_FONT_GOTHIC,
                size: 17,
                bold: true,
              }),
            ],
          }),
        ],
      })
    );
  }

  const rows: TableRow[] = [new TableRow({ children: headerCells })];

  spec.freqA.forEach((fA, idx) => {
    const low = spec.classStart + idx * spec.classWidth;
    const high = low + spec.classWidth;
    const rangeLabel = idx === 0 ? `${low}以上〜${high}未満` : `${low} 〜 ${high}`;
    const isMasked = masked.has(idx);

    const cells: TableCell[] = [
      new TableCell({
        borders: THIN_BLACK_BORDER,
        margins: CELL_MARGIN_SM,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: rangeLabel, font: EXAM_FONT_SERIF, size: 17 })],
          }),
        ],
      }),
      new TableCell({
        borders: THIN_BLACK_BORDER,
        margins: CELL_MARGIN_SM,
        shading: isMasked ? { fill: 'D1D5DB', type: ShadingType.DIAGONAL_STRIPE } : undefined,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: isMasked ? '　' : String(fA),
                font: EXAM_FONT_SERIF,
                size: 17,
              }),
            ],
          }),
        ],
      }),
    ];

    if (hasB) {
      const fB = spec.freqB?.[idx] ?? 0;
      cells.push(
        new TableCell({
          borders: THIN_BLACK_BORDER,
          margins: CELL_MARGIN_SM,
          shading: isMasked ? { fill: 'D1D5DB', type: ShadingType.DIAGONAL_STRIPE } : undefined,
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: isMasked ? '　' : String(fB),
                  font: EXAM_FONT_SERIF,
                  size: 17,
                }),
              ],
            }),
          ],
        })
      );
    } else if (showRel) {
      const rel = totalA > 0 ? (fA / totalA).toFixed(2) : '0.00';
      cells.push(
        new TableCell({
          borders: THIN_BLACK_BORDER,
          margins: CELL_MARGIN_SM,
          shading: isMasked ? { fill: 'D1D5DB', type: ShadingType.DIAGONAL_STRIPE } : undefined,
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: isMasked ? '　' : rel,
                  font: EXAM_FONT_SERIF,
                  size: 17,
                }),
              ],
            }),
          ],
        })
      );
    }

    rows.push(new TableRow({ children: cells }));
  });

  // Total row
  const totalCells: TableCell[] = [
    new TableCell({
      borders: THIN_BLACK_BORDER,
      margins: CELL_MARGIN_SM,
      shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: '計', font: EXAM_FONT_GOTHIC, size: 17, bold: true })],
        }),
      ],
    }),
    new TableCell({
      borders: THIN_BLACK_BORDER,
      margins: CELL_MARGIN_SM,
      shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: String(totalA), font: EXAM_FONT_GOTHIC, size: 17, bold: true }),
          ],
        }),
      ],
    }),
  ];

  if (hasB) {
    totalCells.push(
      new TableCell({
        borders: THIN_BLACK_BORDER,
        margins: CELL_MARGIN_SM,
        shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: String(totalB), font: EXAM_FONT_GOTHIC, size: 17, bold: true }),
            ],
          }),
        ],
      })
    );
  } else if (showRel) {
    totalCells.push(
      new TableCell({
        borders: THIN_BLACK_BORDER,
        margins: CELL_MARGIN_SM,
        shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: '1.00', font: EXAM_FONT_GOTHIC, size: 17, bold: true })],
          }),
        ],
      })
    );
  }

  rows.push(new TableRow({ children: totalCells }));

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.AUTOFIT,
    rows,
  });
}

/**
 * Builds native Microsoft Word table for Inverse Proportion Table diagrams (x / y with blank cell).
 */
function buildInverseWordTable(spec: InverseTableDiagram): Table {
  const makeCell = (text: string, isHeader = false, isBlank = false) =>
    new TableCell({
      borders: THIN_BLACK_BORDER,
      margins: { top: 60, bottom: 60, left: 70, right: 70 },
      shading: isHeader ? { fill: 'F3F4F6', type: ShadingType.CLEAR } : undefined,
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: isBlank ? `［${text}］` : text,
              font: isHeader || isBlank ? EXAM_FONT_GOTHIC : EXAM_FONT_SERIF,
              size: 18,
              bold: isHeader || isBlank,
            }),
          ],
        }),
      ],
    });

  const xCells = [
    makeCell('x', true),
    makeCell('…'),
    ...spec.xValues.map((x) => makeCell(String(x))),
    makeCell('…'),
  ];
  const yCells = [
    makeCell('y', true),
    makeCell('…'),
    ...spec.xValues.map((x, idx) => {
      if (x === 0) return makeCell('×');
      if (idx === spec.blankIndex) return makeCell(spec.blankLabel || 'い', false, true);
      const val = spec.k / x;
      return makeCell(Number.isInteger(val) ? String(val) : val.toFixed(1));
    }),
    makeCell('…'),
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: xCells }), new TableRow({ children: yCells })],
  });
}

async function buildDiagramWordBlocks(
  spec: DiagramSpec,
  label: string | undefined,
  showSolution: boolean,
  maxWidthPx: number
): Promise<Array<Paragraph | Table>> {
  const blocks: Array<Paragraph | Table> = [];

  if (label) {
    blocks.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: label,
            font: EXAM_FONT_GOTHIC,
            size: 18,
            bold: true,
          }),
        ],
      })
    );
  }

  if (spec.kind === 'frequency_table') {
    blocks.push(buildFrequencyWordTable(spec));
    return blocks;
  }
  if (spec.kind === 'inverse_table') {
    blocks.push(buildInverseWordTable(spec));
    return blocks;
  }

  const captured = await captureDiagramAsPng(spec, label, showSolution);
  if (captured) {
    const scale = Math.min(1, maxWidthPx / captured.widthPx);
    const outW = Math.round(captured.widthPx * scale);
    const outH = Math.round(captured.heightPx * scale);

    blocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [
          new ImageRun({
            type: 'png',
            data: captured.data,
            transformation: { width: outW, height: outH },
          }),
        ],
      })
    );
  }

  return blocks;
}

function buildQuestionLeftContent(q: QuestionItem, qIdx: number): Array<Paragraph | Table> {
  const items: Array<Paragraph | Table> = [];

  items.push(
    new Paragraph({
      spacing: { after: 120, line: 340 },
      children: [
        new TextRun({
          text: `(${qIdx + 1})　`,
          font: EXAM_FONT_SERIF,
          size: 21,
        }),
        ...buildDocxRichChildren(q.prompt, { fontSizeHalfPt: 21 }),
      ],
    })
  );

  // Boxed Explanation / Proof Block
  if (q.boxedBlock) {
    const boxParagraphs: Paragraph[] = [];
    if (q.boxedBlock.title) {
      boxParagraphs.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: `〔${q.boxedBlock.title}〕`,
              font: EXAM_FONT_GOTHIC,
              size: 20,
              bold: true,
            }),
          ],
        })
      );
    }
    boxParagraphs.push(
      new Paragraph({
        spacing: { after: q.boxedBlock.answerAreaLabel ? 120 : 40, line: 320 },
        children: buildDocxRichChildren(q.boxedBlock.content, { fontSizeHalfPt: 20 }),
      })
    );
    if (q.boxedBlock.answerAreaLabel) {
      boxParagraphs.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 200, after: 200 },
          border: {
            top: { style: BorderStyle.DASHED, size: 4, color: '666666' },
            bottom: { style: BorderStyle.DASHED, size: 4, color: '666666' },
            left: { style: BorderStyle.DASHED, size: 4, color: '666666' },
            right: { style: BorderStyle.DASHED, size: 4, color: '666666' },
          },
          children: [
            new TextRun({
              text: q.boxedBlock.answerAreaLabel,
              font: EXAM_FONT_GOTHIC,
              size: 21,
              bold: true,
            }),
          ],
        })
      );
    }

    items.push(
      new Table({
        width: { size: 96, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: THIN_BLACK_BORDER,
                margins: { top: 120, bottom: 120, left: 180, right: 180 },
                children: boxParagraphs,
              }),
            ],
          }),
        ],
      })
    );
    items.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
  }

  // Choice List (ア〜エ)
  if (q.choices && q.choices.length > 0) {
    if (q.choicesLayout === 'vertical') {
      q.choices.forEach((ch) => {
        items.push(
          new Paragraph({
            indent: { left: 360 },
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `${ch.label}　`,
                font: EXAM_FONT_GOTHIC,
                size: 20,
                bold: true,
              }),
              ...buildDocxRichChildren(ch.content, { fontSizeHalfPt: 20 }),
            ],
          })
        );
      });
    } else {
      const inlineRuns: Array<TextRun | DocxMath> = [];
      q.choices.forEach((ch, idx) => {
        if (idx > 0) {
          inlineRuns.push(new TextRun({ text: '　　　', font: EXAM_FONT_SERIF, size: 20 }));
        }
        inlineRuns.push(
          new TextRun({
            text: `${ch.label} `,
            font: EXAM_FONT_GOTHIC,
            size: 20,
            bold: true,
          })
        );
        const chChildren = buildDocxRichChildren(ch.content, { fontSizeHalfPt: 20 });
        chChildren.forEach((c) => inlineRuns.push(c as TextRun | DocxMath));
      });
      items.push(
        new Paragraph({
          indent: { left: 360 },
          spacing: { after: 100 },
          children: inlineRuns,
        })
      );
    }
  }

  return items;
}

/**
 * 1. Generate Question Paper (.docx)
 * - A4 Portrait: Dedicated Entrance-Exam Cover Page (title, student box, boxed instructions) + clean Question Pages with zero headers and borderless 2-col layout tables for diagrams.
 * - A3 Portrait: 2-column regular exam layout with top title & student name/score box.
 */
export async function generateQuestionPaperDocx(doc: TestDocument): Promise<Blob> {
  const isA3 = doc.layout === 'A3_PORTRAIT';
  const totalPoints = doc.sections.reduce(
    (sum, sec) => sum + sec.questions.reduce((s, q) => s + q.points, 0),
    0
  );

  const pageSize = isA3
    ? { width: mm(297), height: mm(420) }
    : { width: mm(210), height: mm(297) };

  const sectionsConfig: Array<{
    properties: Record<string, unknown>;
    children: Array<Paragraph | Table>;
  }> = [];

  // A4 Entrance-Exam Cover Page
  if (!isA3 && doc.includeCoverPage) {
    const coverChildren: Array<Paragraph | Table> = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 600, after: 240 },
        children: [
          new TextRun({
            text: doc.title,
            font: EXAM_FONT_GOTHIC,
            size: 36,
            bold: true,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
        children: [
          new TextRun({
            text: `${doc.subtitle}（試験時間 ${doc.durationMinutes} 分）`,
            font: EXAM_FONT_GOTHIC,
            size: 28,
            bold: true,
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 560 },
        children: [
          new TextRun({
            text: '数　　　学',
            font: EXAM_FONT_GOTHIC,
            size: 72,
            bold: true,
          }),
        ],
      }),
      // Cover page student name/class table
      new Table({
        alignment: AlignmentType.CENTER,
        width: { size: 86, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: THIN_BLACK_BORDER,
                width: { size: 14, type: WidthType.PERCENTAGE },
                margins: { top: 120, bottom: 120, left: 100, right: 100 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: `${doc.grade} 年`, font: EXAM_FONT_SERIF, size: 22 }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                borders: THIN_BLACK_BORDER,
                width: { size: 14, type: WidthType.PERCENTAGE },
                margins: { top: 120, bottom: 120, left: 100, right: 100 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [new TextRun({ text: '組', font: EXAM_FONT_SERIF, size: 22 })],
                  }),
                ],
              }),
              new TableCell({
                borders: THIN_BLACK_BORDER,
                width: { size: 14, type: WidthType.PERCENTAGE },
                margins: { top: 120, bottom: 120, left: 100, right: 100 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [new TextRun({ text: '番', font: EXAM_FONT_SERIF, size: 22 })],
                  }),
                ],
              }),
              new TableCell({
                borders: THIN_BLACK_BORDER,
                shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
                width: { size: 15, type: WidthType.PERCENTAGE },
                margins: { top: 120, bottom: 120, left: 100, right: 100 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: '氏　名', font: EXAM_FONT_GOTHIC, size: 21 }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                borders: THIN_BLACK_BORDER,
                width: { size: 43, type: WidthType.PERCENTAGE },
                margins: { top: 120, bottom: 120, left: 100, right: 100 },
                children: [new Paragraph({ children: [] })],
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ spacing: { after: 360 }, children: [] }),
      // Entrance-exam style boxed instructions
      new Table({
        alignment: AlignmentType.CENTER,
        width: { size: 86, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: THIN_BLACK_BORDER,
                margins: { top: 320, bottom: 360, left: 360, right: 360 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 280 },
                    children: [
                      new TextRun({
                        text: '注　　　意',
                        font: EXAM_FONT_SERIF,
                        size: 24,
                      }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { after: 200, line: 340 },
                    children: [
                      new TextRun({
                        text: '1　先生の合図があるまで、問題用紙と解答用紙に手をふれてはいけません。',
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { after: 200, line: 340 },
                    children: [
                      new TextRun({ text: '2　問題は ', font: EXAM_FONT_SERIF, size: 21 }),
                      new TextRun({
                        text: `【問 1】`,
                        font: EXAM_FONT_GOTHIC,
                        size: 21,
                        bold: true,
                      }),
                      new TextRun({ text: ' から ', font: EXAM_FONT_SERIF, size: 21 }),
                      new TextRun({
                        text: `【問 ${doc.sections.length}】`,
                        font: EXAM_FONT_GOTHIC,
                        size: 21,
                        bold: true,
                      }),
                      new TextRun({
                        text: ` まであります（満点 ${totalPoints} 点）。`,
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { after: 200, line: 340 },
                    children: [
                      new TextRun({
                        text: '3　解答は、すべて解答用紙の　　　　の中にかき入れなさい。',
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { after: 200, line: 340 },
                    children: [
                      new TextRun({
                        text: '4　分数で答えるときは、指示のない限り、それ以上約分できない分数で答えなさい。また、解答に ',
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                      new DocxMath({
                        children: [new MathRadical({ children: [new MathRun('　')] })],
                      }),
                      new TextRun({
                        text: ' を含む場合は、',
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                      new DocxMath({
                        children: [new MathRadical({ children: [new MathRun('　')] })],
                      }),
                      new TextRun({
                        text: ' の中を最も小さい自然数にして答えなさい。',
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { after: 40, line: 340 },
                    children: [
                      new TextRun({
                        text: '5　計算をしたり、図をかいたりすることが必要なときは、問題用紙のあいているところを使いなさい。',
                        font: EXAM_FONT_SERIF,
                        size: 21,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ children: [new PageBreak()] }),
    ];

    sectionsConfig.push({
      properties: {
        page: {
          size: pageSize,
          margin: { top: mm(18), bottom: mm(18), left: mm(18), right: mm(18) },
        },
      },
      children: coverChildren,
    });
  }

  // Main Question Pages
  const questionChildren: Array<Paragraph | Table> = [];

  // Compact header ONLY on A3 Portrait 2-column layout (A4 question pages stay strictly clean)
  if (isA3 && doc.showStudentHeader) {
    questionChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          ...NO_BORDER,
          bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' },
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: NO_BORDER,
                width: { size: 52, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: doc.title,
                        font: EXAM_FONT_GOTHIC,
                        size: 30,
                        bold: true,
                      }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { after: 80 },
                    children: [
                      new TextRun({
                        text: `${doc.subtitle}　／　試験時間 ${doc.durationMinutes} 分`,
                        font: EXAM_FONT_SERIF,
                        size: 20,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                borders: NO_BORDER,
                width: { size: 48, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.BOTTOM,
                children: [
                  new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: [
                      new TableRow({
                        children: [
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            margins: CELL_MARGIN_SM,
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                  new TextRun({
                                    text: `${doc.grade} 年`,
                                    font: EXAM_FONT_SERIF,
                                    size: 20,
                                  }),
                                ],
                              }),
                            ],
                          }),
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            margins: CELL_MARGIN_SM,
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.RIGHT,
                                children: [
                                  new TextRun({ text: '組', font: EXAM_FONT_SERIF, size: 20 }),
                                ],
                              }),
                            ],
                          }),
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            margins: CELL_MARGIN_SM,
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.RIGHT,
                                children: [
                                  new TextRun({ text: '番', font: EXAM_FONT_SERIF, size: 20 }),
                                ],
                              }),
                            ],
                          }),
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
                            margins: CELL_MARGIN_SM,
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                  new TextRun({ text: '氏名', font: EXAM_FONT_GOTHIC, size: 19 }),
                                ],
                              }),
                            ],
                          }),
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            width: { size: 28, type: WidthType.PERCENTAGE },
                            margins: CELL_MARGIN_SM,
                            children: [new Paragraph({ children: [] })],
                          }),
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
                            margins: CELL_MARGIN_SM,
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                  new TextRun({ text: '得点', font: EXAM_FONT_GOTHIC, size: 19 }),
                                ],
                              }),
                            ],
                          }),
                          new TableCell({
                            borders: THIN_BLACK_BORDER,
                            margins: CELL_MARGIN_SM,
                            children: [
                              new Paragraph({
                                alignment: AlignmentType.RIGHT,
                                children: [
                                  new TextRun({
                                    text: `/ ${totalPoints}`,
                                    font: EXAM_FONT_SERIF,
                                    size: 18,
                                    color: '555555',
                                  }),
                                ],
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
    questionChildren.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
  }

  for (let sIdx = 0; sIdx < doc.sections.length; sIdx++) {
    const sec = doc.sections[sIdx];
    let figCounter = 0;

    questionChildren.push(
      new Paragraph({
        spacing: { before: sIdx === 0 ? 40 : 280, after: 160 },
        keepNext: true,
        children: [
          new TextRun({
            text: `【問 ${sIdx + 1}】　`,
            font: EXAM_FONT_GOTHIC,
            size: 22,
            bold: true,
          }),
          ...buildDocxRichChildren(sec.leadText, { fontSizeHalfPt: 21 }),
        ],
      })
    );

    for (let qIdx = 0; qIdx < sec.questions.length; qIdx++) {
      const q = sec.questions[qIdx];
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
          figCounter++;
          autoLabel = `図 ${figCounter}`;
        }
      }

      const leftItems = buildQuestionLeftContent(q, qIdx);

      if (q.diagram && !isA3) {
        // Zero-drift borderless 2-column Word layout table: Left = Question Text + OMML, Right = 300dpi PNG / Table
        const diagramBlocks = await buildDiagramWordBlocks(q.diagram, autoLabel, false, 225);
        questionChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            layout: TableLayoutType.FIXED,
            borders: NO_BORDER,
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    borders: NO_BORDER,
                    width: { size: 62, type: WidthType.PERCENTAGE },
                    margins: { top: 40, bottom: 100, left: 0, right: 180 },
                    children: leftItems,
                  }),
                  new TableCell({
                    borders: NO_BORDER,
                    width: { size: 38, type: WidthType.PERCENTAGE },
                    margins: { top: 40, bottom: 100, left: 80, right: 0 },
                    children:
                      diagramBlocks.length > 0
                        ? diagramBlocks
                        : [new Paragraph({ children: [] })],
                  }),
                ],
              }),
            ],
          })
        );
      } else {
        questionChildren.push(...leftItems);
        if (q.diagram) {
          const diagramBlocks = await buildDiagramWordBlocks(q.diagram, autoLabel, false, 230);
          questionChildren.push(...diagramBlocks);
        }
      }

      questionChildren.push(new Paragraph({ spacing: { after: 100 }, children: [] }));
    }
  }

  // Merge into final Word sections (A3 uses 2-column split cleanly)
  if (!isA3 && doc.includeCoverPage && sectionsConfig.length > 0) {
    // Append question pages directly after the cover PageBreak inside single A4 document
    sectionsConfig[0].children.push(...questionChildren);
  } else {
    sectionsConfig.push({
      properties: {
        page: {
          size: pageSize,
          margin: { top: mm(16), bottom: mm(16), left: mm(15), right: mm(15) },
        },
        ...(isA3
          ? {
              column: {
                count: 2,
                space: 720,
                separate: true,
              },
            }
          : {}),
      },
      children: questionChildren,
    });
  }

  const wordDoc = new Document({
    sections: sectionsConfig,
  });

  return Packer.toBlob(wordDoc);
}

/**
 * 2. Generate Student Answer Sheet (.docx)
 * Includes class/number/name/score header, adaptive answer grids, proof writing lines,
 * and 300dpi blank construction figures embedded right inside the answer box!
 */
export async function generateAnswerSheetDocx(doc: TestDocument): Promise<Blob> {
  const totalPoints = doc.sections.reduce(
    (sum, sec) => sum + sec.questions.reduce((s, q) => s + q.points, 0),
    0
  );

  const children: Array<Paragraph | Table> = [
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({ text: doc.subtitle, font: EXAM_FONT_GOTHIC, size: 18, color: '444444' }),
      ],
    }),
    new Paragraph({
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: `${doc.title}　解答用紙`,
          font: EXAM_FONT_GOTHIC,
          size: 32,
          bold: true,
        }),
      ],
    }),
    // Student Identification & Score Header Table
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              borders: THIN_BLACK_BORDER,
              width: { size: 11, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({ text: `${doc.grade} 年`, font: EXAM_FONT_SERIF, size: 21 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              width: { size: 11, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [new TextRun({ text: '組', font: EXAM_FONT_SERIF, size: 21 })],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              width: { size: 11, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [new TextRun({ text: '番', font: EXAM_FONT_SERIF, size: 21 })],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
              width: { size: 10, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: '氏名', font: EXAM_FONT_GOTHIC, size: 20 })],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              width: { size: 33, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [new Paragraph({ children: [] })],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
              width: { size: 10, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ text: '得点', font: EXAM_FONT_GOTHIC, size: 20 })],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              width: { size: 14, type: WidthType.PERCENTAGE },
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: `/ ${totalPoints}`,
                      font: EXAM_FONT_SERIF,
                      size: 19,
                      color: '555555',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({ spacing: { after: 200 }, children: [] }),
  ];

  for (let sIdx = 0; sIdx < doc.sections.length; sIdx++) {
    const sec = doc.sections[sIdx];
    const secPts = sec.questions.reduce((s, q) => s + q.points, 0);

    children.push(
      new Paragraph({
        spacing: { before: 160, after: 100 },
        keepNext: true,
        children: [
          new TextRun({
            text: `【問 ${sIdx + 1}】`,
            font: EXAM_FONT_GOTHIC,
            size: 22,
            bold: true,
          }),
          new TextRun({
            text: `　（計 ${secPts} 点）`,
            font: EXAM_FONT_GOTHIC,
            size: 18,
            color: '555555',
          }),
        ],
      })
    );

    const rows: TableRow[] = [];

    for (let qIdx = 0; qIdx < sec.questions.length; qIdx++) {
      const q = sec.questions[qIdx];
      const cellBody: Paragraph[] = [];

      if (q.answerBoxSize === 'construction' && q.diagram?.kind === 'construction') {
        cellBody.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: '※作図に用いた線は消さないこと',
                font: EXAM_FONT_SERIF,
                size: 17,
                color: '555555',
              }),
            ],
          })
        );
        const png = await captureDiagramAsPng(q.diagram, '', false);
        if (png) {
          const scale = Math.min(1, 210 / png.widthPx);
          cellBody.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new ImageRun({
                  type: 'png',
                  data: png.data,
                  transformation: {
                    width: Math.round(png.widthPx * scale),
                    height: Math.round(png.heightPx * scale),
                  },
                }),
              ],
            })
          );
        }
      } else if (q.answerBoxSize === 'proof') {
        for (let line = 0; line < 6; line++) {
          cellBody.push(
            new Paragraph({
              spacing: { before: 220, after: 40 },
              border: {
                bottom: { style: BorderStyle.DOTTED, size: 4, color: 'BBBBBB' },
              },
              children: [],
            })
          );
        }
      } else if (q.recipeId === 'g2_simultaneous_eq') {
        cellBody.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 280, after: 60 },
            children: [
              new TextRun({
                text: 'x ＝ 　　　　　，　y ＝ 　　　　　',
                font: EXAM_FONT_SERIF,
                size: 21,
              }),
            ],
          })
        );
      } else {
        const spaceBefore = q.answerBoxSize === 'large' ? 680 : q.answerBoxSize === 'medium' ? 420 : 300;
        cellBody.push(new Paragraph({ spacing: { before: spaceBefore }, children: [] }));
      }

      rows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              borders: THIN_BLACK_BORDER,
              shading: { fill: 'F8FAFC', type: ShadingType.CLEAR },
              width: { size: 12, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.CENTER,
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `(${qIdx + 1})`,
                      font: EXAM_FONT_GOTHIC,
                      size: 20,
                      bold: true,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `${q.points}点`,
                      font: EXAM_FONT_GOTHIC,
                      size: 16,
                      color: '555555',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              width: { size: 88, type: WidthType.PERCENTAGE },
              margins: { top: 80, bottom: 80, left: 160, right: 160 },
              children: cellBody,
            }),
          ],
        })
      );
    }

    if (rows.length > 0) {
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows,
        })
      );
    }
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: mm(210), height: mm(297) },
            margin: { top: mm(16), bottom: mm(16), left: mm(16), right: mm(16) },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(wordDoc);
}

/**
 * 3. Generate Teacher Model Answers & Explanations (.docx)
 * Includes OMML model answers, explanations, and 300dpi construction solution diagrams with blue arcs!
 */
export async function generateModelAnswerDocx(doc: TestDocument): Promise<Blob> {
  const totalPoints = doc.sections.reduce(
    (sum, sec) => sum + sec.questions.reduce((s, q) => s + q.points, 0),
    0
  );

  const children: Array<Paragraph | Table> = [
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: `${doc.subtitle}（教師用・満点 ${totalPoints} 点）`,
          font: EXAM_FONT_GOTHIC,
          size: 19,
          color: '444444',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 220 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' } },
      children: [
        new TextRun({
          text: `${doc.title}　模範解答・解説`,
          font: EXAM_FONT_GOTHIC,
          size: 32,
          bold: true,
        }),
      ],
    }),
  ];

  for (let sIdx = 0; sIdx < doc.sections.length; sIdx++) {
    const sec = doc.sections[sIdx];
    const secPts = sec.questions.reduce((s, q) => s + q.points, 0);

    children.push(
      new Paragraph({
        spacing: { before: 200, after: 100 },
        keepNext: true,
        children: [
          new TextRun({
            text: `【問 ${sIdx + 1}】`,
            font: EXAM_FONT_GOTHIC,
            size: 22,
            bold: true,
          }),
          new TextRun({
            text: `　（計 ${secPts} 点）`,
            font: EXAM_FONT_GOTHIC,
            size: 18,
            color: '555555',
          }),
        ],
      })
    );

    const rows: TableRow[] = [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            borders: THIN_BLACK_BORDER,
            shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
            width: { size: 9, type: WidthType.PERCENTAGE },
            margins: CELL_MARGIN_SM,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: '番号', font: EXAM_FONT_GOTHIC, size: 18, bold: true })],
              }),
            ],
          }),
          new TableCell({
            borders: THIN_BLACK_BORDER,
            shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
            width: { size: 39, type: WidthType.PERCENTAGE },
            margins: CELL_MARGIN_SM,
            children: [
              new Paragraph({
                children: [new TextRun({ text: '模範解答', font: EXAM_FONT_GOTHIC, size: 18, bold: true })],
              }),
            ],
          }),
          new TableCell({
            borders: THIN_BLACK_BORDER,
            shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
            width: { size: 38, type: WidthType.PERCENTAGE },
            margins: CELL_MARGIN_SM,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: '解説・採点ポイント', font: EXAM_FONT_GOTHIC, size: 18, bold: true }),
                ],
              }),
            ],
          }),
          new TableCell({
            borders: THIN_BLACK_BORDER,
            shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
            width: { size: 14, type: WidthType.PERCENTAGE },
            margins: CELL_MARGIN_SM,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: '配点・観点', font: EXAM_FONT_GOTHIC, size: 18, bold: true })],
              }),
            ],
          }),
        ],
      }),
    ];

    for (let qIdx = 0; qIdx < sec.questions.length; qIdx++) {
      const q = sec.questions[qIdx];
      const answerParagraphs: Paragraph[] = [
        new Paragraph({
          spacing: { line: 300 },
          children: buildDocxRichChildren(q.answer || '—', {
            fontSizeHalfPt: 20,
            color: 'B91C1C',
          }),
        }),
      ];

      if (q.diagram?.kind === 'construction') {
        const png = await captureDiagramAsPng(q.diagram, '', true);
        if (png) {
          const scale = Math.min(1, 185 / png.widthPx);
          answerParagraphs.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 80 },
              children: [
                new ImageRun({
                  type: 'png',
                  data: png.data,
                  transformation: {
                    width: Math.round(png.widthPx * scale),
                    height: Math.round(png.heightPx * scale),
                  },
                }),
              ],
            })
          );
        }
      }

      rows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              borders: THIN_BLACK_BORDER,
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `(${qIdx + 1})`,
                      font: EXAM_FONT_GOTHIC,
                      size: 19,
                      bold: true,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              margins: CELL_MARGIN_SM,
              children: answerParagraphs,
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  spacing: { line: 300 },
                  children: buildDocxRichChildren(q.explanation || '—', { fontSizeHalfPt: 19 }),
                }),
              ],
            }),
            new TableCell({
              borders: THIN_BLACK_BORDER,
              margins: CELL_MARGIN_SM,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `${q.points}点`,
                      font: EXAM_FONT_GOTHIC,
                      size: 19,
                      bold: true,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: q.category === 'knowledge' ? '知識・技能' : '思考・判断',
                      font: EXAM_FONT_GOTHIC,
                      size: 16,
                      color: '555555',
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows,
      })
    );
  }

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: mm(210), height: mm(297) },
            margin: { top: mm(16), bottom: mm(16), left: mm(15), right: mm(15) },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(wordDoc);
}

/**
 * 4. Generate Assessment & Points Rubric Summary (.docx)
 */
export async function generateRubricSummaryDocx(doc: TestDocument): Promise<Blob> {
  let total = 0;
  let knowledge = 0;
  let thinking = 0;
  let basic = 0;
  let standard = 0;
  let advanced = 0;
  let count = 0;

  for (const sec of doc.sections) {
    for (const q of sec.questions) {
      count++;
      total += q.points;
      if (q.category === 'knowledge') knowledge += q.points;
      else thinking += q.points;
      if (q.difficulty === 'basic') basic += q.points;
      else if (q.difficulty === 'standard') standard += q.points;
      else advanced += q.points;
    }
  }
  const pct = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);
  const diffLabel: Record<string, string> = { basic: '基礎', standard: '標準', advanced: '応用' };

  const headerCell = (text: string, align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.CENTER) =>
    new TableCell({
      borders: THIN_BLACK_BORDER,
      shading: { fill: 'F3F4F6', type: ShadingType.CLEAR },
      margins: CELL_MARGIN_SM,
      children: [
        new Paragraph({
          alignment: align,
          children: [new TextRun({ text, font: EXAM_FONT_GOTHIC, size: 18, bold: true })],
        }),
      ],
    });

  const dataCell = (text: string, align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.CENTER, bold = false) =>
    new TableCell({
      borders: THIN_BLACK_BORDER,
      margins: CELL_MARGIN_SM,
      children: [
        new Paragraph({
          alignment: align,
          children: [new TextRun({ text, font: EXAM_FONT_GOTHIC, size: 18, bold })],
        }),
      ],
    });

  const itemRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        headerCell('大問'),
        headerCell('小問'),
        headerCell('学年'),
        headerCell('出題単元', AlignmentType.LEFT),
        headerCell('評価の観点'),
        headerCell('難易度'),
        headerCell('配点', AlignmentType.RIGHT),
      ],
    }),
  ];

  doc.sections.forEach((sec, sIdx) => {
    sec.questions.forEach((q, qIdx) => {
      itemRows.push(
        new TableRow({
          children: [
            dataCell(`【問 ${sIdx + 1}】`, AlignmentType.CENTER, true),
            dataCell(`(${qIdx + 1})`),
            dataCell(`中${q.grade}`),
            dataCell(q.unitName, AlignmentType.LEFT),
            dataCell(q.category === 'knowledge' ? '知識・技能' : '思考・判断・表現'),
            dataCell(diffLabel[q.difficulty] ?? q.difficulty),
            dataCell(`${q.points}点`, AlignmentType.RIGHT, true),
          ],
        })
      );
    });
  });

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: mm(210), height: mm(297) },
            margin: { top: mm(16), bottom: mm(16), left: mm(16), right: mm(16) },
          },
        },
        children: [
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `${doc.subtitle}　／　試験時間 ${doc.durationMinutes} 分`,
                font: EXAM_FONT_GOTHIC,
                size: 19,
                color: '444444',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 240 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' } },
            children: [
              new TextRun({
                text: `${doc.title}　観点別配点・出題集計表`,
                font: EXAM_FONT_GOTHIC,
                size: 30,
                bold: true,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: '1. 観点別・難易度別 配点集計',
                font: EXAM_FONT_GOTHIC,
                size: 21,
                bold: true,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  headerCell('区分', AlignmentType.LEFT),
                  headerCell('知識・技能'),
                  headerCell('思考・判断・表現'),
                  headerCell('基礎'),
                  headerCell('標準'),
                  headerCell('応用'),
                  headerCell('合計'),
                ],
              }),
              new TableRow({
                children: [
                  dataCell('配点（割合）', AlignmentType.LEFT, true),
                  dataCell(`${knowledge}点（${pct(knowledge)}%）`),
                  dataCell(`${thinking}点（${pct(thinking)}%）`),
                  dataCell(`${basic}点（${pct(basic)}%）`),
                  dataCell(`${standard}点（${pct(standard)}%）`),
                  dataCell(`${advanced}点（${pct(advanced)}%）`),
                  dataCell(`${total}点（${count}問）`, AlignmentType.CENTER, true),
                ],
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 280, after: 100 },
            children: [
              new TextRun({
                text: '2. 小問別 出題・配点一覧',
                font: EXAM_FONT_GOTHIC,
                size: 21,
                bold: true,
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: itemRows,
          }),
        ],
      },
    ],
  });

  return Packer.toBlob(wordDoc);
}

/**
 * 5. Bundles all 4 Word documents into a single clean ZIP download
 */
export async function exportAllFourAsZip(doc: TestDocument): Promise<void> {
  const base = sanitizeFilename(doc.title);
  const [paperBlob, answerBlob, keyBlob, rubricBlob] = await Promise.all([
    generateQuestionPaperDocx(doc),
    generateAnswerSheetDocx(doc),
    generateModelAnswerDocx(doc),
    generateRubricSummaryDocx(doc),
  ]);

  const zip = new JSZip();
  zip.file(`01_${base}_問題用紙.docx`, paperBlob);
  zip.file(`02_${base}_生徒用解答用紙.docx`, answerBlob);
  zip.file(`03_${base}_教師用模範解答.docx`, keyBlob);
  zip.file(`04_${base}_観点別配点集計表.docx`, rubricBlob);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, `${base}_Word4点セット.zip`);
}

export async function exportSingleDocx(
  doc: TestDocument,
  target: 'paper' | 'answer_sheet' | 'model_answer' | 'rubric'
): Promise<void> {
  const base = sanitizeFilename(doc.title);
  if (target === 'paper') {
    const blob = await generateQuestionPaperDocx(doc);
    downloadBlob(blob, `${base}_問題用紙.docx`);
  } else if (target === 'answer_sheet') {
    const blob = await generateAnswerSheetDocx(doc);
    downloadBlob(blob, `${base}_生徒用解答用紙.docx`);
  } else if (target === 'model_answer') {
    const blob = await generateModelAnswerDocx(doc);
    downloadBlob(blob, `${base}_教師用模範解答.docx`);
  } else {
    const blob = await generateRubricSummaryDocx(doc);
    downloadBlob(blob, `${base}_観点別配点集計表.docx`);
  }
}
