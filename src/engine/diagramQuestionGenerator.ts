import {
  DiagramSpec,
  MathRecipeId,
  QuestionItem,
  RecipeDefinition,
} from '../types/test';

export const DIAGRAM_RECIPES: RecipeDefinition[] = [
  // Statistics & Probability
  {
    id: 'g2_boxplot',
    domain: 'statistics',
    grade: 2,
    unitName: 'データの比較',
    label: '箱ひげ図（横型穴埋め／縦型A・B比較）',
    description: '生データから四分位数を求める穴埋め、または2群比較の箱ひげ図問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g1_freq_table',
    domain: 'statistics',
    grade: 1,
    unitName: 'データの活用',
    label: '度数分布表（相対度数・一部消去表）',
    description: 'A中・B中比較や、一部が網掛けで消えた度数分布表の読み取り問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
    hasDiagram: true,
  },
  {
    id: 'g1_histogram',
    domain: 'statistics',
    grade: 1,
    unitName: 'データの活用',
    label: 'ヒストグラム・度数折れ線',
    description: '階級値・最頻値・中央値・合計人数を読み取るヒストグラム問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g1_pie_chart',
    domain: 'statistics',
    grade: 1,
    unitName: 'データの活用',
    label: '円グラフ（割合と人数の計算）',
    description: 'アンケートの円グラフから該当人数や中心角を求める問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g2_probability_balls',
    domain: 'statistics',
    grade: 2,
    unitName: '確率',
    label: '袋から玉を取り出す確率（図付き）',
    description: '赤玉・白玉の袋イラスト付きで「少なくとも1個は赤玉」等の確率を求める',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g2_probability_dice',
    domain: 'statistics',
    grade: 2,
    unitName: '確率',
    label: '2つのさいころの確率（図付き）',
    description: '2つのさいころのイラスト付きで和や積の確率を求める定番問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
    hasDiagram: true,
  },

  // Functions & Graphs
  {
    id: 'g1_proportion_graph',
    domain: 'function',
    grade: 1,
    unitName: '比例と反比例',
    label: '比例・反比例のグラフ',
    description: '方眼上の双曲線または直線から関数の式を読み取る問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g1_inverse_table',
    domain: 'function',
    grade: 1,
    unitName: '比例と反比例',
    label: '反比例の表（穴埋め）',
    description: '入試PDF形式の対応表から空欄［い］に当てはまる数を求める問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 3,
    hasDiagram: true,
  },
  {
    id: 'g2_linear_function',
    domain: 'function',
    grade: 2,
    unitName: '一次関数',
    label: '一次関数のグラフと2直線の交点',
    description: '2直線の式と交点座標を正確に計算できるグラフ問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
    hasDiagram: true,
  },
  {
    id: 'g2_travel_graph',
    domain: 'function',
    grade: 2,
    unitName: '一次関数の利用',
    label: '速さと時間のグラフ（ダイヤグラム）',
    description: '出発・停止・引き返し・再出発を表す入試頻出の折れ線グラフ問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'advanced',
    defaultPoints: 6,
    hasDiagram: true,
  },
  {
    id: 'g3_quadratic_graph',
    domain: 'function',
    grade: 3,
    unitName: '関数 y=ax²',
    label: '二次関数 y=ax² と直線の交点・面積',
    description: '放物線と2点A, Bを通る直線の式や変域を求める問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
    hasDiagram: true,
  },

  // Plane Geometry, Construction, Proofs & Pythagorean
  {
    id: 'g2_parallel_angles',
    domain: 'geometry',
    grade: 2,
    unitName: '平行と合同',
    label: '平行線と角（∠xを求める）',
    description: 'm∥n の同位角・錯角・くの字角から ∠x を求める図形問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g3_circle_angle',
    domain: 'geometry',
    grade: 3,
    unitName: '円周角の定理',
    label: '円周角と中心角（∠xを求める）',
    description: '円Oと円周角・中心角・二等辺三角形を用いた角度問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g1_construction',
    domain: 'geometry',
    grade: 1,
    unitName: '平面図形（作図）',
    label: '作図問題（接線・二等分線・垂線）',
    description: '問題図とコンパス弧入り模範解答図を自動ペア生成する作図問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
    hasDiagram: true,
  },
  {
    id: 'g2_triangle_proof',
    domain: 'geometry',
    grade: 2,
    unitName: '図形の証明',
    label: '三角形の合同・相似の証明（図＋証明枠）',
    description: '入試PDF風の長方形内交差線分や平行線ちょうちょ型の証明問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'advanced',
    defaultPoints: 7,
    hasDiagram: true,
  },
  {
    id: 'g3_pythagorean',
    domain: 'geometry',
    grade: 3,
    unitName: '三平方の定理',
    label: '三平方の定理（直角三角形・円の弦）',
    description: '直角三角形の辺の長さや円の弦の長さをルート簡単化つきで算出',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
    hasDiagram: true,
  },

  // 3D Solids
  {
    id: 'g1_solid_cone',
    domain: 'solid',
    grade: 3,
    unitName: '空間図形・三平方',
    label: '円錐（体積・表面積・最短の糸）',
    description: '母線と底面半径から体積や側面1周の最短の糸の長さを求める問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'advanced',
    defaultPoints: 5,
    hasDiagram: true,
  },
  {
    id: 'g1_solid_prism_cube',
    domain: 'solid',
    grade: 1,
    unitName: '空間図形',
    label: '立方体・直方体（体積・表面積・対角線）',
    description: '隠れ破線つきの見取り図で体積・表面積・空間対角線を求める問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    hasDiagram: true,
  },
  {
    id: 'g1_solid_pyramid',
    domain: 'solid',
    grade: 1,
    unitName: '空間図形',
    label: '正四角錐・三角錐（体積・高さ）',
    description: '正四角錐や三角錐の見取り図と体積計算問題',
    defaultCategory: 'thinking',
    defaultDifficulty: 'standard',
    defaultPoints: 5,
    hasDiagram: true,
  },
  {
    id: 'g1_solid_sphere',
    domain: 'solid',
    grade: 1,
    unitName: '空間図形',
    label: '球（体積・表面積）',
    description: '赤道楕円入りの球の図から体積・表面積を求める問題',
    defaultCategory: 'knowledge',
    defaultDifficulty: 'basic',
    defaultPoints: 4,
    hasDiagram: true,
  },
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

function simplifySqrt(n: number): { out: number; inside: number } {
  let out = 1;
  let inside = Math.max(0, Math.round(n));
  if (inside === 0) return { out: 0, inside: 1 };
  for (let d = 2; d * d <= inside; d++) {
    while (inside % (d * d) === 0) {
      out *= d;
      inside /= d * d;
    }
  }
  return { out, inside };
}

function formatSqrt(n: number): string {
  const { out, inside } = simplifySqrt(n);
  if (inside === 1) return `${out}`;
  if (out === 1) return `\\sqrt{${inside}}`;
  return `${out}\\sqrt{${inside}}`;
}

function formatFrac(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  if (d === 1) return `${n}`;
  return `\\dfrac{${n}}{${d}}`;
}

export function computeQuartiles(raw: number[]): {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
} {
  const sorted = [...raw].sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) return { min: 0, q1: 0, median: 0, q3: 0, max: 0 };
  const medOf = (arr: number[]): number => {
    const m = arr.length;
    if (m === 0) return 0;
    const mid = Math.floor(m / 2);
    return m % 2 === 1 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
  };
  const mid = Math.floor(n / 2);
  const lower = sorted.slice(0, mid);
  const upper = n % 2 === 1 ? sorted.slice(mid + 1) : sorted.slice(mid);
  return {
    min: sorted[0],
    q1: medOf(lower),
    median: medOf(sorted),
    q3: medOf(upper),
    max: sorted[n - 1],
  };
}

