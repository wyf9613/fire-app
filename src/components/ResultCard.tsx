import type { FireTypeResult } from '../types';

interface Props {
  result: FireTypeResult;
  onContinue: () => void;
}

const TYPE_COLORS: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  lean:              { bg: 'bg-emerald-50',  border: 'border-emerald-200', text: 'text-emerald-800', badge: 'bg-emerald-100 text-emerald-700' },
  traditional:       { bg: 'bg-orange-50',   border: 'border-orange-200',  text: 'text-orange-800',  badge: 'bg-orange-100 text-orange-700' },
  fat:               { bg: 'bg-purple-50',   border: 'border-purple-200',  text: 'text-purple-800',  badge: 'bg-purple-100 text-purple-700' },
  barista:           { bg: 'bg-amber-50',    border: 'border-amber-200',   text: 'text-amber-800',   badge: 'bg-amber-100 text-amber-700' },
  coast:             { bg: 'bg-blue-50',     border: 'border-blue-200',    text: 'text-blue-800',    badge: 'bg-blue-100 text-blue-700' },
  'coast-traditional':{ bg: 'bg-cyan-50',   border: 'border-cyan-200',    text: 'text-cyan-800',    badge: 'bg-cyan-100 text-cyan-700' },
};

export default function ResultCard({ result, onContinue }: Props) {
  const colors = TYPE_COLORS[result.type] ?? TYPE_COLORS.traditional;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16 bg-white">
      <div className="w-full max-w-xl animate-slide-up">
        {/* Brand */}
        <div className="flex items-center gap-2 mb-8">
          <span className="text-2xl">🔥</span>
          <span className="text-sm font-semibold text-gray-400 tracking-widest uppercase">小火人 FIRE</span>
        </div>

        {/* Type badge */}
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold mb-5 ${colors.badge}`}>
          <span>{result.emoji}</span>
          <span>{result.label}</span>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">
          {result.tagline}
        </h1>
        <p className="text-gray-500 leading-relaxed mb-8">
          {result.description}
        </p>

        {/* Card */}
        <div className={`rounded-2xl border p-6 mb-6 ${colors.bg} ${colors.border}`}>
          <h3 className={`text-xs font-bold uppercase tracking-widest mb-4 ${colors.text} opacity-60`}>你的核心特征</h3>
          <ul className="space-y-2">
            {result.characteristics.map((c) => (
              <li key={c} className={`flex items-start gap-2 text-sm font-medium ${colors.text}`}>
                <span className="mt-0.5 shrink-0">·</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Problems + steps */}
        <div className="grid grid-cols-1 gap-4 mb-8">
          <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">你最重要的 3 个问题</h3>
            <ol className="space-y-2">
              {result.topProblems.map((p, i) => (
                <li key={p} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-gray-200 text-gray-600 text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">接下来建议做的 3 件事</h3>
            <ol className="space-y-2">
              {result.nextSteps.map((s, i) => (
                <li key={s} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <button
          onClick={onContinue}
          className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors text-[15px]"
        >
          查看我的 FIRE 计划 →
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          基于问卷答案估算，所有参数均可在下一步自定义
        </p>
      </div>
    </div>
  );
}
