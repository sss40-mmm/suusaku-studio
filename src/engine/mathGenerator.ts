import {
  GeneratorOptions,
  GradeLevel,
  MathRecipeId,
  QuestionItem,
  RecipeDefinition,
  RecipeDomain,
  TestDocument,
} from '../types/test';
import {
  DIAGRAM_RECIPES,
  generateDiagramQuestion,
} from './diagramQuestionGenerator';

const ALGEBRA_RECIPES: RecipeDefinition[] = [
  {
    id: 'g1_signed_arithmetic',
    domain: 'algebra',
    grade: 1,
    unitName: '正負の数',
    label: '正負の数の計算',
    description: '加減・累乗を含む基本計算（例：5 - 6、5 + (-4)）',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 3,
  },
  {
    id: 'g1_linear_expr',
    domain: 'algebra',
    grade: 1,
    unitName: '文字と式',
    label: '一次式の計算（分配・分数）',
    description: '分数や括弧を含む一次式の計算（例：1/3(6x+9)）',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 3,
  },
  {
    id: 'g1_substitution',
    domain: 'algebra',
    grade: 1,
    unitName: '文字と式',
    label: '式の値（代入）',
    description: 'x, y の値を代入して式の値を求める問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 3,
  },
  {
    id: 'g1_linear_eq',
    domain: 'algebra',
    grade: 1,
    unitName: '一次方程式',
    label: '一次方程式を解く',
    description: '括弧や移項を含む一次方程式（整数解保証／分数解切替）',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    supportsIntegerToggle: true,
  },
  {
    id: 'g1_relation_choice',
    domain: 'algebra',
    grade: 1,
    unitName: '文字と式',
    label: '数量の関係を表す等式（選択）',
    description: '商と余りなどの関係をア〜エの記号から選ぶ入試定番問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
  },
  {
    id: 'g2_poly_calc',
    domain: 'algebra',
    grade: 2,
    unitName: '式の計算',
    label: '多項式の計算（展開・加減）',
    description: '2変数の多項式や分数形を含む計算問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
  },
  {
    id: 'g2_simultaneous_eq',
    domain: 'algebra',
    grade: 2,
    unitName: '連立方程式',
    label: '連立方程式を解く（大括弧2段）',
    description: '答えから逆算して必ずきれいな整数解になる連立方程式',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
  },
  {
    id: 'g2_number_proof',
    domain: 'algebra',
    grade: 2,
    unitName: '式の利用',
    label: '文字式による数の性質の説明（穴埋め＋記述）',
    description: '入試PDF形式の枠付き「説明」穴埋め＆証明問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'advanced',
    defaultPoints: 6,
  },
  {
    id: 'g3_expand_factor',
    domain: 'algebra',
    grade: 3,
    unitName: '多項式',
    label: '乗法公式・因数分解',
    description: '式の展開または因数分解の標準問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
  },
  {
    id: 'g3_sqrt_calc',
    domain: 'algebra',
    grade: 3,
    unitName: '平方根',
    label: '平方根の計算（有理化＋加減）',
    description: '有理化と√の簡単化で同類項がきれいに揃う計算問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
  },
  {
    id: 'g3_sqrt_natural',
    domain: 'algebra',
    grade: 3,
    unitName: '平方根',
    label: '√が自然数になる条件',
    description: '√(n - a) が自然数になる自然数 a をすべて求める問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
  },
  {
    id: 'g3_quad_eq_factor',
    domain: 'algebra',
    grade: 3,
    unitName: '二次方程式',
    label: '二次方程式（因数分解・共通因数）',
    description: 'きれいな整数解をもつ二次方程式を逆算生成',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
  },
  {
    id: 'g3_quad_eq_formula',
    domain: 'algebra',
    grade: 3,
    unitName: '二次方程式',
    label: '二次方程式（解の公式）',
    description: 'ルートの中が約分・簡単化しやすい綺麗な解の公式問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
  },
];

