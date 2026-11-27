import {
  Math as DocxMath,
  MathComponent,
  MathCurlyBrackets,
  MathFraction,
  MathRadical,
  MathRoundBrackets,
  MathRun,
  MathSubScript,
  MathSuperScript,
  ParagraphChild,
  TextRun,
  UnderlineType,
} from 'docx';

export const EXAM_FONT_SERIF = '游明朝';
export const EXAM_FONT_GOTHIC = '游ゴシック';

const LATEX_SYMBOL_MAP: Record<string, string> = {
  '\\times': '×',
  '\\div': '÷',
  '\\pm': '±',
  '\\mp': '∓',
  '\\leqq': '≦',
  '\\le': '≦',
  '\\leq': '≦',
  '\\geqq': '≧',
  '\\ge': '≧',
  '\\geq': '≧',
  '\\neq': '≠',
  '\\ne': '≠',
  '\\approx': '≒',
  '\\parallel': '∥',
  '\\perp': '⊥',
  '\\angle': '∠',
  '\\triangle': '△',
  '\\equiv': '≡',
  '\\sim': '∽',
  '\\pi': 'π',
  '\\ell': 'ℓ',
  '\\circ': '°',
  '\\cdots': '…',
  '\\ldots': '…',
  '\\dots': '…',
  '\\cdot': '・',
  '\\therefore': '∴',
  '\\because': '∵',
  '\\in': '∈',
  '\\quad': '　',
  '\\qquad': '　　',
  '\\;': ' ',
  '\\,': ' ',
  '\\:': ' ',
  '\\ ': ' ',
  '\\%': '%',
};

/**
 * Extracts balanced {...} group starting at `startIdx` (pointing at '{').
 */
function readBraceGroup(src: string, startIdx: number): { content: string; nextIdx: number } {
  if (src[startIdx] !== '{') {
    return { content: src[startIdx] ?? '', nextIdx: startIdx + 1 };
  }
  let depth = 0;
  let i = startIdx;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return {
          content: src.slice(startIdx + 1, i),
          nextIdx: i + 1,
        };
      }
    }
  }
  return { content: src.slice(startIdx + 1), nextIdx: src.length };
}

function skipSpaces(src: string, idx: number): number {
  let i = idx;
  while (i < src.length && src[i] === ' ') i++;
  return i;
}

/**
 * Recursive LaTeX -> Word Native OMML (`MathComponent[]`) parser.
 * Produces natively editable Microsoft Word Equation objects.
 */
