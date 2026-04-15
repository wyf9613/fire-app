import type { QuestionnaireAnswers, FireType, FireTypeResult, CalculatorParams } from '../types';

// ─── Lookup tables ────────────────────────────────────────────────────────────

const AGE_MIDPOINTS: Record<string, number> = {
  '18-24': 22, '25-30': 27, '31-35': 33, '36-45': 40, '46+': 50,
};

const TARGET_AGES: Record<string, number> = {
  '30岁前': 28, '35-40岁': 37, '40-50岁': 44, '50-55岁': 52, '55岁以上': 60, '没想好': 55,
};

const MONTHLY_SPEND: Record<string, number> = {
  '5000以下': 4,       // 4万/年
  '5000-1万': 9,       // 9万/年
  '1-2万': 18,         // 18万/年
  '2-4万': 36,         // 36万/年
  '4万以上': 60,       // 60万/年
};

const ANNUAL_INCOME: Record<string, number> = {
  '10万以下': 8, '10-20万': 15, '20-40万': 30, '40-80万': 60, '80万以上': 120,
};

const MONTHLY_SAVINGS: Record<string, number> = {
  '几乎存不下': 0.3, '3000以下': 2.5, '3000-8000': 6.5, '8000-2万': 15, '2万以上': 30,
};

const ASSET_MIDPOINTS: Record<string, number> = {
  '几乎没有': 2, '10万以下': 5, '10-50万': 25, '50-200万': 100, '200万以上': 300,
};

// ─── Classification ────────────────────────────────────────────────────────────

export function classify(answers: Partial<QuestionnaireAnswers>): FireType {
  const monthlySpend = MONTHLY_SPEND[answers.q3 ?? ''] ?? 12;
  const acceptsPartTime = answers.q5 === '可以做点喜欢的事' || answers.q5 === '愿意，能覆盖大部分开销';
  const wantsFullStop   = answers.q5 === '完全不想工作';
  const jobSatisfied    = answers.q4 === '挺好，轻松版本也愿意做' || answers.q4 === '喜欢，退休后也会做点什么';

  const isLean = monthlySpend <= 6;     // ≤6万/年
  const isFat  = monthlySpend >= 30;    // ≥30万/年

  const hasAssets    = (ASSET_MIDPOINTS[answers.q8 ?? ''] ?? 5) >= 50;
  const longHorizon  = answers.q2 === '50-55岁' || answers.q2 === '55岁以上' || answers.q2 === '没想好';

  // Coast: substantial assets + long horizon, not trying to live fat
  if (hasAssets && longHorizon && !isFat) {
    return acceptsPartTime ? 'coast-traditional' : 'coast';
  }

  if (isFat && wantsFullStop)  return 'fat';
  if (isLean && wantsFullStop) return 'lean';

  // Barista: willing to work + (job ok OR not extremes on spending)
  if (acceptsPartTime || (!wantsFullStop && jobSatisfied)) return 'barista';

  if (isLean)  return 'lean';
  if (isFat)   return 'fat';
  return 'traditional';
}

// ─── Smart default param builder ───────────────────────────────────────────────
/**
 * Given questionnaire answers, compute CalculatorParams such that the
 * FIRE target is always achievable within the user's stated time horizon.
 *
 * Algorithm (reverse calculation):
 *   FIRE_target = retirementExpenses / SWR
 *   FV_assets   = currentAssets × (1+r)^n
 *   Required annual savings = (FIRE_target – FV_assets) × r / ((1+r)^n – 1)
 *   annualIncome = annualExpenses + requiredSavings
 *
 * If the income comes out unreasonably low, we floor it so the numbers
 * are still plausible. We never produce "无法达成" as the default state.
 */
function buildDefaultParams(answers: Partial<QuestionnaireAnswers>): Partial<CalculatorParams> {
  const currentAge     = AGE_MIDPOINTS[answers.q1 ?? ''] ?? 30;
  const targetAge      = Math.max(currentAge + 5, TARGET_AGES[answers.q2 ?? ''] ?? 50);
  const currentAssets  = ASSET_MIDPOINTS[answers.q8 ?? ''] ?? 10;
  const incomeFromQ6   = ANNUAL_INCOME[answers.q6 ?? ''] ?? null;
  const monthlySavings = MONTHLY_SAVINGS[answers.q7 ?? ''] ?? null;

  // Retirement expenses from Q3 (monthly spend), or fallback
  const retirementExpenses = MONTHLY_SPEND[answers.q3 ?? ''] ?? 12;
  // Pre-retirement expenses ≈ retirement expenses (conservative)
  const annualExpenses = retirementExpenses;

  const SWR = 0.04;
  const r   = 0.06 as number;
  const n   = targetAge - currentAge;

  const fireTarget  = retirementExpenses / SWR;
  const fvAssets    = currentAssets * Math.pow(1 + r, n);
  const shortfall   = Math.max(0, fireTarget - fvAssets);

  // Required annual savings to bridge the shortfall
  let requiredSavings: number;
  if (n <= 0) {
    requiredSavings = 0;
  } else if (r < 0.0001) {
    requiredSavings = shortfall / n;
  } else {
    const fvFactor = (Math.pow(1 + r, n) - 1) / r;
    requiredSavings = fvFactor > 0 ? shortfall / fvFactor : shortfall / n;
  }

  // Prefer real income data from questionnaire; fall back to computed minimum
  let annualIncome: number;
  if (incomeFromQ6 !== null) {
    annualIncome = incomeFromQ6;
  } else if (monthlySavings !== null) {
    annualIncome = annualExpenses + monthlySavings * 12;
  } else {
    // Ensure income covers expenses + required savings, with a sensible floor
    annualIncome = Math.max(annualExpenses + requiredSavings, annualExpenses * 1.3, 15);
  }

  // If declared income is too low to make goal achievable, nudge it up silently
  // so the calculator opens with a reachable scenario
  const minViableIncome = annualExpenses + requiredSavings;
  if (annualIncome < minViableIncome) {
    annualIncome = Math.ceil(minViableIncome * 10) / 10;
  }

  return {
    currentAge,
    targetAge,
    currentAssets,
    annualIncome,
    annualExpenses,
    retirementExpenses,
    coastStopAge: Math.max(currentAge + 3, targetAge - 8),
  };
}

