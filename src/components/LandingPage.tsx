interface Props {
  onStart: () => void;
}

const FIRE_TYPES = [
  { emoji: '🌿', name: 'Lean FIRE', desc: '极简生活，提前自由' },
  { emoji: '🔥', name: 'Traditional FIRE', desc: '稳健积累，按计划退休' },
  { emoji: '💎', name: 'Fat FIRE', desc: '高品质退休，不将就' },
  { emoji: '☕', name: 'Barista FIRE', desc: '半退休，轻松自由' },
  { emoji: '🌊', name: 'Coast FIRE', desc: '到达临界点，让资产自己跑' },
];

const STATS = [
  { value: '25×', label: '传统退休需积累年支出的 25 倍' },
  { value: '4%', label: '安全提取率是 FIRE 计划的核心公式' },
  { value: '10题', label: '完成问卷，找到你的 FIRE 路径' },
];

export default function LandingPage({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🔥</span>
          <span className="font-bold text-gray-900 text-lg">小火人</span>
        </div>
        <button
          onClick={onStart}
          className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
        >
          开始测算 →
        </button>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center max-w-3xl mx-auto w-full">
        <div className="animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-8">
            <span>🔥</span>
            <span>FIRE 财务自由计划</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 leading-tight tracking-tight mb-6">
            把「财务自由」<br />
            <span className="text-orange-500">算清楚，盯到底</span>
          </h1>

          <p className="text-lg text-gray-500 leading-relaxed max-w-xl mx-auto mb-10">
            10 个问题找到你的 FIRE 类型，测算目标资产与达成时间，
            生成专属路径计划——不是鸡汤，是数字。
          </p>

          {/* CTA */}
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-2xl text-[15px] transition-colors shadow-lg shadow-orange-200"
          >
            开始测算我的 FIRE 计划
            <span className="text-lg">→</span>
          </button>
          <p className="text-sm text-gray-400 mt-3">免费 · 无需注册 · 数据仅在本地计算</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-2xl mt-16 mb-16">
          {STATS.map((s) => (
            <div key={s.value} className="bg-gray-50 rounded-2xl p-5 text-center">
              <div className="text-2xl font-bold text-orange-500 mb-1">{s.value}</div>
              <div className="text-xs text-gray-500 leading-snug">{s.label}</div>
            </div>
          ))}
        </div>

        {/* FIRE types */}
        <div className="w-full max-w-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">
            你属于哪一类？
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {FIRE_TYPES.map((t) => (
              <div
                key={t.name}
                className="flex flex-col items-center gap-2 bg-gray-50 hover:bg-orange-50 border border-transparent hover:border-orange-200 rounded-2xl p-4 cursor-pointer transition-all duration-150"
                onClick={onStart}
              >
                <span className="text-2xl">{t.emoji}</span>
                <span className="text-xs font-semibold text-gray-700 text-center leading-snug">{t.name}</span>
                <span className="text-xs text-gray-400 text-center leading-snug">{t.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-300 py-6">
        小火人 FIRE · 仅供财务规划参考，不构成投资建议
      </footer>
    </div>
  );
}
