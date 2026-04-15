import type { CalculatorParams, FireResults, YearlyDataPoint, SensitivityRow } from '../types';

export const DEFAULT_PARAMS: CalculatorParams = {
  currentAge: 30,
  targetAge: 50,
  currentAssets: 30,
  annualIncome: 30,
  annualExpenses: 20,
  retirementExpenses: 20,
  returnRate: 0.06,
  withdrawalRate: 0.04,
  incomeGrowthRate: 0.03,
  partTimeIncome: 0,
  coastStopAge: 45,
};

/** Project year-by-year assets given a set of params and an override return rate */
function projectAssets(p: CalculatorParams, overrideReturn?: number): { age: number; assets: number }[] {
  const r = overrideReturn ?? p.returnRate;
  const maxAge = Math.min(90, Math.max(p.targetAge + 25, p.currentAge + 30));
  const result: { age: number; assets: number }[] = [];
  let assets = Math.max(0, p.currentAssets);

  for (let age = p.currentAge; age <= maxAge; age++) {
    result.push({ age, assets });

    // Income grows each year pre-retirement
    const yearsWorked = age - p.currentAge;
    const income = age < p.targetAge
      ? p.annualIncome * Math.pow(1 + p.incomeGrowthRate, yearsWorked)
      : p.partTimeIncome; // part-time income in retirement (Barista)

    // For Coast FIRE, stop adding savings after coastStopAge
    const isCoastPhase = p.coastStopAge > 0 && age >= p.coastStopAge && age < p.targetAge;
    const annualSavings = isCoastPhase
      ? 0
      : Math.max(0, income - p.annualExpenses);

    const drawdown = age >= p.targetAge
      ? Math.max(0, p.retirementExpenses - p.partTimeIncome)
      : 0;

    assets = assets * (1 + r) + annualSavings - drawdown;
  }

  return result;
}

/** Find the first age where assets >= target */
function ageAtTarget(
  projection: { age: number; assets: number }[],
  target: number,
): number | null {
  for (const { age, assets } of projection) {
    if (assets >= target) return age;
  }
  return null;
}

export function calculate(p: CalculatorParams): FireResults {
  const fireTarget = p.retirementExpenses / p.withdrawalRate;

  // Coast FIRE target: what you need now so assets compound to fireTarget by targetAge
  const yearsToRetirement = p.targetAge - p.currentAge;
  const coastTarget =
    yearsToRetirement > 0
      ? fireTarget / Math.pow(1 + p.returnRate, yearsToRetirement)
      : null;

  const completionPct = Math.min(100, (p.currentAssets / fireTarget) * 100);

  // Project base, optimistic (+2%), pessimistic (-2%)
  const baseProjection  = projectAssets(p);
  const optProjection   = projectAssets(p, Math.min(0.20, p.returnRate + 0.02));
  const pessProjection  = projectAssets(p, Math.max(0, p.returnRate - 0.02));

  const yearlyData: YearlyDataPoint[] = baseProjection.map((row, i) => ({
    age: row.age,
    base: Math.round(row.assets * 100) / 100,
    optimistic:  Math.round((optProjection[i]?.assets  ?? row.assets) * 100) / 100,
    pessimistic: Math.round((pessProjection[i]?.assets ?? row.assets) * 100) / 100,
  }));

  const fireAge = ageAtTarget(baseProjection, fireTarget);
  const yearsToFire = fireAge != null ? fireAge - p.currentAge : null;

  // Savings rate (current)
  const currentSavingsRate =
    p.annualIncome > 0
      ? Math.max(0, (p.annualIncome - p.annualExpenses) / p.annualIncome)
      : 0;

  // Sensitivity: vary expenses, returnRate, annualIncome by ±20%
  const sensitivityRows: SensitivityRow[] = [
    {
      variable: '退休后年支出',
      minus20: ageAtTarget(projectAssets({ ...p, retirementExpenses: p.retirementExpenses * 0.8 }), (p.retirementExpenses * 0.8) / p.withdrawalRate),
      base:    fireAge,
      plus20:  ageAtTarget(projectAssets({ ...p, retirementExpenses: p.retirementExpenses * 1.2 }), (p.retirementExpenses * 1.2) / p.withdrawalRate),
    },
    {
      variable: '年化收益率',
      minus20: ageAtTarget(projectAssets({ ...p, returnRate: Math.max(0, p.returnRate * 0.8) }), fireTarget),
      base:    fireAge,
      plus20:  ageAtTarget(projectAssets({ ...p, returnRate: p.returnRate * 1.2 }), fireTarget),
    },
    {
      variable: '年储蓄额',
      minus20: ageAtTarget(projectAssets({ ...p, annualIncome: p.annualExpenses + (p.annualIncome - p.annualExpenses) * 0.8 }), fireTarget),
      base:    fireAge,
      plus20:  ageAtTarget(projectAssets({ ...p, annualIncome: p.annualExpenses + (p.annualIncome - p.annualExpenses) * 1.2 }), fireTarget),
    },
  ];

  return {
    fireTarget,
    coastTarget,
    completionPct,
    yearsToFire,
    fireAge,
    currentSavingsRate,
    yearlyData,
    sensitivity: sensitivityRows,
  };
}

export function fmt(val: number): string {
  if (val >= 10000) return `${(val / 10000).toFixed(0)}亿`;
  if (val >= 1000)  return `${(val / 1000).toFixed(1)}千万`;
  if (val >= 100)   return `${val.toFixed(0)}万`;
  return `${val.toFixed(1)}万`;
}

export function pct(val: number): string {
  return `${(val * 100).toFixed(1)}%`;
}
