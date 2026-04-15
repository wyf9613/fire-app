import type { QuestionnaireAnswers, FireType, FireTypeResult, CalculatorParams } from '../types';

// Age range midpoints for pre-filling
const AGE_MIDPOINTS: Record<string, number> = {
  '18-24': 22, '25-30': 27, '31-35': 33, '36-45': 40, '46+': 50,
};

// Target age from Q2
const TARGET_AGES: Record<string, number> = {
  '30前': 28, '35-40': 37, '40-50': 44, '50-55': 52, '55+': 58, '无明确目标': 55,
};

// Asset midpoints from Q6 (万元)
const ASSET_MIDPOINTS: Record<string, number> = {
  '几乎没有': 2, '10万以下': 5, '10-50万': 25, '50-200万': 100, '200万以上': 300,
};

// Savings rate midpoints from Q5
const SAVINGS_RATE_MIDPOINTS: Record<string, number> = {
  '<10%': 0.05, '10-25%': 0.175, '25-40%': 0.325, '40-60%': 0.5, '>60%': 0.65,
};

export function classify(answers: Partial<QuestionnaireAnswers>): FireType {
  const { q3, q4, q5, q6, q7 } = answers;

  // Barista: accepts part-time work
  const acceptsPartTime = q4 === '完全可以' || q4 === '偶尔可以';

  // Lifestyle preference
  const wantsLean = q3 === '极简低消费';
  const wantsFat  = q3 === '高品质生活';

  // Asset situation for coast check
  const hasSubstantialAssets = q6 === '50-200万' || q6 === '200万以上';
  const hasLongHorizon = q7 === '10-20年' || q7 === '20年以上';
  const highSavings = q5 === '40-60%' || q5 === '>60%';

  if (hasSubstantialAssets && hasLongHorizon && !wantsFat) {
    return acceptsPartTime ? 'coast-traditional' : 'coast';
  }
  if (wantsLean && !acceptsPartTime) return 'lean';
  if (wantsFat && !acceptsPartTime) return 'fat';
  if (acceptsPartTime) return 'barista';
  if (highSavings || wantsLean) return 'lean';
  return 'traditional';
}

function buildDefaultParams(answers: Partial<QuestionnaireAnswers>): Partial<CalculatorParams> {
  const currentAge   = AGE_MIDPOINTS[answers.q1 ?? ''] ?? 30;
  const targetAge    = TARGET_AGES[answers.q2 ?? ''] ?? 50;
  const currentAssets = ASSET_MIDPOINTS[answers.q6 ?? ''] ?? 10;
  const savingsRate  = SAVINGS_RATE_MIDPOINTS[answers.q5 ?? ''] ?? 0.3;

  // Conservative income guess: assume expenses = 70%, savings = 30%
  const impliedAnnualIncome = 20; // 万元，placeholder
  const annualExpenses = impliedAnnualIncome * (1 - savingsRate);

  return {
    currentAge,
    targetAge: Math.max(currentAge + 5, targetAge),
    currentAssets,
    annualIncome: impliedAnnualIncome,
    annualExpenses,
    coastStopAge: Math.max(currentAge + 5, targetAge - 10),
  };
}

