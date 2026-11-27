import {
  Difficulty,
  GradeLevel,
  MathRecipeId,
  PaperLayout,
  QuestionItem,
  RecipeDefinition,
  RecipeDomain,
  TestDocument,
  TestSection,
} from '../types/test';
import {
  createId,
  generateQuestionByRecipe,
  MATH_RECIPES,
} from './mathGenerator';

export type AutoTestMode = 'regular_50' | 'exam_prep_50' | 'quiz_20';
export type DifficultyPreset = 'balanced' | 'basic_focus' | 'advanced_focus';

export interface AutoTestConfig {
  title: string;
  subtitle: string;
  grade: GradeLevel;
  mode: AutoTestMode;
  layout: PaperLayout;
  difficultyPreset: DifficultyPreset;
  selectedRecipeIds: MathRecipeId[];
  includeAllPriorGrades: boolean;
}

/**
 * Proportionally rebalances all question points across sections so the grand total
 * matches `targetPoints` (default 100) while respecting question difficulty & type weights.
 */
export function rebalancePointsToTarget(
  sections: TestSection[],
  targetPoints = 100
): TestSection[] {
  const flatRefs: Array<{
    sIdx: number;
    qIdx: number;
    weight: number;
    minPts: number;
  }> = [];

  sections.forEach((sec, sIdx) => {
    sec.questions.forEach((q, qIdx) => {
      let weight = 4;
      if (q.answerBoxSize === 'proof') weight = 7;
      else if (q.answerBoxSize === 'construction') weight = 5;
      else if (q.difficulty === 'advanced') weight = 6;
      else if (q.difficulty === 'standard') weight = 4.5;
      else weight = 3;

      if (q.category === 'thinking') weight += 0.8;

      flatRefs.push({
        sIdx,
        qIdx,
        weight,
        minPts: q.answerBoxSize === 'proof' ? 4 : 2,
      });
    });
  });

  if (flatRefs.length === 0) return sections;

  // Fallback if there are too many questions for minPts
  const minSum = flatRefs.reduce((s, r) => s + r.minPts, 0);
  const safeMin = minSum > targetPoints ? 1 : null;

  const totalWeight = flatRefs.reduce((s, r) => s + r.weight, 0);
  const assigned = flatRefs.map((ref) => {
    const raw = (ref.weight / totalWeight) * targetPoints;
    return Math.max(safeMin ?? ref.minPts, Math.round(raw));
  });

  // Adjust delta to hit exact targetPoints cleanly
  let currentSum = assigned.reduce((s, v) => s + v, 0);
  let safety = 0;

  while (currentSum !== targetPoints && safety < 500) {
    safety++;
    if (currentSum < targetPoints) {
      // Give +1 to higher-weight / thinking questions first
      let bestIdx = 0;
      let bestScore = -Infinity;
      flatRefs.forEach((ref, idx) => {
        const score = ref.weight - assigned[idx] * 0.65;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = idx;
        }
      });
      assigned[bestIdx] += 1;
      currentSum += 1;
    } else {
      // Subtract 1 from questions that are comfortably above minimum
      let bestIdx = -1;
      let bestExcess = -Infinity;
      flatRefs.forEach((ref, idx) => {
        const floor = safeMin ?? ref.minPts;
        if (assigned[idx] > floor) {
          const excess = assigned[idx] - ref.weight;
          if (excess > bestExcess) {
            bestExcess = excess;
            bestIdx = idx;
          }
        }
      });
      if (bestIdx === -1) {
        // Reduce largest item above 1
        let maxIdx = 0;
        for (let i = 1; i < assigned.length; i++) {
          if (assigned[i] > assigned[maxIdx]) maxIdx = i;
        }
        if (assigned[maxIdx] <= 1) break;
        assigned[maxIdx] -= 1;
        currentSum -= 1;
      } else {
        assigned[bestIdx] -= 1;
        currentSum -= 1;
      }
    }
  }

  // Write back immutably
  let cursor = 0;
  return sections.map((sec) => ({
    ...sec,
    questions: sec.questions.map((q) => {
      const nextPts = assigned[cursor++];
      return { ...q, points: nextPts };
    }),
  }));
}