export function parseLatexToMathComponents(rawTex: string): MathComponent[] {
  const tex = rawTex
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\left\{/g, '{')
    .replace(/\\right\}/g, '}')
    .replace(/\\left\./g, '')
    .replace(/\\right\./g, '')
    .trim();

  const out: MathComponent[] = [];
  let textBuf = '';

  const flushText = () => {
    if (textBuf.length > 0) {
      out.push(new MathRun(textBuf));
      textBuf = '';
    }
  };

  let i = 0;
  while (i < tex.length) {
    const ch = tex[i];

    // Simultaneous equations: \begin{cases} ... \\ ... \end{cases}
    if (tex.startsWith('\\begin{cases}', i)) {
      flushText();
      const endIdx = tex.indexOf('\\end{cases}', i);
      const inner =
        endIdx !== -1
          ? tex.slice(i + '\\begin{cases}'.length, endIdx)
          : tex.slice(i + '\\begin{cases}'.length);
      const lines = inner
        .split('\\\\')
        .map((s) => s.replace(/&/g, ' ').trim())
        .filter(Boolean);

      // Represent cleanly as { eq1 , eq2 } inside MathCurlyBrackets or stacked readable OMML
      const caseParts: MathComponent[] = [];
      lines.forEach((line, idx) => {
        if (idx > 0) caseParts.push(new MathRun(' ,  '));
        caseParts.push(...parseLatexToMathComponents(line));
      });
      out.push(new MathCurlyBrackets({ children: caseParts }));
      i = endIdx !== -1 ? endIdx + '\\end{cases}'.length : tex.length;
      continue;
    }

    // Backslash commands
    if (ch === '\\') {
      // Handle \, \; \: \  \% \\
      const twoChar = tex.slice(i, i + 2);
      if (twoChar === '\\\\') {
        textBuf += '  ';
        i += 2;
        continue;
      }
      if (LATEX_SYMBOL_MAP[twoChar]) {
        textBuf += LATEX_SYMBOL_MAP[twoChar];
        i += 2;
        continue;
      }

      // Read alphabetic command name
      let j = i + 1;
      while (j < tex.length && /[a-zA-Z]/.test(tex[j])) j++;
      const cmd = tex.slice(i, j);

      if (cmd === '\\dfrac' || cmd === '\\frac') {
        flushText();
        const nStart = skipSpaces(tex, j);
        const numGrp = readBraceGroup(tex, nStart);
        const dStart = skipSpaces(tex, numGrp.nextIdx);
        const denGrp = readBraceGroup(tex, dStart);
        const numComp = parseLatexToMathComponents(numGrp.content);
        const denComp = parseLatexToMathComponents(denGrp.content);
        out.push(
          new MathFraction({
            numerator: numComp.length > 0 ? numComp : [new MathRun(' ')],
            denominator: denComp.length > 0 ? denComp : [new MathRun(' ')],
          })
        );
        i = denGrp.nextIdx;
        continue;
      }

      if (cmd === '\\sqrt') {
        flushText();
        const argStart = skipSpaces(tex, j);
        const grp = readBraceGroup(tex, argStart);
        const innerComp = parseLatexToMathComponents(grp.content);
        out.push(
          new MathRadical({
            children: innerComp.length > 0 ? innerComp : [new MathRun('　')],
          })
        );
        i = grp.nextIdx;
        continue;
      }

      if (cmd === '\\mathrm' || cmd === '\\text' || cmd === '\\mathbf') {
        const argStart = skipSpaces(tex, j);
        const grp = readBraceGroup(tex, argStart);
        textBuf += grp.content;
        i = grp.nextIdx;
        continue;
      }

      if (cmd === '\\phantom' || cmd === '\\vphantom' || cmd === '\\hspace') {
        const argStart = skipSpaces(tex, j);
        const grp = readBraceGroup(tex, argStart);
        textBuf += '　';
        i = grp.nextIdx;
        continue;
      }

      if (LATEX_SYMBOL_MAP[cmd]) {
        textBuf += LATEX_SYMBOL_MAP[cmd];
        i = j;
        continue;
      }

      // Unknown command fallback
      i = j;
      continue;
    }

    // Superscript ^ or Subscript _
    if (ch === '^' || ch === '_') {
      const isSup = ch === '^';
      const argStart = skipSpaces(tex, i + 1);
      const grp = readBraceGroup(tex, argStart);

      // Degree shortcut: 50^{\circ} -> 50°
      if (isSup && (grp.content.trim() === '\\circ' || grp.content.trim() === '°')) {
        textBuf += '°';
        i = grp.nextIdx;
        continue;
      }

      // Extract base atom from end of textBuf or last emitted component
      let baseComponents: MathComponent[];
      if (textBuf.length > 0) {
        const lastChar = textBuf[textBuf.length - 1];
        textBuf = textBuf.slice(0, -1);
        flushText();
        baseComponents = [new MathRun(lastChar)];
      } else if (out.length > 0) {
        baseComponents = [out.pop()!];
      } else {
        baseComponents = [new MathRun('')];
      }

      const scriptComp = parseLatexToMathComponents(grp.content);
      if (isSup) {
        out.push(
          new MathSuperScript({
            children: baseComponents,
            superScript: scriptComp.length > 0 ? scriptComp : [new MathRun(' ')],
          })
        );
      } else {
        out.push(
          new MathSubScript({
            children: baseComponents,
            subScript: scriptComp.length > 0 ? scriptComp : [new MathRun(' ')],
          })
        );
      }
      i = grp.nextIdx;
      continue;
    }

    // Parenthesized expression directly followed by ^ (e.g. (x-3)^2)
    if (ch === '(') {
      // Find matching ')'
      let depth = 0;
      let k = i;
      for (; k < tex.length; k++) {
        if (tex[k] === '(') depth++;
        else if (tex[k] === ')') {
          depth--;
          if (depth === 0) break;
        }
      }
      if (k < tex.length && tex[k] === ')' && tex[k + 1] === '^') {
        flushText();
        const inner = parseLatexToMathComponents(tex.slice(i + 1, k));
        out.push(new MathRoundBrackets({ children: inner }));
        i = k + 1;
        continue;
      }
    }

    // Ignore stray braces
    if (ch === '{' || ch === '}') {
      i++;
      continue;
    }

    // Convert ASCII minus to proper mathematical minus sign
    if (ch === '-') {
      textBuf += '−';
    } else {
      textBuf += ch;
    }
    i++;
  }

  flushText();
  return out.length > 0 ? out : [new MathRun(' ')];
}

