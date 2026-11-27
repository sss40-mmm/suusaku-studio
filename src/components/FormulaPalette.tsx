import React from 'react';

interface FormulaPaletteProps {
  onInsert: (snippet: string) => void;
}

interface PaletteToken {
  label: string;
  snippet: string;
  hint: string;
}

const MATH_TOKENS: PaletteToken[] = [
  { label: '分数', snippet: '$\\dfrac{a}{b}$', hint: '分数 a/b を挿入' },
  { label: '√ルート', snippet: '$\\sqrt{2}$', hint: '平方根を挿入' },
  { label: 'x²', snippet: '$x^2$', hint: '2乗を挿入' },
  {
    label: '連立 { }',
    snippet: '$\\begin{cases} x + y = 5 \\\\ 2x - y = 1 \\end{cases}$',
    hint: '2段の大括弧連立方程式を挿入',
  },
  { label: '±', snippet: '$\\pm$', hint: 'プラスマイナスを挿入' },
  { label: '≦ / ≧', snippet: '$-2 \\leqq x \\leqq 1$', hint: '変域の不等号を挿入' },
  { label: '÷ / ×', snippet: '$\\div$', hint: '割り算記号を挿入' },
  { label: '∠ / °', snippet: '$\\angle x = 45^{\\circ}$', hint: '角度記号を挿入' },
  { label: '△ / ≡ / ∽', snippet: '$\\triangle\\mathrm{ABC} \\equiv \\triangle\\mathrm{DEF}$', hint: '合同・相似記号を挿入' },
  { label: '穴埋め [ あ ]', snippet: '[[blank:あ]]', hint: '入試PDF風の穴埋め枠を挿入' },
  { label: '下線部', snippet: '[[u:①ここに下線部]]', hint: '問題文の下線部を挿入' },
];

export const FormulaPalette: React.FC<FormulaPaletteProps> = ({ onInsert }) => {
  return (
    <div className="bg-[#F8FAFC] border border-[#DCE3EA] rounded-md p-2">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-slate-600">
          ワンクリック数式・入試パーツ入力（TeX知識不要）
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {MATH_TOKENS.map((token) => (
          <button
            key={token.label}
            type="button"
            title={token.hint}
            onClick={() => onInsert(token.snippet)}
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-[#DCE3EA] rounded hover:border-[#1E40AF] hover:text-[#1E40AF] hover:bg-blue-50/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {token.label}
          </button>
        ))}
      </div>
    </div>
  );
};