export const MATH_RECIPES: RecipeDefinition[] = [
  ...ALGEBRA_RECIPES,
  ...DIAGRAM_RECIPES,
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatCoeff(c: number, variable: string, isFirst = false): string {
  if (c === 0) return '';
  if (isFirst) {
    if (c === 1) return variable;
    if (c === -1) return `-${variable}`;
    return `${c}${variable}`;
  }
  if (c === 1) return `+ ${variable}`;
  if (c === -1) return `- ${variable}`;
  return c > 0 ? `+ ${c}${variable}` : `- ${Math.abs(c)}${variable}`;
}

function formatConst(c: number, isFirst = false): string {
  if (c === 0) return isFirst ? '0' : '';
  if (isFirst) return `${c}`;
  return c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
}

function simplifySqrt(n: number): { out: number; inside: number } {
  let out = 1;
  let inside = n;
  for (let d = 2; d * d <= inside; d++) {
    while (inside % (d * d) === 0) {
      out *= d;
      inside /= d * d;
    }
  }
  return { out, inside };
}

function formatSqrtTerm(coeff: number, inside: number): string {
  if (coeff === 0) return '0';
  if (inside === 1) return `${coeff}`;
  if (coeff === 1) return `\\sqrt{${inside}}`;
  if (coeff === -1) return `-\\sqrt{${inside}}`;
  return `${coeff}\\sqrt{${inside}}`;
}

function formatFraction(num: number, den: number): string {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  if (d === 1) return `${n}`;
  if (n < 0) return `-\\frac{${Math.abs(n)}}{${d}}`;
  return `\\frac{${n}}{${d}}`;
}

export function createId(prefix = 'q'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function generateQuestionByRecipe(
  recipeId: MathRecipeId,
  options: GeneratorOptions = { integerOnly: true },
  existingId?: string
): QuestionItem {
  const id = existingId ?? createId('q');

  // Delegate diagram-based recipes to diagramQuestionGenerator
  const diagramGenerated = generateDiagramQuestion(recipeId, id);
  if (diagramGenerated) {
    return diagramGenerated;
  }

  const def = MATH_RECIPES.find((r) => r.id === recipeId);
  const integerOnly = options.integerOnly ?? true;

  switch (recipeId) {
    case 'g1_signed_arithmetic': {
      const pattern = randInt(1, 3);
      if (pattern === 1) {
        const a = randInt(2, 12);
        const b = randInt(a + 1, a + 11);
        const ans = a - b;
        return {
          id,
          recipeId,
          grade: 1,
          unitName: '正負の数',
          category: 'knowledge',
          difficulty: 'basic',
          points: def?.defaultPoints ?? 3,
          prompt: `$${a} - ${b}$ を計算しなさい。`,
          answer: `$${ans}$`,
          explanation: `$${a} - ${b} = -(${b} - ${a}) = ${ans}$`,
          answerBoxSize: 'small',
          generatorOptions: options,
        };
      }
      if (pattern === 2) {
        const a = randInt(3, 14);
        const b = randInt(-12, -2);
        const ans = a + b;
        return {
          id,
          recipeId,
          grade: 1,
          unitName: '正負の数',
          category: 'knowledge',
          difficulty: 'basic',
          points: def?.defaultPoints ?? 3,
          prompt: `$${a} + (${b})$ を計算しなさい。`,
          answer: `$${ans}$`,
          explanation: `異符号の加法より、$${a} + (${b}) = ${ans}$`,
          answerBoxSize: 'small',
          generatorOptions: options,
        };
      }
      const base = randInt(2, 4);
      const q = randInt(2, 5);
      const divisor = -randInt(2, 4);
      const dividend = q * Math.abs(divisor);
      const ans = -(base * base) + dividend / divisor;
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '正負の数',
        category: 'knowledge',
        difficulty: 'basic',
        points: def?.defaultPoints ?? 3,
        prompt: `$-${base}^2 + ${dividend} \\div (${divisor})$ を計算しなさい。`,
        answer: `$${ans}$`,
        explanation: `$-${base}^2 + ${dividend} \\div (${divisor}) = -${base * base} + (${dividend / divisor}) = ${ans}$`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g1_linear_expr': {
      const pattern = randInt(1, 2);
      if (pattern === 1) {
        const den = pick([2, 3, 4, 5]);
        const m1 = randInt(1, 4);
        const m2 = randInt(1, 5) * pick([1, -1]);
        const c1 = den * m1;
        const c2 = den * m2;
        const expr = `\\dfrac{1}{${den}}(${c1}x ${formatConst(c2)})`;
        const ansExpr = `${formatCoeff(m1, 'x', true)} ${formatConst(m2)}`.trim();
        return {
          id,
          recipeId,
          grade: 1,
          unitName: '文字と式',
          category: 'knowledge',
          difficulty: 'basic',
          points: def?.defaultPoints ?? 3,
          prompt: `$${expr}$ を計算しなさい。`,
          answer: `$${ansExpr}$`,
          explanation: `分配法則より、$\\dfrac{1}{${den}} \\times ${c1}x ${m2 > 0 ? '+' : '-'} \\dfrac{1}{${den}} \\times ${Math.abs(c2)} = ${ansExpr}$`,
          answerBoxSize: 'small',
          generatorOptions: options,
        };
      }
      const a = randInt(2, 5);
      const b = randInt(1, 6);
      const k = randInt(2, 4);
      const c = randInt(2, 4);
      const d = randInt(1, 5) * pick([1, -1]);
      const resX = a + k * c;
      const resC = b + k * d;
      const ansExpr = `${formatCoeff(resX, 'x', true)} ${formatConst(resC)}`.trim();
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '文字と式',
        category: 'knowledge',
        difficulty: 'basic',
        points: def?.defaultPoints ?? 3,
        prompt: `$${a}x + ${b} + ${k}(${c}x ${formatConst(d)})$ を計算しなさい。`,
        answer: `$${ansExpr}$`,
        explanation: `かっこをはずすと $${a}x + ${b} + ${k * c}x ${formatConst(k * d)} = ${ansExpr}$`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g1_substitution': {
      const xVal = randInt(1, 5) * pick([1, -1]);
      const yVal = randInt(1, 5) * pick([1, -1]);
      const a = randInt(2, 6);
      const b = -randInt(2, 5);
      const ans = a * xVal + b * yVal;
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '文字と式',
        category: 'knowledge',
        difficulty: 'basic',
        points: def?.defaultPoints ?? 3,
        prompt: `$x = ${xVal}$、$y = ${yVal}$ のとき、$${a}x ${formatCoeff(b, 'y')}$ の値を求めなさい。`,
        answer: `$${ans}$`,
        explanation: `$${a} \\times (${xVal}) ${b > 0 ? '+' : '-'} ${Math.abs(b)} \\times (${yVal}) = ${a * xVal} ${b * yVal >= 0 ? '+' : '-'} ${Math.abs(b * yVal)} = ${ans}$`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g1_linear_eq': {
      if (integerOnly) {
        const xSol = randInt(-6, 7);
        const a = randInt(3, 7);
        const c = randInt(1, a - 1);
        const b = randInt(-8, 8) || 3;
        const d = (a - c) * xSol + b;
        return {
          id,
          recipeId,
          grade: 1,
          unitName: '一次方程式',
          category: 'knowledge',
          difficulty: 'basic',
          points: def?.defaultPoints ?? 4,
          prompt: `一次方程式 $${a}x ${formatConst(b)} = ${formatCoeff(c, 'x', true)} ${formatConst(d)}$ を解きなさい。`,
          answer: `$x = ${xSol}$`,
          explanation: `移項すると $(${a} - ${c})x = ${d} ${formatConst(-b)}$ より、$${a - c}x = ${(a - c) * xSol}$、よって $x = ${xSol}$`,
          answerBoxSize: 'small',
          generatorOptions: options,
        };
      }
      const den = pick([2, 3, 4, 5]);
      let num = randInt(-9, 9);
      if (num === 0 || num % den === 0) num = den + 1;
      const c = randInt(1, 3);
      const a = c + den;
      const b = randInt(-5, 5) || 2;
      const d = num + b;
      const ansFrac = formatFraction(num, den);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '一次方程式',
        category: 'knowledge',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 4,
        prompt: `一次方程式 $${a}x ${formatConst(b)} = ${formatCoeff(c, 'x', true)} ${formatConst(d)}$ を解きなさい。`,
        answer: `$x = ${ansFrac}$`,
        explanation: `移項して $${den}x = ${num}$、よって $x = ${ansFrac}$`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g1_relation_choice': {
      const divisor = pick([5, 6, 7, 8, 9]);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '文字と式',
        category: 'thinking',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 4,
        prompt: `正の整数 $a$ を $${divisor}$ で割ったときの商を $b$、余りを $c$ とする。このとき、$a$、$b$、$c$ の関係を表した等式として正しいものを、次の**ア**〜**エ**から1つ選び、記号を書きなさい。`,
        choicesLayout: 'horizontal',
        choices: [
          { label: 'ア', content: `$\\dfrac{a}{${divisor}} = b + c$` },
          { label: 'イ', content: `$a = ${divisor}b + c$` },
          { label: 'ウ', content: `$${divisor}a = b + c$` },
          { label: 'エ', content: `$\\dfrac{a + c}{${divisor}} = b$` },
        ],
        answer: `イ`,
        explanation: `（わられる数）＝（わる数）×（商）＋（余り）より、$a = ${divisor}b + c$。`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g2_poly_calc': {
      const a1 = randInt(2, 5);
      const b1 = randInt(-4, 4) || 2;
      const k = randInt(2, 3);
      const a2 = randInt(1, 4);
      const b2 = randInt(-4, 4) || -3;
      const resA = a1 - k * a2;
      const resB = b1 - k * b2;
      const expr1 = `${formatCoeff(a1, 'x', true)} ${formatCoeff(b1, 'y')}`.trim();
      const expr2 = `${formatCoeff(a2, 'x', true)} ${formatCoeff(b2, 'y')}`.trim();
      const ansParts = [
        resA !== 0 ? formatCoeff(resA, 'x', true) : '',
        resB !== 0 ? formatCoeff(resB, 'y', resA === 0) : '',
      ]
        .filter(Boolean)
        .join(' ');
      const ans = ansParts || '0';
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '式の計算',
        category: 'knowledge',
        difficulty: 'basic',
        points: def?.defaultPoints ?? 4,
        prompt: `$(${expr1}) - ${k}(${expr2})$ を計算しなさい。`,
        answer: `$${ans}$`,
        explanation: `かっこをはずすと $${expr1} - ${k * a2}x ${formatCoeff(-k * b2, 'y')} = ${ans}$`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g2_simultaneous_eq': {
      const xSol = randInt(-5, 6);
      const ySol = randInt(-5, 6);
      let a1 = 1;
      let b1 = 1;
      let a2 = 2;
      let b2 = 3;
      let attempts = 0;
      while (attempts < 20) {
        attempts++;
        a1 = pick([-2, -1, 1, 2, 3]);
        b1 = pick([-2, -1, 1, 2, 3]);
        a2 = pick([1, 2, 3, 4]);
        b2 = pick([-3, -2, 1, 2, 3, 5]);
        const det = a1 * b2 - a2 * b1;
        if (Math.abs(det) >= 2 && Math.abs(det) <= 11) break;
      }
      const c1 = a1 * xSol + b1 * ySol;
      const c2 = a2 * xSol + b2 * ySol;
      const eq1 = `${formatCoeff(a1, 'x', true)} ${formatCoeff(b1, 'y')} = ${c1}`.trim();
      const eq2 = `${formatCoeff(a2, 'x', true)} ${formatCoeff(b2, 'y')} = ${c2}`.trim();
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '連立方程式',
        category: 'knowledge',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 5,
        prompt: `連立方程式 $\\begin{cases} ${eq1} \\\\ ${eq2} \\end{cases}$ を解きなさい。`,
        answer: `$x = ${xSol}、\\; y = ${ySol}$`,
        explanation: `加減法または代入法で解くと、$x = ${xSol}$、$y = ${ySol}$。`,
        answerBoxSize: 'medium',
        generatorOptions: options,
      };
    }

    case 'g2_number_proof': {
      const variants = [
        {
          prompt: `2けたの正の整数と、その数の十の位の数と一の位の数を入れかえた数の和が $11$ の倍数になることは、文字式を使って次のように説明できる。[[blank:あ]]、[[blank:い]] に当てはまる適切な式を書き、[[blank:う]] に続きを書いて説明を完成させなさい。`,
          boxTitle: '説明',
          boxContent: `もとの2けたの正の整数の十の位の数を $a$、一の位の数を $b$ とすると、もとの整数は [[blank:あ]]、入れかえた整数は [[blank:い]] と表される。\nこの2つの数の和は、`,
          answerAreaLabel: 'う',
          answer: `あ：$10a + b$、い：$10b + a$、う：$(10a + b) + (10b + a) = 11a + 11b = 11(a + b)$。$a + b$ は整数だから、$11(a + b)$ は $11$ の倍数である。`,
          explanation: `各位の数を文字で表し、$11 \\times (\\text{整数})$ の形に変形して結論づける。`,
        },
        {
          prompt: `連続する3つの整数の和が $3$ の倍数になることは、文字式を使って次のように説明できる。[[blank:あ]] に当てはまる適切な式を書き、[[blank:い]] に続きを書いて説明を完成させなさい。`,
          boxTitle: '説明',
          boxContent: `もっとも小さい整数を $n$ とすると、連続する3つの整数は $n$、$n + 1$、[[blank:あ]] と表される。\nこれらの和は、`,
          answerAreaLabel: 'い',
          answer: `あ：$n + 2$、い：$n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$。$n + 1$ は整数だから、$3(n + 1)$ は $3$ の倍数である。`,
          explanation: `連続する3つの整数を $n, n+1, n+2$ とおき、和を $3(n+1)$ の形にまとめる。`,
        },
      ];
      const chosen = pick(variants);
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '式の利用',
        category: 'thinking',
        difficulty: 'advanced',
        points: def?.defaultPoints ?? 6,
        prompt: chosen.prompt,
        boxedBlock: {
          title: chosen.boxTitle,
          content: chosen.boxContent,
          answerAreaLabel: chosen.answerAreaLabel,
        },
        answer: chosen.answer,
        explanation: chosen.explanation,
        answerBoxSize: 'proof',
        generatorOptions: options,
      };
    }

    case 'g3_expand_factor': {
      const isFactor = pick([true, false]);
      const p = randInt(-7, 7) || 3;
      const q = randInt(-7, 7) || -4;
      const sum = p + q;
      const prod = p * q;
      const expanded = `x^2 ${formatCoeff(sum, 'x')} ${formatConst(prod)}`.replace(/\s+/g, ' ').trim();
      const factored =
        p === q
          ? `(x ${formatConst(p)})^2`
          : `(x ${formatConst(p)})(x ${formatConst(q)})`;
      if (isFactor) {
        return {
          id,
          recipeId,
          grade: 3,
          unitName: '多項式',
          category: 'knowledge',
          difficulty: 'basic',
          points: def?.defaultPoints ?? 4,
          prompt: `$${expanded}$ を因数分解しなさい。`,
          answer: `$${factored}$`,
          explanation: `和が $${sum}$、積が $${prod}$ となる2数は $${p}$ と $${q}$ なので、$${factored}$。`,
          answerBoxSize: 'small',
          generatorOptions: options,
        };
      }
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '多項式',
        category: 'knowledge',
        difficulty: 'basic',
        points: def?.defaultPoints ?? 4,
        prompt: `$${factored}$ を展開しなさい。`,
        answer: `$${expanded}$`,
        explanation: `乗法公式より、$x^2 + (${p} ${formatConst(q)})x + (${p}) \\times (${q}) = ${expanded}$。`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g3_sqrt_calc': {
      const base = pick([2, 3, 5]);
      const k = pick([1, 2, 3]);
      const m = pick([2, 3, 4]);
      const sign = pick([1, -1]);
      const num = k * base;
      const rad = m * m * base;
      const totalCoeff = k + sign * m;
      const ansStr = formatSqrtTerm(totalCoeff, base);
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '平方根',
        category: 'knowledge',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 4,
        prompt: `$\\dfrac{${num}}{\\sqrt{${base}}} ${sign > 0 ? '+' : '-'} \\sqrt{${rad}}$ を計算しなさい。`,
        answer: `$${ansStr}$`,
        explanation: `分母を有理化すると $${formatSqrtTerm(k, base)}$、また $\\sqrt{${rad}} = ${formatSqrtTerm(m, base)}$ なので、$${formatSqrtTerm(k, base)} ${sign > 0 ? '+' : '-'} ${formatSqrtTerm(m, base)} = ${ansStr}$。`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g3_sqrt_natural': {
      const n = pick([9, 12, 15, 18, 20]);
      const vals: number[] = [];
      for (let k = 1; k * k < n; k++) {
        vals.push(n - k * k);
      }
      vals.sort((a, b) => a - b);
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '平方根',
        category: 'thinking',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 4,
        prompt: `$\\sqrt{${n} - a}$ の値が自然数となるような自然数 $a$ を、すべて求めなさい。`,
        answer: `$a = ${vals.join('、\\; ')}$`,
        explanation: `$${n} - a$ が $${n}$ 未満の平方数になるとき、$a = ${vals.join(', ')}$。`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g3_quad_eq_factor': {
      const mode = pick(['common', 'trinomial']);
      if (mode === 'common') {
        const k = randInt(2, 9) * pick([1, -1]);
        const eq = `x^2 ${formatCoeff(-k, 'x')} = 0`;
        const roots = [0, k].sort((a, b) => a - b);
        return {
          id,
          recipeId,
          grade: 3,
          unitName: '二次方程式',
          category: 'knowledge',
          difficulty: 'standard',
          points: def?.defaultPoints ?? 4,
          prompt: `二次方程式 $${eq}$ を解きなさい。`,
          answer: `$x = ${roots[0]}、\\; ${roots[1]}$`,
          explanation: `$x(x ${formatConst(-k)}) = 0$ より、$x = ${roots[0]},\\; ${roots[1]}$。`,
          answerBoxSize: 'small',
          generatorOptions: options,
        };
      }
      const r1 = randInt(-6, 6) || 2;
      let r2 = randInt(-6, 6) || -3;
      if (r1 === r2) r2 = r1 + 2;
      const b = -(r1 + r2);
      const c = r1 * r2;
      const eq = `x^2 ${formatCoeff(b, 'x')} ${formatConst(c)} = 0`.replace(/\s+/g, ' ').trim();
      const sorted = [r1, r2].sort((a, b2) => a - b2);
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '二次方程式',
        category: 'knowledge',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 4,
        prompt: `二次方程式 $${eq}$ を解きなさい。`,
        answer: `$x = ${sorted[0]}、\\; ${sorted[1]}$`,
        explanation: `$(x ${formatConst(-r1)})(x ${formatConst(-r2)}) = 0$ より、$x = ${sorted[0]},\\; ${sorted[1]}$。`,
        answerBoxSize: 'small',
        generatorOptions: options,
      };
    }

    case 'g3_quad_eq_formula': {
      const pool: Array<[number, number, number]> = [
        [1, 3, -1],
        [1, -5, 2],
        [1, 5, 1],
        [2, 3, -1],
        [2, -5, 1],
        [3, 5, -1],
        [2, 7, 1],
        [1, -3, -2],
      ];
      const [a, b, c] = pick(pool);
      const D = b * b - 4 * a * c;
      const { out, inside } = simplifySqrt(D);
      const den = 2 * a;
      const g = gcd(gcd(Math.abs(b), out), den);
      const nb = -b / g;
      const nOut = out / g;
      const nDen = den / g;
      const sqrtPart = nOut === 1 ? `\\sqrt{${inside}}` : `${nOut}\\sqrt{${inside}}`;
      const ansFrac =
        nDen === 1 ? `${nb} \\pm ${sqrtPart}` : `\\dfrac{${nb} \\pm ${sqrtPart}}{${nDen}}`;
      const eq = `${formatCoeff(a, 'x^2', true)} ${formatCoeff(b, 'x')} ${formatConst(c)} = 0`;
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '二次方程式',
        category: 'knowledge',
        difficulty: 'standard',
        points: def?.defaultPoints ?? 5,
        prompt: `二次方程式 $${eq}$ を解きなさい。`,
        answer: `$x = ${ansFrac}$`,
        explanation: `解の公式より、$x = \\dfrac{${-b} \\pm \\sqrt{(${b})^2 - 4 \\times ${a} \\times (${c})}}{2 \\times ${a}} = ${ansFrac}$。`,
        answerBoxSize: 'medium',
        generatorOptions: options,
      };
    }

    default:
      return {
        id,
        recipeId: 'custom',
        grade: 1,
        unitName: '自由記述',
        category: 'knowledge',
        difficulty: 'standard',
        points: 4,
        prompt: `新しい問題文を入力してください。例：$\\dfrac{1}{2}x + 3 = 7$ を解きなさい。`,
        answer: `$x = 8$`,
        explanation: `解説・途中式を入力します。`,
        answerBoxSize: 'small',
      };
  }
}