/**
 * Generates a balanced test document in ~1 click based on grade, selected recipes,
 * mode (50-min regular / 50-min exam prep / 20-min quiz), and difficulty ratio.
 */
export function buildAutoTestDocument(config: AutoTestConfig): TestDocument {
  const now = new Date().toISOString();
  const isQuiz = config.mode === 'quiz_20';
  const targetPoints = isQuiz ? 50 : 100;
  const durationMinutes = isQuiz ? 20 : 50;
  const targetCount = isQuiz ? 7 : config.mode === 'exam_prep_50' ? 14 : 13;

  const poolDefs: RecipeDefinition[] = MATH_RECIPES.filter((r) =>
    config.selectedRecipeIds.includes(r.id)
  );

  // Fallback to grade recipes if user unchecked everything
  const activePool =
    poolDefs.length > 0
      ? poolDefs
      : MATH_RECIPES.filter((r) =>
          config.includeAllPriorGrades ? r.grade <= config.grade : r.grade === config.grade
        );

  const byDifficulty = (diff: Difficulty) =>
    activePool.filter((r) => r.defaultDifficulty === diff);

  const ratios: Record<DifficultyPreset, { basic: number; standard: number; advanced: number }> = {
    balanced: { basic: 0.4, standard: 0.4, advanced: 0.2 },
    basic_focus: { basic: 0.6, standard: 0.3, advanced: 0.1 },
    advanced_focus: { basic: 0.25, standard: 0.45, advanced: 0.3 },
  };
  const ratio = ratios[config.difficultyPreset];

  const desiredBasic = Math.max(1, Math.round(targetCount * ratio.basic));
  const desiredAdv = Math.max(isQuiz ? 0 : 1, Math.round(targetCount * ratio.advanced));
  const desiredStd = Math.max(1, targetCount - desiredBasic - desiredAdv);

  const pickedDefs: RecipeDefinition[] = [];
  const usedCounts = new Map<MathRecipeId, number>();

  const pickFromBucket = (bucket: RecipeDefinition[], count: number) => {
    const source = bucket.length > 0 ? bucket : activePool;
    for (let i = 0; i < count; i++) {
      // Prefer least-used recipe to maximize variety
      const sorted = [...source].sort((a, b) => {
        const ca = usedCounts.get(a.id) ?? 0;
        const cb = usedCounts.get(b.id) ?? 0;
        if (ca !== cb) return ca - cb;
        return Math.random() - 0.5;
      });
      const chosen = sorted[0];
      if (chosen) {
        pickedDefs.push(chosen);
        usedCounts.set(chosen.id, (usedCounts.get(chosen.id) ?? 0) + 1);
      }
    }
  };

  pickFromBucket(byDifficulty('basic'), desiredBasic);
  pickFromBucket(byDifficulty('standard'), desiredStd);
  pickFromBucket(byDifficulty('advanced'), desiredAdv);

  // Generate actual questions with fresh distinct numbers
  const generated: Array<{ def: RecipeDefinition; q: QuestionItem }> = [];
  const seenPrompts = new Set<string>();

  for (const def of pickedDefs) {
    let q = generateQuestionByRecipe(def.id, { integerOnly: true });
    let tries = 0;
    while (seenPrompts.has(q.prompt) && tries < 6) {
      q = generateQuestionByRecipe(def.id, { integerOnly: true });
      tries++;
    }
    seenPrompts.add(q.prompt);
    generated.push({ def, q });
  }

  // Group into natural Japanese exam sections
  const sec1Items = generated
    .filter(
      ({ def }) =>
        def.domain === 'algebra' && def.defaultDifficulty !== 'advanced'
    )
    .map((x) => x.q);

  const sec2Items = generated
    .filter(({ def }) => def.domain === 'statistics' || def.domain === 'function')
    .map((x) => x.q);

  const sec3Items = generated
    .filter(
      ({ def }) =>
        def.domain === 'geometry' ||
        def.domain === 'solid' ||
        (def.domain === 'algebra' && def.defaultDifficulty === 'advanced')
    )
    .map((x) => x.q);

  const rawSections: TestSection[] = [];

  if (sec1Items.length > 0) {
    rawSections.push({
      id: createId('sec'),
      titlePrefix: `【問 ${rawSections.length + 1}】`,
      leadText: '次の各問いに答えなさい。',
      questions: sec1Items,
    });
  }
  if (sec2Items.length > 0) {
    rawSections.push({
      id: createId('sec'),
      titlePrefix: `【問 ${rawSections.length + 1}】`,
      leadText: 'データの活用・関数に関する次の各問いに答えなさい。',
      questions: sec2Items,
    });
  }
  if (sec3Items.length > 0) {
    rawSections.push({
      id: createId('sec'),
      titlePrefix: `【問 ${rawSections.length + 1}】`,
      leadText: '図形・証明・活用に関する次の各問いに答えなさい。',
      questions: sec3Items,
    });
  }

  // If all questions landed in a single section and there are >= 6, split into basic & applied sections
  if (rawSections.length === 1 && rawSections[0].questions.length >= 6) {
    const all = rawSections[0].questions;
    const mid = Math.ceil(all.length / 2);
    rawSections.splice(
      0,
      1,
      {
        id: createId('sec'),
        titlePrefix: '【問 1】',
        leadText: '次の各問いに答えなさい。',
        questions: all.slice(0, mid),
      },
      {
        id: createId('sec'),
        titlePrefix: '【問 2】',
        leadText: '次の各問いに答えなさい。',
        questions: all.slice(mid),
      }
    );
  }

  const balancedSections = rebalancePointsToTarget(rawSections, targetPoints);

  return {
    id: createId('test'),
    title: config.title.trim() || `第${config.grade}学年 数学テスト`,
    subtitle: config.subtitle.trim() || `第${config.grade}学年 数学`,
    grade: config.grade,
    durationMinutes,
    layout: config.layout,
    includeCoverPage: config.layout === 'A4_PORTRAIT',
    showStudentHeader: config.layout === 'A3_PORTRAIT',
    sections: balancedSections,
    createdAt: now,
    updatedAt: now,
  };
}

