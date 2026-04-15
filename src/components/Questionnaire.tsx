import { useState } from 'react';
import type { QuestionnaireAnswers } from '../types';

interface Question {
  id: keyof QuestionnaireAnswers;
  text: string;
  options: string[];
}

const QUESTIONS: Question[] = [
  { id: 'q1',  text: '你的年龄范围是？',                               options: ['18-24', '25-30', '31-35', '36-45', '46+'] },
  { id: 'q2',  text: '你希望在多少岁实现财务自由？',                    options: ['30前', '35-40', '40-50', '50-55', '55+', '无明确目标'] },
  { id: 'q3',  text: '退休后你更希望过什么样的生活？',                  options: ['极简低消费', '正常舒适生活', '高品质生活'] },
  { id: 'q4',  text: '你能接受退休后继续做兼职或自由职业吗？',           options: ['完全可以', '偶尔可以', '不想再工作'] },
  { id: 'q5',  text: '目前你的月储蓄/投资占税后收入的比例大约是？',      options: ['<10%', '10-25%', '25-40%', '40-60%', '>60%'] },
  { id: 'q6',  text: '你目前已有多少可投资资产？',                       options: ['几乎没有', '10万以下', '10-50万', '50-200万', '200万以上'] },
  { id: 'q7',  text: '距离你的目标退休年龄还有多久？',                  options: ['5年内', '5-10年', '10-20年', '20年以上'] },
  { id: 'q8',  text: '你更在意哪一项？',                               options: ['尽快脱离高压工作', '维持当前生活质量', '两者平衡'] },
  { id: 'q9',  text: '面对市场波动，你更倾向于？',                      options: ['保守稳健（债券/存款为主）', '平衡型', '积极增长（股票为主）'] },
  { id: 'q10', text: '你觉得自己目前最大的障碍是什么？',                options: ['收入不足', '支出太高', '没有明确计划', '缺乏坚持动力', '不懂投资'] },
];

interface Props {
  onComplete: (answers: QuestionnaireAnswers) => void;
}

export default function Questionnaire({ onComplete }: Props) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuestionnaireAnswers>>({});
  const [animating, setAnimating] = useState(false);

  const q = QUESTIONS[current];
  const progress = ((current) / QUESTIONS.length) * 100;

  function selectOption(option: string) {
    if (animating) return;
    const updated = { ...answers, [q.id]: option };
    setAnswers(updated);

    if (current < QUESTIONS.length - 1) {
      setAnimating(true);
      setTimeout(() => {
        setCurrent(current + 1);
        setAnimating(false);
      }, 260);
    } else {
      onComplete(updated as QuestionnaireAnswers);
    }
  }

  function goBack() {
    if (current > 0 && !animating) {
      setCurrent(current - 1);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-white">
      {/* Header */}
      <div className="w-full max-w-xl mb-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-400">
            {current + 1} / {QUESTIONS.length}
          </span>
          <span className="text-sm font-medium text-orange-500">
            {Math.round(progress)}% 完成
          </span>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-500"
            style={{ width: `${((current + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div
        key={current}
        className={`w-full max-w-xl transition-all duration-260 ${animating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0 animate-slide-up'}`}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 mb-8">
          <span className="text-2xl">🔥</span>
          <span className="text-sm font-semibold text-gray-400 tracking-widest uppercase">小火人 FIRE</span>
        </div>

        <h2 className="text-2xl font-semibold text-gray-900 leading-snug mb-8">
          {q.text}
        </h2>

        <div className="space-y-3">
          {q.options.map((opt) => {
            const selected = answers[q.id] === opt;
            return (
              <button
                key={opt}
                onClick={() => selectOption(opt)}
                className={`w-full text-left px-5 py-4 rounded-xl border text-[15px] font-medium transition-all duration-150
                  ${selected
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50/50'
                  }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {current > 0 && (
          <button
            onClick={goBack}
            className="mt-6 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← 上一题
          </button>
        )}
      </div>
    </div>
  );
}
