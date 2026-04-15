export type FireType =
  | 'lean'
  | 'traditional'
  | 'fat'
  | 'barista'
  | 'coast'
  | 'coast-traditional';

export interface QuestionnaireAnswers {
  q1: string;  // age range
  q2: string;  // target retirement age
  q3: string;  // expected monthly spend in retirement
  q4: string;  // job satisfaction
  q5: string;  // post-retirement work willingness
  q6: string;  // annual income
  q7: string;  // monthly savings
  q8: string;  // current investable assets
  q9: string;  // risk tolerance
  q10: string; // biggest obstacle
}

export interface FireTypeResult {
  type: FireType;
  label: string;
  emoji: string;
  tagline: string;
  description: string;
  characteristics: string[];
  topProblems: string[];
  nextSteps: string[];
  defaultParams: Partial<CalculatorParams>;
}

export interface CalculatorParams {
  currentAge: number;
  targetAge: number;
  currentAssets: number;      // 万元
  annualIncome: number;       // 万元/年（税后）
  annualExpenses: number;     // 万元/年（退休前）
  retirementExpenses: number; // 万元/年（退休后）
  returnRate: number;         // 小数，如 0.06
  withdrawalRate: number;     // 小数，如 0.04
  incomeGrowthRate: number;   // 小数，如 0.03
  // Barista
  partTimeIncome: number;     // 万元/年（退休后兼职）
  // Coast
  coastStopAge: number;       // 停止主动储蓄年龄
}

export interface YearlyDataPoint {
  age: number;
  base: number;       // 基准资产
  optimistic: number; // 乐观（+2% 收益率）
  pessimistic: number;// 悲观（-2% 收益率）
}

export interface FireResults {
  fireTarget: number;         // 目标资产（万元）
  coastTarget: number | null; // Coast 临界点（万元）
  completionPct: number;      // 当前完成度 0-100
  yearsToFire: number | null; // 预计达成年数
  fireAge: number | null;     // 预计达成年龄
  currentSavingsRate: number; // 当前储蓄率
  yearlyData: YearlyDataPoint[];
  sensitivity: SensitivityRow[];
}

export interface SensitivityRow {
  variable: string;
  minus20: number | null;  // -20% 变动后的达成年龄
  base: number | null;
  plus20: number | null;
}

export type AppStage = 'landing' | 'questionnaire' | 'result' | 'calculator';