const FIRE_PROFILES: Record<FireType, Omit<FireTypeResult, 'defaultParams'>> = {
  lean: {
    type: 'lean',
    label: 'Lean FIRE',
    emoji: '🌿',
    tagline: '极简生活，提前自由',
    description:
      '你倾向于通过压缩支出、提高储蓄率来加速达成财务独立。退休后过着简单但自足的生活，对时间自由的渴望远高于物质消费。',
    characteristics: [
      '退休后年支出低于平均水平',
      '储蓄率通常在 40% 以上',
      '对消费欲望管控能力强',
    ],
    topProblems: [
      '当前支出是否已经足够精简？',
      '目标资产额是否匹配极简生活所需？',
      '如何在低支出状态下应对意外支出？',
    ],
    nextSteps: [
      '精算退休后真实年支出，作为 FIRE 目标基础',
      '检查当前储蓄率，设定月度储蓄底线',
      '建立 3–6 个月的现金应急缓冲',
    ],
  },
  traditional: {
    type: 'traditional',
    label: 'Traditional FIRE',
    emoji: '🔥',
    tagline: '稳健积累，按计划退休',
    description:
      '你走的是经典 FIRE 路径：收入-支出之差持续积累，按预设收益率和时间线达成财务独立。生活质量与速度之间保持平衡。',
    characteristics: [
      '退休后生活水平与现在相近',
      '储蓄率 20–40%，稳定可持续',
      '对计划性和可预测性看重',
    ],
    topProblems: [
      '当前储蓄率是否能支撑目标时间线？',
      '收益率假设是否合理？',
      '通胀对退休支出的影响是否已纳入？',
    ],
    nextSteps: [
      '确认退休后年支出目标，测算 FIRE 目标资产',
      '对比当前进度与目标时间线',
      '评估收益率假设的敏感性',
    ],
  },
  fat: {
    type: 'fat',
    label: 'Fat FIRE',
    emoji: '💎',
    tagline: '高质量退休，不将就',
    description:
      '你希望退休后依然维持甚至提升生活品质。这意味着更高的资产目标，但你的收入和储蓄能力支撑这条路线。',
    characteristics: [
      '退休后年支出高于平均水平',
      '对生活品质有明确要求',
      '通常需要更高的资产目标（年支出的 28–33 倍）',
    ],
    topProblems: [
      '精确的退休后年支出是多少？',
      '如何在高支出目标下保持储蓄率？',
      '是否有足够的收入增长空间支撑计划？',
    ],
    nextSteps: [
      '逐项列出退休后期望的年消费清单',
      '以 3.5% 提取率测算更保守的目标资产',
      '规划高收益资产配置策略',
    ],
  },
  barista: {
    type: 'barista',
    label: 'Barista FIRE',
    emoji: '☕',
    tagline: '半退休，轻松自由',
    description:
      '你不需要资产覆盖全部退休支出，退休后的轻量兼职或自由职业可以补足差额。这让你可以更早离开高压工作，同时保持社会联结和少量收入。',
    characteristics: [
      '退休后接受继续从事低压工作',
      '需要积累的资产低于 Full FIRE',
      '追求工作与自由之间的平衡过渡',
    ],
    topProblems: [
      '退休后兼职能稳定提供多少年收入？',
      '减去兼职收入后，还需要资产覆盖多少？',
      '如何设计从全职到兼职的过渡路径？',
    ],
    nextSteps: [
      '明确退休后愿意做的兼职类型和预期年收入',
      '用调整后的净支出测算 Barista FIRE 目标资产',
      '规划过渡期：何时可以辞掉主业？',
    ],
  },
  coast: {
    type: 'coast',
    label: 'Coast FIRE',
    emoji: '🌊',
    tagline: '到达临界点，放手让资产自己跑',
    description:
      '你已经或即将积累到一个"临界点"——此后即使不再主动储蓄，资产也能随时间自然增长到退休所需。到达临界点后，你只需要收支平衡，不再需要强迫储蓄。',
    characteristics: [
      '重视时间自由胜过快速积累',
      '有一定资产基础，时间跨度较长',
      '临界点后可大幅降低工作强度',
    ],
    topProblems: [
      'Coast 临界点资产具体是多少？',
      '当前距离临界点还有多远？',
      '到达临界点后如何调整工作与生活？',
    ],
    nextSteps: [
      '计算你的 Coast FIRE 临界点资产',
      '对比当前资产，评估距临界点的时间',
      '规划到达临界点后的收支平衡方案',
    ],
  },
  'coast-traditional': {
    type: 'coast-traditional',
    label: 'Coast + Barista FIRE',
    emoji: '🌊☕',
    tagline: '先 Coast，再半退休过渡',
    description:
      '你结合了 Coast 和 Barista 的特征：先达到 Coast 临界点，届时可以切换到低压工作或兼职状态，兼职收入覆盖日常开销，资产自然增长到最终 FIRE 目标。',
    characteristics: [
      '分阶段降低工作强度',
      '对两种过渡形式都有接受度',
      '注重时间自由与财务安全的平衡',
    ],
    topProblems: [
      'Coast 临界点是多少，现在离它有多远？',
      '过渡期兼职收入能覆盖生活成本吗？',
      '两个阶段如何衔接？',
    ],
    nextSteps: [
      '先算 Coast 临界点，确定第一阶段目标',
      '规划过渡期的兼职方案和月度收支',
      '设定最终 Full FIRE 的时间线',
    ],
  },
};

export function getFireResult(answers: Partial<QuestionnaireAnswers>): FireTypeResult {
  const type = classify(answers);
  const defaultParams = buildDefaultParams(answers);
  return { ...FIRE_PROFILES[type], defaultParams };
}
