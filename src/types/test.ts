export type GradeLevel = 1 | 2 | 3;

export type PaperLayout = 'A4_PORTRAIT' | 'A3_PORTRAIT';

export type AssessmentCategory = 'knowledge' | 'thinking';

export type Difficulty = 'basic' | 'standard' | 'advanced';

export type AnswerBoxSize = 'small' | 'medium' | 'large' | 'proof' | 'construction';

export type RecipeDomain =
  | 'algebra'
  | 'statistics'
  | 'function'
  | 'geometry'
  | 'solid';

export type MathRecipeId =
  // Algebra & Equations (Step 1)
  | 'g1_signed_arithmetic'
  | 'g1_linear_expr'
  | 'g1_substitution'
  | 'g1_linear_eq'
  | 'g1_relation_choice'
  | 'g2_poly_calc'
  | 'g2_simultaneous_eq'
  | 'g2_number_proof'
  | 'g3_expand_factor'
  | 'g3_sqrt_calc'
  | 'g3_sqrt_natural'
  | 'g3_quad_eq_factor'
  | 'g3_quad_eq_formula'
  // Statistics & Probability (Step 2)
  | 'g1_freq_table'
  | 'g1_histogram'
  | 'g1_pie_chart'
  | 'g2_boxplot'
  | 'g2_probability_balls'
  | 'g2_probability_dice'
  // Functions & Graphs (Step 2)
  | 'g1_proportion_graph'
  | 'g1_inverse_table'
  | 'g2_linear_function'
  | 'g2_travel_graph'
  | 'g3_quadratic_graph'
  // Plane Geometry, Construction, Proofs & Pythagorean (Step 2)
  | 'g1_construction'
  | 'g2_parallel_angles'
  | 'g2_triangle_proof'
  | 'g3_circle_angle'
  | 'g3_pythagorean'
  // 3D Solids (Step 2)
  | 'g1_solid_cone'
  | 'g1_solid_prism_cube'
  | 'g1_solid_pyramid'
  | 'g1_solid_sphere'
  | 'custom';

// ==========================================
// Diagram Specifications (Step 2)
// ==========================================