export function createStarterExamDocument(): TestDocument {
  const now = new Date().toISOString();
  return {
    id: createId('test'),
    title: '令和8年度 実力テスト（サンプル）',
    subtitle: '第3学年 数学',
    grade: 3,
    durationMinutes: 50,
    layout: 'A4_PORTRAIT',
    includeCoverPage: true,
    showStudentHeader: false,
    createdAt: now,
    updatedAt: now,
    sections: [
      {
        id: createId('sec'),
        titlePrefix: '【問 1】',
        leadText: '各問いに答えなさい。',
        questions: [
          {
            id: createId('q'),
            recipeId: 'g1_signed_arithmetic',
            grade: 1,
            unitName: '正負の数',
            category: 'knowledge',
            difficulty: 'basic',
            points: 3,
            prompt: '$5 - 6$ を計算しなさい。',
            answer: '$-1$',
            explanation: '$5 - 6 = -1$',
            answerBoxSize: 'small',
            generatorOptions: { integerOnly: true },
          },
          {
            id: createId('q'),
            recipeId: 'g3_sqrt_calc',
            grade: 3,
            unitName: '平方根',
            category: 'knowledge',
            difficulty: 'standard',
            points: 4,
            prompt: '$\\dfrac{2}{\\sqrt{2}} + \\sqrt{18}$ を計算しなさい。',
            answer: '$4\\sqrt{2}$',
            explanation: '$\\dfrac{2}{\\sqrt{2}} = \\sqrt{2}$、$\\sqrt{18} = 3\\sqrt{2}$ より、$4\\sqrt{2}$。',
            answerBoxSize: 'small',
          },
          {
            id: createId('q'),
            recipeId: 'g2_simultaneous_eq',
            grade: 2,
            unitName: '連立方程式',
            category: 'knowledge',
            difficulty: 'standard',
            points: 5,
            prompt: '連立方程式 $\\begin{cases} y - x = 7 \\\\ 2x + 3y = 11 \\end{cases}$ を解きなさい。',
            answer: '$x = -2、\\; y = 5$',
            explanation: '$y = x + 7$ を代入して $5x = -10$、$x = -2, y = 5$。',
            answerBoxSize: 'medium',
          },
          {
            id: createId('q'),
            recipeId: 'g3_quad_eq_factor',
            grade: 3,
            unitName: '二次方程式',
            category: 'knowledge',
            difficulty: 'standard',
            points: 4,
            prompt: '二次方程式 $x^2 - 5x = 0$ を解きなさい。',
            answer: '$x = 0、\\; 5$',
            explanation: '$x(x - 5) = 0$ より $x = 0,\\; 5$。',
            answerBoxSize: 'small',
          },
          {
            id: createId('q'),
            recipeId: 'g2_probability_balls',
            grade: 2,
            unitName: '確率',
            category: 'knowledge',
            difficulty: 'standard',
            points: 4,
            prompt: '赤玉 $2$ 個、白玉 $3$ 個が入っている袋がある。この袋から玉を同時に $2$ 個取り出すとき、少なくとも $1$ 個は赤玉である確率を求めなさい。',
            diagram: { kind: 'probability', variant: 'balls', redCount: 2, whiteCount: 3 },
            answer: '$\\dfrac{7}{10}$',
            explanation: '全 $10$ 通りのうち2個とも白玉は $3$ 通りなので、$1 - \\dfrac{3}{10} = \\dfrac{7}{10}$。',
            answerBoxSize: 'small',
          },
          {
            id: createId('q'),
            recipeId: 'g2_boxplot',
            grade: 2,
            unitName: 'データの比較',
            category: 'thinking',
            difficulty: 'standard',
            points: 4,
            prompt: 'データは、ある13人の先月読んだ本の冊数を調べた結果である。図は、このデータを箱ひげ図に表したものである。図の [[blank:あ]] に当てはまる適切な数を書きなさい。',
            diagram: {
              kind: 'boxplot',
              orientation: 'horizontal',
              unit: '冊',
              axisMin: 0,
              axisMax: 18,
              axisStep: 5,
              series: [{ label: '', min: 1, q1: 4, median: 6, q3: 7.5, max: 17 }],
              blankField: 'q3',
              blankLabel: 'あ',
              rawDataList: [4, 7, 3, 10, 7, 6, 7, 8, 17, 1, 4, 5, 6],
            },
            answer: '$7.5$',
            explanation: '小さい順に並べると 1,3,4,4,5,6,6,7,7,7,8,10,17。上位6個の中央値は $(7+8)\\div 2 = 7.5$。',
            answerBoxSize: 'small',
          },
          {
            id: createId('q'),
            recipeId: 'g2_parallel_angles',
            grade: 2,
            unitName: '平行と合同',
            category: 'knowledge',
            difficulty: 'basic',
            points: 4,
            prompt: '図において、$m \\parallel n$ のとき、$\\angle x$ の大きさを求めなさい。',
            diagram: {
              kind: 'plane_angle',
              variant: 'parallel_triangle',
              angle1: 50,
              angle2: 57,
              unknownLabel: 'x',
            },
            answer: '$107^{\\circ}$',
            explanation: '同位角・対頂角と外角の性質より $\\angle x = 50^{\\circ} + 57^{\\circ} = 107^{\\circ}$。',
            answerBoxSize: 'small',
          },
          {
            id: createId('q'),
            recipeId: 'g1_construction',
            grade: 1,
            unitName: '平面図形（作図）',
            category: 'thinking',
            difficulty: 'standard',
            points: 5,
            prompt: '図のように、円 $\\mathrm{O}$ の円周上に点 $\\mathrm{A}$ がある。点 $\\mathrm{A}$ が接点となるように、この円の接線 $\\ell$ を、定規とコンパスを使って作図しなさい。ただし、接線 $\\ell$ を表す文字 $\\ell$ も書き、作図に用いた線は消さないこと。',
            diagram: {
              kind: 'construction',
              variant: 'circle_tangent',
              pointLabel: 'A',
              lineLabel: 'ℓ',
            },
            answer: '半直線 $\\mathrm{OA}$ を延長し、点 $\\mathrm{A}$ を通る垂線 $\\ell$ を作図する。',
            explanation: '円の接線は接点を通る半径に垂直である。',
            answerBoxSize: 'construction',
          },
        ],
      },
      {
        id: createId('sec'),
        titlePrefix: '【問 2】',
        leadText: '関数・空間図形・証明の各問いに答えなさい。',
        questions: [
          {
            id: createId('q'),
            recipeId: 'g3_quadratic_graph',
            grade: 3,
            unitName: '関数 y=ax²',
            category: 'thinking',
            difficulty: 'standard',
            points: 5,
            prompt: '図は、関数 $y = \\dfrac{1}{2}x^2$ のグラフ上に、$x$ 座標がそれぞれ $-2$、$4$ である $2$ 点 $\\mathrm{A}$、$\\mathrm{B}$ をとったものである。$2$ 点 $\\mathrm{A}$、$\\mathrm{B}$ を通る直線の式を求めなさい。',
            diagram: {
              kind: 'function_graph',
              variant: 'quadratic',
              xMin: -5,
              xMax: 5,
              yMin: -2,
              yMax: 10,
              quadA: 0.5,
              pointX1: -2,
              pointX2: 4,
            },
            answer: '$y = x + 4$',
            explanation: '$\\mathrm{A}(-2, 2),\\; \\mathrm{B}(4, 8)$ を通る直線の傾きは $1$、切片は $4$。',
            answerBoxSize: 'small',
          },
          {
            id: createId('q'),
            recipeId: 'g1_solid_cone',
            grade: 3,
            unitName: '空間図形・三平方',
            category: 'thinking',
            difficulty: 'advanced',
            points: 6,
            prompt: '底面の半径が $2\\,\\mathrm{cm}$、母線の長さが $6\\,\\mathrm{cm}$ の円錐がある。この円錐の体積と、図のように底面の円周上の点 $\\mathrm{A}$ から側面を $1$ 周して同じ点にもどるように最も短く糸を巻いたときの糸の長さを求めなさい。',
            diagram: {
              kind: 'solid_3d',
              shape: 'cone',
              a: 2,
              b: 6,
              unit: 'cm',
              showShortestString: true,
            },
            answer: '体積：$\\dfrac{16\\sqrt{2}}{3}\\pi\\,\\mathrm{cm}^3$、糸の長さ：$6\\sqrt{3}\\,\\mathrm{cm}$',
            explanation: '高さは $\\sqrt{6^2 - 2^2} = 4\\sqrt{2}\\,\\mathrm{cm}$。展開図の中心角は $120^{\\circ}$ なので最短の糸は $6\\sqrt{3}\\,\\mathrm{cm}$。',
            answerBoxSize: 'medium',
          },
          {
            id: createId('q'),
            recipeId: 'g2_triangle_proof',
            grade: 2,
            unitName: '図形の証明',
            category: 'thinking',
            difficulty: 'advanced',
            points: 6,
            prompt: '図の長方形 $\\mathrm{ABCD}$ において、$\\mathrm{EB} = \\mathrm{QF}$、$\\mathrm{EB} \\parallel \\mathrm{QF}$ であるとき、$\\triangle\\mathrm{PEB} \\equiv \\triangle\\mathrm{PQF}$ であることを証明しなさい。[[blank:え]] に証明の続きを書き、完成させなさい。',
            diagram: {
              kind: 'proof_figure',
              variant: 'rectangle_segments',
            },
            boxedBlock: {
              title: '証明',
              content: '$\\triangle\\mathrm{PEB}$ と $\\triangle\\mathrm{PQF}$ で、\n仮定より、$\\mathrm{EB} = \\mathrm{QF}$ ……①',
              answerAreaLabel: 'え',
            },
            answer: '平行線の錯角より $\\angle\\mathrm{PEB} = \\angle\\mathrm{PQF}$ ……②、$\\angle\\mathrm{PBE} = \\angle\\mathrm{PFQ}$ ……③。①〜③より1組の辺とその両端の角がそれぞれ等しいので $\\triangle\\mathrm{PEB} \\equiv \\triangle\\mathrm{PQF}$。',
            explanation: '長方形の平行辺の錯角を利用する。',
            answerBoxSize: 'proof',
          },
        ],
      },
    ],
  };
}

export function getRecipesFiltered(
  grade: GradeLevel | 'all',
  domain: RecipeDomain | 'all'
): RecipeDefinition[] {
  return MATH_RECIPES.filter((r) => {
    if (grade !== 'all' && r.grade !== grade) return false;
    if (domain !== 'all' && r.domain !== domain) return false;
    return true;
  });
}