export interface RichRunOptions {
  fontSizeHalfPt?: number; // default 21 (= 10.5pt)
  color?: string; // hex without '#'
  bold?: boolean;
  font?: string;
}

/**
 * Converts our exam rich-text string ($...$, $$...$$, [[blank:あ]], [[u:...]], **...**)
 * into Word ParagraphChild[] mixing native TextRun and editable Word OMML Math objects.
 */
export function buildDocxRichChildren(
  text: string,
  options: RichRunOptions = {}
): ParagraphChild[] {
  const size = options.fontSizeHalfPt ?? 21; // 10.5pt
  const font = options.font ?? EXAM_FONT_SERIF;
  const color = options.color ?? '000000';
  const baseBold = options.bold ?? false;

  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\[\[blank:[^\]]+\]\]|\[\[u:[^\]]+\]\]|\*\*[^*\n]+?\*\*)/g;

  const lines = text.split('\n');
  const children: ParagraphChild[] = [];

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) {
      children.push(new TextRun({ break: 1 }));
    }

    const parts = line.split(tokenRegex);
    for (const part of parts) {
      if (!part) continue;

      if (
        (part.startsWith('$$') && part.endsWith('$$')) ||
        (part.startsWith('$') && part.endsWith('$'))
      ) {
        const inner = part.startsWith('$$') ? part.slice(2, -2) : part.slice(1, -1);
        const mathChildren = parseLatexToMathComponents(inner);
        children.push(new DocxMath({ children: mathChildren }));
        continue;
      }

      if (part.startsWith('[[blank:') && part.endsWith(']]')) {
        const label = part.slice(8, -2);
        children.push(
          new TextRun({
            text: `［ ${label} ］`,
            font: EXAM_FONT_GOTHIC,
            size,
            bold: true,
            color,
            border: {
              style: 'single',
              size: 6,
              space: 2,
              color: '000000',
            },
          })
        );
        continue;
      }

      if (part.startsWith('[[u:') && part.endsWith(']]')) {
        const inner = part.slice(4, -2);
        children.push(
          new TextRun({
            text: inner,
            font,
            size,
            bold: baseBold,
            color,
            underline: { type: UnderlineType.SINGLE },
          })
        );
        continue;
      }

      if (part.startsWith('**') && part.endsWith('**')) {
        const inner = part.slice(2, -2);
        children.push(
          new TextRun({
            text: inner,
            font: EXAM_FONT_GOTHIC,
            size,
            bold: true,
            color,
          })
        );
        continue;
      }

      children.push(
        new TextRun({
          text: part,
          font,
          size,
          bold: baseBold,
          color,
        })
      );
    }
  });

  return children;
}
