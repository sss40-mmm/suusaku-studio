import React from 'react';
import katex from 'katex';

interface MathRichTextProps {
  text: string;
  className?: string;
}

/**
 * Parses and renders Japanese exam text containing:
 * - Display math: $$...$$
 * - Inline math: $...$
 * - Exam fill-in-the-blank box: [[blank:あ]]
 * - Exam underline: [[u:text]]
 * - Bold emphasis: **text**
 * - Newlines (\n)
 */
export const MathRichText: React.FC<MathRichTextProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => (
        <React.Fragment key={lineIdx}>
          {renderLineTokens(line)}
          {lineIdx < lines.length - 1 && <br />}
        </React.Fragment>
      ))}
    </span>
  );
};

function renderLatex(tex: string, displayMode: boolean): React.ReactNode {
  try {
    // Ensure empty radicals (\sqrt{} or \sqrt{\phantom{a}}) keep full cap height so the vinculum never drops below the text baseline
    const normalizedTex = tex
      .trim()
      .replace(/\\sqrt\{\s*\}/g, '\\sqrt{\\vphantom{8}\\hspace{0.75em}}')
      .replace(/\\sqrt\{\\phantom\{[^}]*\}\}/g, '\\sqrt{\\vphantom{8}\\hspace{0.75em}}');

    const html = katex.renderToString(normalizedTex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
    return (
      <span
        className={displayMode ? 'block my-2 text-center' : 'inline align-baseline mx-0.5'}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    return (
      <code className="text-xs text-red-700 bg-red-50 px-1 rounded">
        {tex}
      </code>
    );
  }
}

function renderLineTokens(line: string): React.ReactNode[] {
  // Tokenize: $$...$$ | $...$ | [[blank:...]] | [[u:...]] | **...**
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\[\[blank:[^\]]+\]\]|\[\[u:[^\]]+\]\]|\*\*[^*\n]+?\*\*)/g;

  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('$$') && part.endsWith('$$')) {
      return <React.Fragment key={idx}>{renderLatex(part.slice(2, -2), true)}</React.Fragment>;
    }

    if (part.startsWith('$') && part.endsWith('$')) {
      return <React.Fragment key={idx}>{renderLatex(part.slice(1, -1), false)}</React.Fragment>;
    }

    if (part.startsWith('[[blank:') && part.endsWith(']]')) {
      const label = part.slice(8, -2);
      return (
        <span
          key={idx}
          className="inline-flex items-center justify-center min-w-[2.4em] px-2 py-0.5 mx-1 border border-black bg-white font-exam-gothic font-bold text-[0.9em] leading-none align-middle"
        >
          {label}
        </span>
      );
    }

    if (part.startsWith('[[u:') && part.endsWith(']]')) {
      const inner = part.slice(4, -2);
      return (
        <span key={idx} className="underline underline-offset-4 decoration-black decoration-1">
          {renderLineTokens(inner)}
        </span>
      );
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return (
        <strong key={idx} className="font-exam-gothic font-bold">
          {inner}
        </strong>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