export function generateDiagramQuestion(
  recipeId: MathRecipeId,
  id: string
): QuestionItem | null {
  switch (recipeId) {
    case 'g2_boxplot': {
      const isVertical = pick([false, false, true]);
      if (!isVertical) {
        // Generate 13 integers with clean Q1, Med, Q3
        const min = randInt(1, 3);
        const q1 = min + randInt(2, 4);
        const med = q1 + randInt(2, 3);
        const q3 = med + randInt(2, 4);
        const max = q3 + randInt(4, 8);
        const raw = [
          min,
          min + 1,
          q1,
          q1,
          q1 + 1,
          med - 1,
          med,
          med + 1,
          q3 - 1,
          q3,
          q3,
          max - 2,
          max,
        ];
        // Shuffle copy
        const shuffled = [...raw].sort(() => Math.random() - 0.5);
        const stats = computeQuartiles(shuffled);
        const blankField = pick(['q1', 'median', 'q3'] as const);
        const blankVal = stats[blankField];
        return {
          id,
          recipeId,
          grade: 2,
          unitName: 'データの比較',
          category: 'thinking',
          difficulty: 'standard',
          points: 4,
          prompt: `データは、ある13人の先月読んだ本の冊数を調べた結果である。図は、このデータを箱ひげ図に表したものである。図の [[blank:あ]] に当てはまる適切な数を書きなさい。`,
          diagram: {
            kind: 'boxplot',
            orientation: 'horizontal',
            unit: '冊',
            axisMin: Math.max(0, stats.min - 1),
            axisMax: stats.max + 1,
            axisStep: 5,
            series: [{ label: '', ...stats }],
            blankField,
            blankLabel: 'あ',
            rawDataList: shuffled,
          },
          answer: `$${blankVal}$`,
          explanation: `データを小さい順に並べると「${[...shuffled].sort((a, b) => a - b).join(', ')}」。13個の中央値は7番目（$${stats.median}$）、第1四分位数は下位6個の中央（$${stats.q1}$）、第3四分位数は上位6個の中央（$${stats.q3}$）。よって [[blank:あ]] $= ${blankVal}$。`,
          answerBoxSize: 'small',
        };
      }
      // Vertical A vs B comparison
      const aMin = randInt(40, 48) * 10;
      const aQ1 = aMin + randInt(8, 12) * 10;
      const aMed = aQ1 + randInt(6, 10) * 10;
      const aQ3 = aMed + randInt(5, 8) * 10;
      const aMax = aQ3 + randInt(7, 11) * 10;
      const bMin = randInt(32, 38) * 10;
      const bQ1 = bMin + randInt(10, 14) * 10;
      const bMed = bQ1 + randInt(14, 18) * 10;
      const bQ3 = bMed + randInt(7, 10) * 10;
      const bMax = Math.min(800, bQ3 + randInt(3, 5) * 10);
      const iqrA = aQ3 - aQ1;
      const iqrB = bQ3 - bQ1;
      const smaller = iqrA < iqrB ? 'A' : 'B';
      return {
        id,
        recipeId,
        grade: 2,
        unitName: 'データの比較',
        category: 'thinking',
        difficulty: 'standard',
        points: 4,
        prompt: `図は、紙飛行機 A、B をそれぞれ25回飛ばしたときの飛距離の測定結果を箱ひげ図に表したものである。四分位範囲がより小さいのは A、B のどちらか答えなさい。また、A の四分位範囲を求めなさい。`,
        diagram: {
          kind: 'boxplot',
          orientation: 'vertical',
          unit: 'cm',
          axisMin: 300,
          axisMax: 850,
          axisStep: 100,
          series: [
            { label: 'A', min: aMin, q1: aQ1, median: aMed, q3: aQ3, max: aMax },
            { label: 'B', min: bMin, q1: bQ1, median: bMed, q3: bQ3, max: bMax },
          ],
        },
        answer: `${smaller}、A の四分位範囲は $${iqrA}\\,\\mathrm{cm}$`,
        explanation: `A の四分位範囲は $${aQ3} - ${aQ1} = ${iqrA}$、B の四分位範囲は $${bQ3} - ${bQ1} = ${iqrB}$。したがって ${smaller} の方が小さい。`,
        answerBoxSize: 'medium',
      };
    }

    case 'g1_freq_table': {
      const start = pick([10, 15, 20]);
      const width = pick([3, 4, 5]);
      // Total = 40 or 50 for super clean 2-decimal relative frequencies
      const total = 40;
      const f0 = randInt(3, 6);
      const f1 = randInt(7, 11);
      const f2 = randInt(10, 14);
      const f3 = randInt(5, 9);
      const f4 = total - (f0 + f1 + f2 + f3);
      const freqs = [f0, f1, f2, f3, Math.max(2, f4)];
      const sum = freqs.reduce((a, b) => a + b, 0);
      const targetIdx = 4;
      const lo = start + targetIdx * width;
      const hi = lo + width;
      const rel = (freqs[targetIdx] / sum).toFixed(2);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: 'データの活用',
        category: 'thinking',
        difficulty: 'standard',
        points: 5,
        prompt: `表は、あるクラスの生徒 $${sum}$ 人のハンドボール投げの記録をまとめた度数分布表である。記録が $${lo}\\,\\mathrm{m}$ 以上 $${hi}\\,\\mathrm{m}$ 未満の階級の相対度数を求めなさい。また、階級の幅を答えなさい。`,
        diagram: {
          kind: 'frequency_table',
          unit: 'm',
          groupALabel: '度数（人）',
          classStart: start,
          classWidth: width,
          freqA: freqs,
          showRelativeFreq: false,
          maskedRows: [],
        },
        answer: `相対度数：$${rel}$、階級の幅：$${width}\\,\\mathrm{m}$`,
        explanation: `相対度数は $\\dfrac{${freqs[targetIdx]}}{${sum}} = ${rel}$。階級の幅は $${start + width} - ${start} = ${width}\\,\\mathrm{m}$。`,
        answerBoxSize: 'medium',
      };
    }

    case 'g1_histogram': {
      const start = pick([0, 10, 20]);
      const width = pick([5, 10]);
      const freqs = [randInt(2, 5), randInt(6, 10), randInt(8, 12), randInt(4, 8), randInt(1, 4)];
      const total = freqs.reduce((a, b) => a + b, 0);
      const maxVal = Math.max(...freqs);
      const modeIdx = freqs.indexOf(maxVal);
      const modeClassVal = start + modeIdx * width + width / 2;
      return {
        id,
        recipeId,
        grade: 1,
        unitName: 'データの活用',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図は、あるクラスの生徒の通学時間を調べた結果をヒストグラムと度数折れ線に表したものである。このクラスの合計人数と、最頻値（モード）を求めなさい。`,
        diagram: {
          kind: 'histogram',
          unit: '分',
          classStart: start,
          classWidth: width,
          frequencies: freqs,
          showPolygon: true,
          yLabel: '人数（人）',
        },
        answer: `合計 $${total}$ 人、最頻値 $${modeClassVal}$ 分`,
        explanation: `各階級の度数の和は $${freqs.join(' + ')} = ${total}$ 人。度数が最大の階級（$${start + modeIdx * width}$ 以上 $${start + (modeIdx + 1) * width}$ 未満）の階級値は $${modeClassVal}$ 分。`,
        answerBoxSize: 'medium',
      };
    }

    case 'g1_pie_chart': {
      const total = pick([40, 50, 80, 100]);
      const p1 = pick([30, 35, 40]);
      const p2 = pick([20, 25]);
      const p3 = pick([15, 20]);
      const p4 = 100 - p1 - p2 - p3;
      const ansCount = Math.round((total * p1) / 100);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: 'データの活用',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図は、全校生徒のうち $${total}$ 人を対象に好きな教科を調査した結果を円グラフに表したものである。「数学」と答えた生徒は何人か求めなさい。`,
        diagram: {
          kind: 'pie_chart',
          title: '好きな教科の割合',
          slices: [
            { label: '数学', value: p1 },
            { label: '英語', value: p2 },
            { label: '理科', value: p3 },
            { label: 'その他', value: p4 },
          ],
        },
        answer: `$${ansCount}$ 人`,
        explanation: `$${total} \\times \\dfrac{${p1}}{100} = ${ansCount}$ 人。`,
        answerBoxSize: 'small',
      };
    }

    case 'g2_probability_balls': {
      const red = randInt(2, 3);
      const white = randInt(2, 4);
      const n = red + white;
      const totalPairs = (n * (n - 1)) / 2;
      const whitePairs = (white * (white - 1)) / 2;
      const fav = totalPairs - whitePairs;
      const prob = formatFrac(fav, totalPairs);
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '確率',
        category: 'knowledge',
        difficulty: 'standard',
        points: 4,
        prompt: `赤玉 $${red}$ 個、白玉 $${white}$ 個が入っている袋がある。この袋から、玉を同時に $2$ 個取り出す。このとき、取り出した $2$ 個の玉のうち、少なくとも $1$ 個は赤玉である確率を求めなさい。ただし、どの玉が取り出されることも同様に確からしいものとする。`,
        diagram: {
          kind: 'probability',
          variant: 'balls',
          redCount: red,
          whiteCount: white,
        },
        answer: `$${prob}$`,
        explanation: `全組み合わせは $${totalPairs}$ 通り。2個とも白玉になるのは $${whitePairs}$ 通りなので、少なくとも1個が赤玉になるのは $${totalPairs} - ${whitePairs} = ${fav}$ 通り。よって $${prob}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g2_probability_dice': {
      const targets: Array<{ text: string; fav: number; detail: string }> = [
        { text: '出る目の数の積が $12$ になる', fav: 4, detail: '(2,6), (3,4), (4,3), (6,2) の4通り' },
        { text: '出る目の数の和が $7$ になる', fav: 6, detail: '(1,6), (2,5), (3,4), (4,3), (5,2), (6,1) の6通り' },
        { text: '出る目の数の和が $9$ 以上になる', fav: 10, detail: '和が9(4通り), 10(3通り), 11(2通り), 12(1通り) の計10通り' },
        { text: '出る目の数の積が $6$ になる', fav: 4, detail: '(1,6), (2,3), (3,2), (6,1) の4通り' },
      ];
      const t = pick(targets);
      const prob = formatFrac(t.fav, 36);
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '確率',
        category: 'knowledge',
        difficulty: 'standard',
        points: 4,
        prompt: `$2$ つのさいころを同時に投げるとき、${t.text}確率を求めなさい。ただし、どの目の出方も同様に確からしいものとする。`,
        diagram: {
          kind: 'probability',
          variant: 'dice',
          diceValues: [randInt(1, 6), randInt(1, 6)],
        },
        answer: `$${prob}$`,
        explanation: `全部で $6 \\times 6 = 36$ 通り。条件に合うのは ${t.detail} なので、$\\dfrac{${t.fav}}{36} = ${prob}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g1_proportion_graph': {
      const k = pick([-8, -6, -4, 4, 6, 8]);
      const sampleX = k % 2 === 0 ? 2 : 1;
      const sampleY = k / sampleX;
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '比例と反比例',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図は、$y$ が $x$ に反比例する関係のグラフであり、点 $(${sampleX},\\; ${sampleY})$ を通る。$y$ を $x$ の式で表しなさい。`,
        diagram: {
          kind: 'function_graph',
          variant: 'inverse',
          xMin: -6,
          xMax: 6,
          yMin: -6,
          yMax: 6,
          k,
        },
        answer: `$y = ${k < 0 ? '-' : ''}\\dfrac{${Math.abs(k)}}{x}$`,
        explanation: `反比例の式 $y = \\dfrac{a}{x}$ に $x = ${sampleX},\\; y = ${sampleY}$ を代入すると $a = ${k}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g1_inverse_table': {
      const k = pick([6, 8, 12, -6, -12]);
      const xValues = [-2, -1, 0, 1, 2];
      const blankIndex = pick([0, 4]);
      const blankX = xValues[blankIndex];
      const ans = k / blankX;
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '比例と反比例',
        category: 'knowledge',
        difficulty: 'basic',
        points: 3,
        prompt: `表は、$y$ が $x$ に反比例する関係を表したものである。表の [[blank:い]] に当てはまる適切な数を書きなさい。`,
        diagram: {
          kind: 'inverse_table',
          k,
          xValues,
          blankIndex,
          blankLabel: 'い',
        },
        answer: `$${ans}$`,
        explanation: `反比例なので $xy = ${k}$ が一定。$x = ${blankX}$ のとき $y = \\dfrac{${k}}{${blankX}} = ${ans}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g2_linear_function': {
      // Reverse-engineer integer intersection (ix, iy)
      const ix = randInt(-2, 3) || 2;
      const iy = randInt(-2, 4) || 3;
      const a1 = pick([1, 2]);
      const a2 = pick([-1, -2]);
      const b1 = iy - a1 * ix;
      const b2 = iy - a2 * ix;
      const fmtLine = (a: number, b: number) => {
        const ax = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
        if (b === 0) return `y = ${ax}`;
        return `y = ${ax} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
      };
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '一次関数',
        category: 'thinking',
        difficulty: 'standard',
        points: 5,
        prompt: `図は、$2$ つの一次関数 $${fmtLine(a1, b1)}$（実線）と $${fmtLine(a2, b2)}$（破線）のグラフを表したものである。この $2$ 直線の交点の座標を求めなさい。`,
        diagram: {
          kind: 'function_graph',
          variant: 'linear',
          xMin: -6,
          xMax: 6,
          yMin: -6,
          yMax: 6,
          a1,
          b1,
          a2,
          b2,
        },
        answer: `$(${ix},\\; ${iy})$`,
        explanation: `連立方程式を解くと $${a1}x ${b1 >= 0 ? '+' : '-'} ${Math.abs(b1)} = ${a2}x ${b2 >= 0 ? '+' : '-'} ${Math.abs(b2)}$ より $x = ${ix}$、$y = ${iy}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g2_travel_graph': {
      const v1 = pick([60, 80, 100]);
      const t1 = 5;
      const dStop = v1 * t1; // e.g. 400m
      const t2 = 6;
      const t3 = 10; // returns home in 4 min -> speed = dStop / 4
      const vBack = dStop / (t3 - t2);
      const t4 = 11;
      const dGoal = 1200;
      const t5 = 15;
      const vBike = dGoal / (t5 - t4);
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '一次関数の利用',
        category: 'thinking',
        difficulty: 'advanced',
        points: 6,
        prompt: `秋さんは、家から $${dGoal}\\,\\mathrm{m}$ 離れた図書館に向かって徒歩で出発し、途中で立ち止まったあと家まで引き返し、再び自転車で図書館へ向かった。図は、出発してから $x$ 分後の家からの距離を $y\\,\\mathrm{m}$ としてグラフに表したものである。$0 \\leqq x \\leqq ${t1}$ のときの徒歩の速さ（分速）と、$${t2} \\leqq x \\leqq ${t3}$ のときの $y$ を $x$ の式で表しなさい。`,
        diagram: {
          kind: 'function_graph',
          variant: 'travel',
          xMin: 0,
          xMax: 16,
          yMin: 0,
          yMax: 1300,
          travelPoints: [
            { x: 0, y: 0 },
            { x: t1, y: dStop },
            { x: t2, y: dStop },
            { x: t3, y: 0 },
            { x: t4, y: 0 },
            { x: t5, y: dGoal },
          ],
          caption: '秋さんのグラフ',
        },
        answer: `分速 $${v1}\\,\\mathrm{m}$、式：$y = -${vBack}x + ${vBack * t3}$`,
        explanation: `$0 \\leqq x \\leqq ${t1}$ で $${dStop}\\,\\mathrm{m}$ 進むので分速 $${v1}\\,\\mathrm{m}$。引き返す区間は $(${t2}, ${dStop})$ と $(${t3}, 0)$ を通る直線より傾き $-${vBack}$、切片 $${vBack * t3}$（帰りの自転車は分速 $${vBike}\\,\\mathrm{m}$）。`,
        answerBoxSize: 'medium',
      };
    }

    case 'g3_quadratic_graph': {
      const quadA = pick([0.5, 1]);
      const x1 = -2;
      const x2 = 4;
      const y1 = quadA * x1 * x1;
      const y2 = quadA * x2 * x2;
      const slope = quadA * (x1 + x2);
      const intercept = -quadA * x1 * x2;
      const aTex = quadA === 0.5 ? '\\dfrac{1}{2}' : '';
      const lineEq = `y = ${slope === 1 ? '' : slope}x + ${intercept}`;
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '関数 y=ax²',
        category: 'thinking',
        difficulty: 'standard',
        points: 5,
        prompt: `図は、関数 $y = ${aTex}x^2$ のグラフ上に、$x$ 座標がそれぞれ $${x1}$、$${x2}$ である $2$ 点 $\\mathrm{A}$、$\\mathrm{B}$ をとったものである。$2$ 点 $\\mathrm{A}$、$\\mathrm{B}$ を通る直線の式を求めなさい。`,
        diagram: {
          kind: 'function_graph',
          variant: 'quadratic',
          xMin: -5,
          xMax: 5,
          yMin: -2,
          yMax: quadA === 1 ? 18 : 10,
          quadA,
          pointX1: x1,
          pointX2: x2,
        },
        answer: `$${lineEq}$`,
        explanation: `$\\mathrm{A}(${x1}, ${y1}),\\; \\mathrm{B}(${x2}, ${y2})$ を通る直線の傾きは $\\dfrac{${y2} - ${y1}}{${x2} - (${x1})} = ${slope}$、切片は $${intercept}$ なので $${lineEq}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g2_parallel_angles': {
      const isZigzag = pick([true, false]);
      if (isZigzag) {
        const a1 = randInt(25, 55);
        const a2 = randInt(25, 55);
        const x = a1 + a2;
        return {
          id,
          recipeId,
          grade: 2,
          unitName: '平行と合同',
          category: 'knowledge',
          difficulty: 'basic',
          points: 4,
          prompt: `図において、$m \\parallel n$ のとき、$\\angle x$ の大きさを求めなさい。`,
          diagram: {
            kind: 'plane_angle',
            variant: 'parallel_zigzag',
            angle1: a1,
            angle2: a2,
            unknownLabel: 'x',
          },
          answer: `$${x}^{\\circ}$`,
          explanation: `頂点を通り $m, n$ に平行な補助線を引くと、錯角の和より $\\angle x = ${a1}^{\\circ} + ${a2}^{\\circ} = ${x}^{\\circ}$。`,
          answerBoxSize: 'small',
        };
      }
      // R8 PDF p.3 Fig 2 style
      const a1 = randInt(42, 60);
      const a2 = randInt(45, 65);
      const x = a1 + a2;
      return {
        id,
        recipeId,
        grade: 2,
        unitName: '平行と合同',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図において、$m \\parallel n$ のとき、$\\angle x$ の大きさを求めなさい。`,
        diagram: {
          kind: 'plane_angle',
          variant: 'parallel_triangle',
          angle1: a1,
          angle2: a2,
          unknownLabel: 'x',
        },
        answer: `$${x}^{\\circ}$`,
        explanation: `同位角と対頂角、および三角形の外角の性質より $\\angle x = ${a1}^{\\circ} + ${a2}^{\\circ} = ${x}^{\\circ}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g3_circle_angle': {
      // R7 PDF p.3 Fig 1: Inscribed angle A -> central angle BOC = 2A -> base angle x = (180 - 2A)/2 = 90 - A
      const angleA = randInt(25, 58);
      const ansX = 90 - angleA;
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '円周角の定理',
        category: 'knowledge',
        difficulty: 'standard',
        points: 4,
        prompt: `図において、点 $\\mathrm{A}$、$\\mathrm{B}$、$\\mathrm{C}$ は円 $\\mathrm{O}$ の円周上の点である。このとき、$\\angle x$ の大きさを求めなさい。`,
        diagram: {
          kind: 'plane_angle',
          variant: 'circle_inscribed',
          angle1: angleA,
          angle2: 0,
          unknownLabel: 'x',
        },
        answer: `$${ansX}^{\\circ}$`,
        explanation: `中心角 $\\angle\\mathrm{BOC} = 2 \\times ${angleA}^{\\circ} = ${2 * angleA}^{\\circ}$。$\\mathrm{OB} = \\mathrm{OC}$ の二等辺三角形より $\\angle x = (180^{\\circ} - ${2 * angleA}^{\\circ}) \\div 2 = ${ansX}^{\\circ}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g1_construction': {
      const variants = [
        {
          variant: 'circle_tangent' as const,
          prompt: `図のように、円 $\\mathrm{O}$ の円周上に点 $\\mathrm{A}$ がある。点 $\\mathrm{A}$ が接点となるように、この円の接線 $\\ell$ を、定規とコンパスを使って作図しなさい。ただし、接線 $\\ell$ を表す文字 $\\ell$ も書き、作図に用いた線は消さないこと。`,
          answer: `半直線 $\\mathrm{OA}$ を延長し、点 $\\mathrm{A}$ を通る $\\mathrm{OA}$ の垂線を作図する（プレビューの「模範解答つき確認」でコンパス弧つき解答図を表示）。`,
          explanation: `円の接線は、接点を通る半径に垂直である。`,
        },
        {
          variant: 'perp_bisector' as const,
          prompt: `図の $2$ 点 $\\mathrm{A}$、$\\mathrm{B}$ から等しい距離にある点の集まりを表す直線 $\\ell$ を、定規とコンパスを使って作図しなさい。ただし、作図に用いた線は消さないこと。`,
          answer: `線分 $\\mathrm{AB}$ の垂直二等分線 $\\ell$ を作図する。`,
          explanation: `2点 A, B を中心に等しい半径の弧を上下で交わらせ、2交点を結ぶ。`,
        },
        {
          variant: 'angle_bisector' as const,
          prompt: `図の $\\angle\\mathrm{AOB}$ の二等分線を、定規とコンパスを使って作図しなさい。ただし、作図に用いた線は消さないこと。`,
          answer: `$\\angle\\mathrm{AOB}$ の二等分線を作図する。`,
          explanation: `頂点 O を中心に弧を描き、2辺との交点からそれぞれ等しい半径の弧を描いて交点と O を結ぶ。`,
        },
        {
          variant: 'perp_from_point' as const,
          prompt: `図のように、直線 $\\ell$ 上にない点 $\\mathrm{P}$ がある。点 $\\mathrm{P}$ を通り直線 $\\ell$ に垂直な直線を、定規とコンパスを使って作図しなさい。ただし、作図に用いた線は消さないこと。`,
          answer: `点 $\\mathrm{P}$ から直線 $\\ell$ へ垂線を作図する。`,
          explanation: `点 P を中心に直線 $\\ell$ と2点で交わる弧を描き、その2交点から等しい半径の弧の交点と P を結ぶ。`,
        },
      ];
      const chosen = pick(variants);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '平面図形（作図）',
        category: 'thinking',
        difficulty: 'standard',
        points: 5,
        prompt: chosen.prompt,
        diagram: {
          kind: 'construction',
          variant: chosen.variant,
          pointLabel: chosen.variant === 'perp_from_point' ? 'P' : 'A',
          lineLabel: 'ℓ',
        },
        answer: chosen.answer,
        explanation: chosen.explanation,
        answerBoxSize: 'construction',
      };
    }

    case 'g2_triangle_proof': {
      const isRect = pick([true, false]);
      if (isRect) {
        return {
          id,
          recipeId,
          grade: 2,
          unitName: '図形の証明',
          category: 'thinking',
          difficulty: 'advanced',
          points: 7,
          prompt: `図の長方形 $\\mathrm{ABCD}$ において、$\\mathrm{EB} = \\mathrm{QF}$、$\\mathrm{EB} \\parallel \\mathrm{QF}$ であるとき、$\\triangle\\mathrm{PEB} \\equiv \\triangle\\mathrm{PQF}$ であることを証明しなさい。[[blank:え]] に証明の続きを書き、証明を完成させなさい。`,
          diagram: {
            kind: 'proof_figure',
            variant: 'rectangle_segments',
            sideAB: 3,
            sideBC: 6,
            segmentAE: 1,
          },
          boxedBlock: {
            title: '証明',
            content: `$\\triangle\\mathrm{PEB}$ と $\\triangle\\mathrm{PQF}$ で、\n仮定より、$\\mathrm{EB} = \\mathrm{QF}$ ……①`,
            answerAreaLabel: 'え',
          },
          answer: `平行線の錯角は等しいから、$\\mathrm{EB} \\parallel \\mathrm{QF}$ より $\\angle\\mathrm{PEB} = \\angle\\mathrm{PQF}$ ……②、$\\angle\\mathrm{PBE} = \\angle\\mathrm{PFQ}$ ……③。①、②、③より、1組の辺とその両端の角がそれぞれ等しいから、$\\triangle\\mathrm{PEB} \\equiv \\triangle\\mathrm{PQF}$。`,
          explanation: `長方形の辺と平行線による錯角を使い、「1組の辺とその両端の角がそれぞれ等しい」を導く。`,
          answerBoxSize: 'proof',
        };
      }
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '相似な図形',
        category: 'thinking',
        difficulty: 'standard',
        points: 6,
        prompt: `図において、$\\mathrm{AB} \\parallel \\mathrm{CD}$ であるとき、$\\triangle\\mathrm{OAB} \\sim \\triangle\\mathrm{ODC}$ であることを証明しなさい。`,
        diagram: {
          kind: 'proof_figure',
          variant: 'butterfly_parallel',
        },
        boxedBlock: {
          title: '証明',
          content: `$\\triangle\\mathrm{OAB}$ と $\\triangle\\mathrm{ODC}$ で、`,
          answerAreaLabel: '証明を記入',
        },
        answer: `平行線の錯角は等しいから、$\\mathrm{AB} \\parallel \\mathrm{CD}$ より $\\angle\\mathrm{OAB} = \\angle\\mathrm{ODC}$ ……①、$\\angle\\mathrm{OBA} = \\angle\\mathrm{OCD}$ ……②。①、②より、2組の角がそれぞれ等しいから、$\\triangle\\mathrm{OAB} \\sim \\triangle\\mathrm{ODC}$。`,
        explanation: `錯角2組（または対頂角＋錯角1組）から相似条件「2組の角がそれぞれ等しい」を示す。`,
        answerBoxSize: 'proof',
      };
    }

    case 'g3_pythagorean': {
      const variant = pick(['right_triangle', 'circle_chord'] as const);
      if (variant === 'circle_chord') {
        const pairs: Array<[number, number]> = [
          [3, 5],
          [4, 5],
          [2, 5],
          [3, 6],
          [4, 7],
        ];
        const [dist, radius] = pick(pairs);
        const halfSq = radius * radius - dist * dist;
        const { out, inside } = simplifySqrt(halfSq);
        const chordAns = inside === 1 ? `${2 * out}` : `${2 * out}\\sqrt{${inside}}`;
        return {
          id,
          recipeId,
          grade: 3,
          unitName: '三平方の定理',
          category: 'knowledge',
          difficulty: 'standard',
          points: 5,
          prompt: `図のように、半径 $${radius}\\,\\mathrm{cm}$ の円 $\\mathrm{O}$ において、中心 $\\mathrm{O}$ から弦 $\\mathrm{AB}$ までの距離が $${dist}\\,\\mathrm{cm}$ であるとき、弦 $\\mathrm{AB}$ の長さ $x$ を求めなさい。`,
          diagram: {
            kind: 'pythagorean',
            variant: 'circle_chord',
            a: dist,
            b: radius,
            unknownSide: 'chord',
            unit: 'cm',
          },
          answer: `$x = ${chordAns}\\,\\mathrm{cm}$`,
          explanation: `弦の半分の長さは $\\sqrt{${radius}^2 - ${dist}^2} = \\sqrt{${halfSq}} = ${formatSqrt(halfSq)}$。よって弦 $\\mathrm{AB} = ${chordAns}\\,\\mathrm{cm}$。`,
          answerBoxSize: 'small',
        };
      }
      const a = randInt(2, 6);
      const b = randInt(3, 8);
      const hypSq = a * a + b * b;
      const ans = formatSqrt(hypSq);
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '三平方の定理',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図の直角三角形 $\\mathrm{ABC}$ で、$x$ の値を求めなさい。`,
        diagram: {
          kind: 'pythagorean',
          variant: 'right_triangle',
          a,
          b,
          unknownSide: 'hypotenuse',
          unit: 'cm',
        },
        answer: `$x = ${ans}\\,\\mathrm{cm}$`,
        explanation: `三平方の定理より $x^2 = ${a}^2 + ${b}^2 = ${hypSq}$。$x > 0$ より $x = ${ans}\\,\\mathrm{cm}$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g1_solid_cone': {
      // Pick (r, l) so central angle of net is a clean divisor (e.g., 120 deg or 180 deg)
      const pairs: Array<[number, number]> = [
        [2, 6],
        [3, 6],
        [3, 9],
        [4, 8],
        [2, 4],
      ];
      const [r, l] = pick(pairs);
      const hSq = l * l - r * r;
      const { out, inside } = simplifySqrt(hSq);
      const num = r * r * out;
      const g = gcd(num, 3);
      const volCoeff =
        3 / g === 1 ? `${num / g}` : `\\dfrac{${num / g}}{${3 / g}}`;
      const volAns =
        inside === 1 ? `${volCoeff}\\pi` : `${volCoeff}\\sqrt{${inside}}\\pi`;
      // Shortest string if 360*r/l == 120 => l*sqrt(3), if 180 => 2l
      const angle = (360 * r) / l;
      const stringAns =
        angle === 120
          ? `${l}\\sqrt{3}\\,\\mathrm{cm}`
          : angle === 180
          ? `${2 * l}\\,\\mathrm{cm}`
          : `${l}\\sqrt{2}\\,\\mathrm{cm}`;
      return {
        id,
        recipeId,
        grade: 3,
        unitName: '空間図形・三平方',
        category: 'thinking',
        difficulty: 'advanced',
        points: 5,
        prompt: `図のように、底面の半径が $${r}\\,\\mathrm{cm}$、母線の長さが $${l}\\,\\mathrm{cm}$ の円錐がある。この円錐の体積と、底面の円周上の点 $\\mathrm{A}$ から側面を $1$ 周して同じ点にもどるように最も短く糸を巻いたときの糸の長さを求めなさい。ただし、円周率を $\\pi$ とする。`,
        diagram: {
          kind: 'solid_3d',
          shape: 'cone',
          a: r,
          b: l,
          unit: 'cm',
          showShortestString: true,
        },
        answer: `体積：$${volAns}\\,\\mathrm{cm}^3$、糸の長さ：$${stringAns}$`,
        explanation: `高さ $h = \\sqrt{${l}^2 - ${r}^2} = ${formatSqrt(hSq)}\\,\\mathrm{cm}$。体積は $\\dfrac{1}{3} \\times \\pi \\times ${r}^2 \\times ${formatSqrt(hSq)} = ${volAns}$。展開図のおうぎ形の中心角は $${angle}^{\\circ}$ なので、最短の糸は $${stringAns}$。`,
        answerBoxSize: 'medium',
      };
    }

    case 'g1_solid_prism_cube': {
      const isCube = pick([true, false]);
      if (isCube) {
        const a = randInt(3, 9);
        return {
          id,
          recipeId,
          grade: 1,
          unitName: '空間図形',
          category: 'knowledge',
          difficulty: 'basic',
          points: 4,
          prompt: `図の $1$ 辺が $${a}\\,\\mathrm{cm}$ の立方体の体積と表面積を求めなさい。`,
          diagram: {
            kind: 'solid_3d',
            shape: 'cube',
            a,
            unit: 'cm',
          },
          answer: `体積：$${a * a * a}\\,\\mathrm{cm}^3$、表面積：$${6 * a * a}\\,\\mathrm{cm}^2$`,
          explanation: `体積は $${a}^3 = ${a * a * a}$、表面積は $6 \\times ${a}^2 = ${6 * a * a}$。`,
          answerBoxSize: 'medium',
        };
      }
      const a = randInt(4, 8);
      const b = randInt(3, 6);
      const c = randInt(2, 5);
      const vol = a * b * c;
      const surf = 2 * (a * b + b * c + c * a);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '空間図形',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図の縦 $${b}\\,\\mathrm{cm}$、横 $${a}\\,\\mathrm{cm}$、高さ $${c}\\,\\mathrm{cm}$ の直方体の体積と表面積を求めなさい。`,
        diagram: {
          kind: 'solid_3d',
          shape: 'cuboid',
          a,
          b,
          c,
          unit: 'cm',
        },
        answer: `体積：$${vol}\\,\\mathrm{cm}^3$、表面積：$${surf}\\,\\mathrm{cm}^2$`,
        explanation: `体積は $${a} \\times ${b} \\times ${c} = ${vol}$、表面積は $2(${a * b} + ${b * c} + ${c * a}) = ${surf}$。`,
        answerBoxSize: 'medium',
      };
    }

    case 'g1_solid_pyramid': {
      const isTri = pick([true, false]);
      if (isTri) {
        const a = pick([4, 6, 8]);
        const b = pick([3, 5, 6]);
        const h = pick([3, 6, 9]);
        const vol = (a * b * h) / 6;
        return {
          id,
          recipeId,
          grade: 1,
          unitName: '空間図形',
          category: 'knowledge',
          difficulty: 'standard',
          points: 4,
          prompt: `図のように、底面が $\\angle\\mathrm{ABC} = 90^{\\circ}$、$\\mathrm{AB} = ${a}\\,\\mathrm{cm}$、$\\mathrm{BC} = ${b}\\,\\mathrm{cm}$ の直角三角形で、高さが $${h}\\,\\mathrm{cm}$ の三角錐 $\\mathrm{OABC}$ がある。この三角錐の体積を求めなさい。`,
          diagram: {
            kind: 'solid_3d',
            shape: 'triangular_pyramid',
            a,
            b,
            c: h,
            unit: 'cm',
          },
          answer: `$${vol}\\,\\mathrm{cm}^3$`,
          explanation: `底面積は $\\dfrac{1}{2} \\times ${a} \\times ${b} = ${(a * b) / 2}$。体積は $\\dfrac{1}{3} \\times ${(a * b) / 2} \\times ${h} = ${vol}\\,\\mathrm{cm}^3$。`,
          answerBoxSize: 'small',
        };
      }
      const a = pick([4, 6, 8, 10]);
      const h = pick([3, 6, 9, 12]);
      const vol = (a * a * h) / 3;
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '空間図形',
        category: 'thinking',
        difficulty: 'standard',
        points: 5,
        prompt: `図のように、底面が $1$ 辺 $${a}\\,\\mathrm{cm}$ の正方形で、高さが $${h}\\,\\mathrm{cm}$ の正四角錐がある。この正四角錐の体積を求めなさい。`,
        diagram: {
          kind: 'solid_3d',
          shape: 'square_pyramid',
          a,
          b: h,
          unit: 'cm',
          showHeightLine: true,
        },
        answer: `$${vol}\\,\\mathrm{cm}^3$`,
        explanation: `底面積は $${a}^2 = ${a * a}$。体積は $\\dfrac{1}{3} \\times ${a * a} \\times ${h} = ${vol}\\,\\mathrm{cm}^3$。`,
        answerBoxSize: 'small',
      };
    }

    case 'g1_solid_sphere': {
      const r = pick([3, 4, 5, 6]);
      const surf = 4 * r * r;
      const volNum = 4 * r * r * r;
      const volStr = formatFrac(volNum, 3);
      return {
        id,
        recipeId,
        grade: 1,
        unitName: '空間図形',
        category: 'knowledge',
        difficulty: 'basic',
        points: 4,
        prompt: `図の半径 $${r}\\,\\mathrm{cm}$ の球の体積と表面積を求めなさい。ただし、円周率を $\\pi$ とする。`,
        diagram: {
          kind: 'solid_3d',
          shape: 'sphere',
          a: r,
          unit: 'cm',
        },
        answer: `体積：$${volStr}\\pi\\,\\mathrm{cm}^3$、表面積：$${surf}\\pi\\,\\mathrm{cm}^2$`,
        explanation: `球の体積は $\\dfrac{4}{3}\\pi r^3 = ${volStr}\\pi$、表面積は $4\\pi r^2 = ${surf}\\pi$。`,
        answerBoxSize: 'medium',
      };
    }

    default:
      return null;
  }
}