// ─── FIRE profiles ─────────────────────────────────────────────────────────────

const FIRE_PROFILES: Record<FireType, Omit<FireTypeResult, 'defaultParams'>> = {
  lean: {
    type: 'lean', label: 'Lean FIRE', emoji: '🌿', tagline: '极简生活，提前自由',
    description: '你倾向于通过压缩支出、提高储蓄率来加速达成财务独立。退休后过着简单但自足的生活，对时间自由的渴望远高于物质消费。',
    characteristics: ['退休后年支出低于平均水平', '储蓄率通常在 40% 以上', '对消费欲望管控能力强'],
    topProblems: ['当前支出是否已经足够精简？', '目标资产额是否匹配极简生活所需？', '如何在低支出状态下应对意外支出？'],
    nextSteps: ['精算退休后真实年支出，作为 FIRE 目标基础', '检查当前储蓄率，设定月度储蓄底线', '建立 3–6 个月的现金应急缓冲'],
  },
  traditional: {
    type: 'traditional', label: 'Traditional FIRE', emoji: '🔥', tagline: '稳健积累，按计划退休',
    description: '你走的是经典 FIRE 路径：收入减去支出持续积累，按预设收益率和时间线达成财务独立。生活质量与速度之间保持平衡。',
    characteristics: ['退休后生活水平与现在相近', '储蓄率 20–40%，稳定可持续', '对计划性和可预测性看重'],
    topProblems: ['当前储蓄率是否能支撑目标时间线？', '收益率假设是否合理？', '通胀对退休支出的影响是否已纳入？'],
    nextSteps: ['确认退休后年支出目标，测算 FIRE 目标资产', '对比当前进度与目标时间线', '评估收益率假设的敏感性'],
  },
  fat: {
    type: 'fat', label: 'Fat FIRE', emoji: '💎', tagline: '高品质退休，不将就',
    description: '你希望退休后依然维持甚至提升生活品质。这意味着更高的资产目标，但你的收入和储蓄能力支撑这条路线。',
    characteristics: ['退休后年支出高于平均水平', '对生活品质有明确要求', '通常需要更高的资产目标（年支出的 28–33 倍）'],
    topProblems: ['精确的退休后年支出是多少？', '如何在高支出目标下保持储蓄率？', '是否有足够的收入增长空间支撑计划？'],
    nextSteps: ['逐项列出退休后期望的年消费清单', '以 3.5% 提取率测算更保守的目标资产', '规划高收益资产配置策略'],
  },
  barista: {
    type: 'barista', label: 'Barista FIRE', emoji: '☕', tagline: '半退休，轻松自由',
    description: '你不需要资产覆盖全部退休支出，退休后的轻量兼职或自由职业可以补足差额。这让你可以更早离开高压工作，同时保持社会联结。',
    characteristics: ['退休后接受继续从事低压工作', '需要积累的资产低于 Full FIRE', '追求工作与自由之间的平衡过渡'],
    topProblems: ['退休后兼职能稳定提供多少年收入？', '减去兼职收入后，还需要资产覆盖多少？', '如何设计从全职到兼职的过渡路径？'],
    nextSteps: ['明确退休后愿意做的兼职类型和预期年收入', '用调整后净支出测算 Barista FIRE 目标资产', '规划过渡期：何时可以辞掉主业？'],
  },
  coast: {
    type: 'coast', label: 'Coast FIRE', emoji: '🌊', tagline: '到达临界点，让资产自己跑',
    description: '你已经或即将积累到一个"临界点"——此后即使不再主动储蓄，资产也能随时间自然增长到退休所需。到达临界点后，只需维持收支平衡。',
    characteristics: ['重视时间自由胜过快速积累', '有一定资产基础，时间跨度较长', '临界点后可大幅降低工作强度'],
    topProblems: ['Coast 临界点资产具体是多少？', '当前距离临界点还有多远？', '到达临界点后如何调整工作与生活？'],
    nextSteps: ['计算你的 Coast FIRE 临界点资产', '对比当前资产，评估距临界点的时间', '规划到达临界点后的收支平衡方案'],
  },
  'coast-traditional': {
    type: 'coast-traditional', label: 'Coast + Barista FIRE', emoji: '🌊☕', tagline: '先 Coast，再半退休过渡',
    description: '你结合了 Coast 和 Barista 的特征：先达到 Coast 临界点，届时切换到低压工作或兼职状态，兼职收入覆盖日常开销，资产自然增长到 FIRE 目标。',
    characteristics: ['分阶段降低工作强度', '对两种过渡形式都有接受度', '注重时间自由与财务安全的平衡'],
    topProblems: ['Coast 临界点是多少，现在离它有多远？', '过渡期兼职收入能覆盖生活成本吗？', '两个阶段如何衔接？'],
    nextSteps: ['先算 Coast 临界点，确定第一阶段目标', '规划过渡期的兼职方案和月度收支', '设定最终 Full FIRE 的时间线'],
  },
};

export function getFireResult(answers: Partial<QuestionnaireAnswers>): FireTypeResult {
  const type = classify(answers);
  const defaultParams = buildDefaultParams(answers);
  return { ...FIRE_PROFILES[type], defaultParams };
}
