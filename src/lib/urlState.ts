import type { CalculatorParams } from '../types';

const KEYS: (keyof CalculatorParams)[] = [
  'currentAge', 'targetAge', 'currentAssets', 'annualIncome',
  'annualExpenses', 'retirementExpenses', 'returnRate', 'withdrawalRate',
  'incomeGrowthRate', 'partTimeIncome', 'coastStopAge',
];

export function encodeParams(p: CalculatorParams): string {
  const sp = new URLSearchParams();
  KEYS.forEach((k) => sp.set(k, String(p[k])));
  return sp.toString();
}

export function decodeParams(search: string, defaults: CalculatorParams): CalculatorParams {
  const sp = new URLSearchParams(search);
  const result = { ...defaults };
  KEYS.forEach((k) => {
    const v = sp.get(k);
    if (v !== null && !isNaN(Number(v))) {
      (result as Record<string, number>)[k] = Number(v);
    }
  });
  return result;
}

export function copyShareLink(params: CalculatorParams): Promise<void> {
  const url = `${window.location.origin}${window.location.pathname}?${encodeParams(params)}#calculator`;
  return navigator.clipboard.writeText(url);
}