export interface BoxPlotSeries {
  label: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

export interface BoxPlotDiagram {
  kind: 'boxplot';
  orientation: 'horizontal' | 'vertical';
  unit: string;
  axisMin: number;
  axisMax: number;
  axisStep: number;
  series: BoxPlotSeries[];
  blankField?: 'q1' | 'median' | 'q3' | 'none';
  blankLabel?: string; // e.g. 'あ'
  rawDataList?: number[];
}

export interface HistogramDiagram {
  kind: 'histogram';
  unit: string;
  classStart: number;
  classWidth: number;
  frequencies: number[];
  showPolygon: boolean;
  yLabel?: string;
}

export interface FrequencyTableDiagram {
  kind: 'frequency_table';
  unit: string;
  groupALabel: string;
  groupBLabel?: string; // optional 2-group comparison
  classStart: number;
  classWidth: number;
  freqA: number[];
  freqB?: number[];
  showRelativeFreq?: boolean;
  maskedRows?: number[]; // row indices hatched/erased like R7 PDF p.3
}

export interface PieChartSlice {
  label: string;
  value: number;
}

export interface PieChartDiagram {
  kind: 'pie_chart';
  title?: string;
  slices: PieChartSlice[];
}

export interface ProbabilityDiagram {
  kind: 'probability';
  variant: 'balls' | 'dice';
  redCount?: number;
  whiteCount?: number;
  diceValues?: [number, number];
}

export interface FunctionGraphDiagram {
  kind: 'function_graph';
  variant: 'linear' | 'inverse' | 'quadratic' | 'travel' | 'parabola_compare';
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  // linear: y = a1*x + b1 and optional y = a2*x + b2
  a1?: number;
  b1?: number;
  a2?: number;
  b2?: number;
  // inverse: y = k / x
  k?: number;
  // quadratic: y = quadA * x^2 + line through x1, x2
  quadA?: number;
  pointX1?: number;
  pointX2?: number;
  // travel piecewise points
  travelPoints?: Array<{ x: number; y: number }>;
  xLabel?: string;
  yLabel?: string;
  caption?: string;
}

export interface InverseTableDiagram {
  kind: 'inverse_table';
  k: number; // y = k / x
  xValues: number[];
  blankIndex: number;
  blankLabel: string; // e.g. 'い'
}

export interface PlaneAngleDiagram {
  kind: 'plane_angle';
  variant: 'parallel_zigzag' | 'parallel_triangle' | 'circle_inscribed';
  angle1: number;
  angle2: number;
  unknownLabel?: string; // 'x'
}

export interface ConstructionDiagram {
  kind: 'construction';
  variant: 'circle_tangent' | 'perp_bisector' | 'angle_bisector' | 'perp_from_point';
  pointLabel?: string;
  lineLabel?: string;
}

export interface ProofFigureDiagram {
  kind: 'proof_figure';
  variant: 'rectangle_segments' | 'butterfly_parallel' | 'isosceles_median';
  sideAB?: number;
  sideBC?: number;
  segmentAE?: number;
}

export interface PythagoreanDiagram {
  kind: 'pythagorean';
  variant: 'right_triangle' | 'circle_chord';
  a: number; // leg or distance from center
  b: number; // leg or radius
  unknownSide: 'hypotenuse' | 'leg' | 'chord';
  unit: string;
}

export interface Solid3DDiagram {
  kind: 'solid_3d';
  shape: 'cube' | 'cuboid' | 'cone' | 'square_pyramid' | 'triangular_pyramid' | 'sphere';
  a: number; // side / width / radius
  b?: number; // depth / slant height / height
  c?: number; // height (for cuboid)
  unit: string;
  showShortestString?: boolean; // cone lateral string like R8 PDF p.5
  showHeightLine?: boolean;
}

export type DiagramSpec =
  | BoxPlotDiagram
  | HistogramDiagram
  | FrequencyTableDiagram
  | PieChartDiagram
  | ProbabilityDiagram
  | FunctionGraphDiagram
  | InverseTableDiagram
  | PlaneAngleDiagram
  | ConstructionDiagram
  | ProofFigureDiagram
  | PythagoreanDiagram
  | Solid3DDiagram;

export interface BoxedBlock {
  title: string;
  content: string;
  answerAreaLabel?: string;
}

export interface ChoiceItem {
  label: string;
  content: string;
}

export interface GeneratorOptions {
  integerOnly?: boolean;
}

export interface QuestionItem {
  id: string;
  recipeId: MathRecipeId;
  grade: GradeLevel;
  unitName: string;
  category: AssessmentCategory;
  difficulty: Difficulty;
  points: number;
  prompt: string;
  diagram?: DiagramSpec;
  diagramLabel?: string; // auto '図 1' or '表' when omitted
  boxedBlock?: BoxedBlock;
  choices?: ChoiceItem[];
  choicesLayout?: 'horizontal' | 'vertical';
  answer: string;
  explanation: string;
  answerBoxSize: AnswerBoxSize;
  generatorOptions?: GeneratorOptions;
}

export interface TestSection {
  id: string;
  titlePrefix: string;
  leadText: string;
  questions: QuestionItem[];
}

export interface TestDocument {
  id: string;
  title: string;
  subtitle: string;
  grade: GradeLevel;
  durationMinutes: number;
  layout: PaperLayout;
  includeCoverPage: boolean;
  showStudentHeader: boolean;
  sections: TestSection[];
  updatedAt: string;
  createdAt: string;
}

export interface RecipeDefinition {
  id: MathRecipeId;
  domain: RecipeDomain;
  grade: GradeLevel;
  unitName: string;
  label: string;
  description: string;
  defaultCategory: AssessmentCategory;
  defaultDifficulty: Difficulty;
  defaultPoints: number;
  supportsIntegerToggle?: boolean;
  hasDiagram?: boolean;
}