export function createDefaultDiagram(kind: DiagramSpec['kind']): DiagramSpec {
  switch (kind) {
    case 'boxplot':
      return {
        kind: 'boxplot',
        orientation: 'horizontal',
        unit: '冊',
        axisMin: 0,
        axisMax: 18,
        axisStep: 5,
        series: [{ label: '', min: 1, q1: 4, median: 6, q3: 8, max: 17 }],
        blankField: 'q3',
        blankLabel: 'あ',
        rawDataList: [4, 7, 3, 10, 7, 6, 7, 8, 17, 1, 4, 5, 6],
      };
    case 'histogram':
      return {
        kind: 'histogram',
        unit: '分',
        classStart: 0,
        classWidth: 10,
        frequencies: [3, 8, 12, 6, 2],
        showPolygon: true,
        yLabel: '人数（人）',
      };
    case 'frequency_table':
      return {
        kind: 'frequency_table',
        unit: 'm',
        groupALabel: 'A中学校',
        groupBLabel: 'B中学校',
        classStart: 10,
        classWidth: 3,
        freqA: [2, 8, 22, 33, 17, 10, 5, 3],
        freqB: [1, 2, 5, 6, 4, 4, 2, 1],
        showRelativeFreq: false,
        maskedRows: [],
      };
    case 'pie_chart':
      return {
        kind: 'pie_chart',
        title: '好きな教科の割合',
        slices: [
          { label: '数学', value: 35 },
          { label: '英語', value: 25 },
          { label: '理科', value: 20 },
          { label: 'その他', value: 20 },
        ],
      };
    case 'probability':
      return {
        kind: 'probability',
        variant: 'balls',
        redCount: 2,
        whiteCount: 3,
      };
    case 'function_graph':
      return {
        kind: 'function_graph',
        variant: 'quadratic',
        xMin: -5,
        xMax: 5,
        yMin: -2,
        yMax: 10,
        quadA: 0.5,
        pointX1: -2,
        pointX2: 4,
      };
    case 'inverse_table':
      return {
        kind: 'inverse_table',
        k: 6,
        xValues: [-2, -1, 0, 1, 2],
        blankIndex: 0,
        blankLabel: 'い',
      };
    case 'plane_angle':
      return {
        kind: 'plane_angle',
        variant: 'parallel_triangle',
        angle1: 50,
        angle2: 57,
        unknownLabel: 'x',
      };
    case 'construction':
      return {
        kind: 'construction',
        variant: 'circle_tangent',
        pointLabel: 'A',
        lineLabel: 'ℓ',
      };
    case 'proof_figure':
      return {
        kind: 'proof_figure',
        variant: 'rectangle_segments',
      };
    case 'pythagorean':
      return {
        kind: 'pythagorean',
        variant: 'right_triangle',
        a: 3,
        b: 4,
        unknownSide: 'hypotenuse',
        unit: 'cm',
      };
    case 'solid_3d':
      return {
        kind: 'solid_3d',
        shape: 'cone',
        a: 2,
        b: 6,
        unit: 'cm',
        showShortestString: true,
      };
  }
}