export interface BVersionResult {
  doc: TestDocument;
  rerolledCount: number;
  keptCustomCount: number;
}

/**
 * One-click B-version (追試・再テスト) generator.
 * Preserves exact test structure, points, categories, and layout while rerolling all
 * auto-generatable questions' numbers & diagrams to distinct values.
 */
export function generateBVersionTest(source: TestDocument): BVersionResult {
  const now = new Date().toISOString();
  let rerolledCount = 0;
  let keptCustomCount = 0;

  const nextSections: TestSection[] = source.sections.map((sec) => ({
    ...sec,
    id: createId('sec'),
    questions: sec.questions.map((q) => {
      if (q.recipeId === 'custom') {
        keptCustomCount++;
        return {
          ...JSON.parse(JSON.stringify(q)),
          id: createId('q'),
        };
      }

      let fresh = generateQuestionByRecipe(
        q.recipeId,
        q.generatorOptions ?? { integerOnly: true }
      );
      let tries = 0;
      while (fresh.prompt === q.prompt && tries < 6) {
        fresh = generateQuestionByRecipe(
          q.recipeId,
          q.generatorOptions ?? { integerOnly: true }
        );
        tries++;
      }

      // Preserve exact teacher-configured metadata (points, category, difficulty)
      fresh.points = q.points;
      fresh.category = q.category;
      fresh.difficulty = q.difficulty;
      rerolledCount++;
      return fresh;
    }),
  }));

  const baseTitle = source.title.replace(/（B版・追試用）$/, '');

  return {
    doc: {
      ...source,
      id: createId('test'),
      title: `${baseTitle}（B版・追試用）`,
      sections: nextSections,
      createdAt: now,
      updatedAt: now,
    },
    rerolledCount,
    keptCustomCount,
  };
}

export function getDomainLabel(domain: RecipeDomain): string {
  switch (domain) {
    case 'algebra':
      return '数と式・方程式';
    case 'statistics':
      return 'データの活用・確率';
    case 'function':
      return '関数・グラフ';
    case 'geometry':
      return '平面図形・作図・証明';
    case 'solid':
      return '空間図形・立体';
  }
}