/**
 * Recalculates exact answer & explanation from manually edited diagram parameters
 * where mathematically deterministic.
 */
export function recalculateAnswerFromDiagram(
  spec: DiagramSpec
): { answer: string; explanation: string } | null {
  switch (spec.kind) {
    case 'plane_angle': {
      if (spec.variant === 'circle_inscribed') {
        const ans = 90 - spec.angle1;
        return {
          answer: `$${ans}^{\\circ}$`,
          explanation: `中心角 $= 2 \\times ${spec.angle1}^{\\circ} = ${2 * spec.angle1}^{\\circ}$、二等辺三角形より $\\angle x = ${ans}^{\\circ}$。`,
        };
      }
      const ans = spec.angle1 + spec.angle2;
      return {
        answer: `$${ans}^{\\circ}$`,
        explanation: `平行線の性質より $\\angle x = ${spec.angle1}^{\\circ} + ${spec.angle2}^{\\circ} = ${ans}^{\\circ}$。`,
      };
    }

    case 'inverse_table': {
      const bx = spec.xValues[spec.blankIndex];
      if (!bx) return null;
      const ans = spec.k / bx;
      const ansStr = Number.isInteger(ans) ? `${ans}` : formatFrac(spec.k, bx);
      return {
        answer: `$${ansStr}$`,
        explanation: `反比例の定数は $xy = ${spec.k}$。$x = ${bx}$ のとき $y = ${ansStr}$。`,
      };
    }

    case 'pythagorean': {
      if (spec.variant === 'circle_chord') {
        const halfSq = spec.b * spec.b - spec.a * spec.a;
        if (halfSq <= 0) return null;
        const { out, inside } = simplifySqrt(halfSq);
        const chord = inside === 1 ? `${2 * out}` : `${2 * out}\\sqrt{${inside}}`;
        return {
          answer: `$x = ${chord}\\,${spec.unit}$`,
          explanation: `弦の半分 $= \\sqrt{${spec.b}^2 - ${spec.a}^2} = ${formatSqrt(halfSq)}$、よって弦 $= ${chord}\\,${spec.unit}$。`,
        };
      }
      if (spec.unknownSide === 'hypotenuse') {
        const sq = spec.a * spec.a + spec.b * spec.b;
        const ans = formatSqrt(sq);
        return {
          answer: `$x = ${ans}\\,${spec.unit}$`,
          explanation: `$x = \\sqrt{${spec.a}^2 + ${spec.b}^2} = \\sqrt{${sq}} = ${ans}\\,${spec.unit}$。`,
        };
      }
      const sq = spec.b * spec.b - spec.a * spec.a;
      if (sq <= 0) return null;
      const ans = formatSqrt(sq);
      return {
        answer: `$x = ${ans}\\,${spec.unit}$`,
        explanation: `$x = \\sqrt{${spec.b}^2 - ${spec.a}^2} = \\sqrt{${sq}} = ${ans}\\,${spec.unit}$。`,
      };
    }

    case 'solid_3d': {
      const u = spec.unit;
      if (spec.shape === 'cube') {
        const v = spec.a ** 3;
        const s = 6 * spec.a * spec.a;
        return {
          answer: `体積：$${v}\\,${u}^3$、表面積：$${s}\\,${u}^2$`,
          explanation: `体積 $= ${spec.a}^3 = ${v}$、表面積 $= 6 \\times ${spec.a}^2 = ${s}$。`,
        };
      }
      if (spec.shape === 'cuboid') {
        const b = spec.b ?? spec.a;
        const c = spec.c ?? spec.a;
        const v = spec.a * b * c;
        const s = 2 * (spec.a * b + b * c + c * spec.a);
        return {
          answer: `体積：$${v}\\,${u}^3$、表面積：$${s}\\,${u}^2$`,
          explanation: `体積 $= ${spec.a} \\times ${b} \\times ${c} = ${v}$、表面積 $= ${s}$。`,
        };
      }
      if (spec.shape === 'sphere') {
        const vStr = formatFrac(4 * spec.a ** 3, 3);
        const s = 4 * spec.a * spec.a;
        return {
          answer: `体積：$${vStr}\\pi\\,${u}^3$、表面積：$${s}\\pi\\,${u}^2$`,
          explanation: `体積 $= \\dfrac{4}{3}\\pi \\times ${spec.a}^3 = ${vStr}\\pi$、表面積 $= 4\\pi \\times ${spec.a}^2 = ${s}\\pi$。`,
        };
      }
      if (spec.shape === 'cone') {
        const l = spec.b ?? spec.a + 2;
        const hSq = l * l - spec.a * spec.a;
        if (hSq <= 0) return null;
        const { out, inside } = simplifySqrt(hSq);
        const num = spec.a * spec.a * out;
        const g = gcd(num, 3);
        const coeff = 3 / g === 1 ? `${num / g}` : `\\dfrac{${num / g}}{${3 / g}}`;
        const vol = inside === 1 ? `${coeff}\\pi` : `${coeff}\\sqrt{${inside}}\\pi`;
        return {
          answer: `体積：$${vol}\\,${u}^3$`,
          explanation: `高さ $= \\sqrt{${l}^2 - ${spec.a}^2} = ${formatSqrt(hSq)}$、体積 $= ${vol}\\,${u}^3$。`,
        };
      }
      if (spec.shape === 'square_pyramid') {
        const h = spec.b ?? spec.a;
        const vStr = formatFrac(spec.a * spec.a * h, 3);
        return {
          answer: `体積：$${vStr}\\,${u}^3$`,
          explanation: `体積 $= \\dfrac{1}{3} \\times ${spec.a}^2 \\times ${h} = ${vStr}\\,${u}^3$。`,
        };
      }
      if (spec.shape === 'triangular_pyramid') {
        const b = spec.b ?? spec.a;
        const h = spec.c ?? spec.a;
        const vStr = formatFrac(spec.a * b * h, 6);
        return {
          answer: `体積：$${vStr}\\,${u}^3$`,
          explanation: `体積 $= \\dfrac{1}{3} \\times \\left(\\dfrac{1}{2} \\times ${spec.a} \\times ${b}\\right) \\times ${h} = ${vStr}\\,${u}^3$。`,
        };
      }
      return null;
    }

    case 'boxplot': {
      if (spec.orientation === 'horizontal' && spec.blankField && spec.blankField !== 'none') {
        const s = spec.series[0];
        if (!s) return null;
        const v = s[spec.blankField];
        return {
          answer: `$${v}$`,
          explanation: `箱ひげ図より [[blank:${spec.blankLabel || 'あ'}]] $= ${v}$。`,
        };
      }
      return null;
    }

    default:
      return null;
  }
}
