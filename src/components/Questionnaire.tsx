import { useState } from 'react';
import type { QuestionnaireAnswers } from '../types';

interface Question {
  id: keyof QuestionnaireAnswers;
  text: string;
  sub?: string;
  options: string[];
}

const QUESTIONS: Question[] = [
  {
    id: 'q1',
    text: '你现在多大？',
    options: ['18-24', '25-30', '31-35', '36-45', '46+'],
  },
  {
    id: 'q2',
    text: '你希望在几岁实现财务自由？',
    sub: '可以是完全退休，也可以是不再被迫工作',
    options: ['30岁前', '35-40岁', '40-50岁', '50-55岁', '55岁以上', '没想好'],
  },
  {
    id: 'q3',
    text: '退休后，你每个月大概要花多少钱？',
    sub: '选一个最接近你理想生活方式的区间',
    options: ['5000以下', '5000-1万', '1-2万', '2-4万', '4万以上'],
  },
  {
    id: 'q4',
    text: '你现在对自己工作的感受是？',
    sub: '这会帮助我们判断你是否适合「半退休」路线',
    options: [
      '很讨厌，越快逃离越好',
      '还行，但压力太大想喘息',
      '挺好，轻松版本也愿意做',
      '喜欢，退休后也会做点什么',
    ],
  },
  {
    id: 'q5',
    text: '退休后，你愿意继续工作吗？',
    sub: '比如兼职、自由职业、做自己喜欢的事',
    options: [
      '完全不想工作',
      '可以做点喜欢的事',
      '愿意，能覆盖大部分开销',
    ],
  },
  {
    id: 'q6',
    text: '你目前税后年收入大约是？',
    options: ['10万以下', '10-20万', '20-40万', '40-80万', '80万以上'],
  },
  {
    id: 'q7',
    text: '你目前每月大概能存下（含投资）多少？',
    options: ['几乎存不下', '3000以下', '3000-8000', '8000-2万', '2万以上'],
  },
  {
    id: 'q8',
    text: '你目前有多少可投资资产？',
    sub: '股票、基金、存款等，不含房产',
    options: ['几乎没有', '10万以下', '10-50万', '50-200万', '200万以上'],
  },
  {
    id: 'q9',
    text: '对于投资亏损，你的接受程度是？',
    options: [
      '很难接受，宁可收益低也要稳',
      '可以接受短期波动，追求长期增长',
      '风险越高收益越高，我能承受大幅波动',
    ],
  },
  {
    id: 'q10',
    text: '你觉得自己实现 FIRE 最大的障碍是？',
    options: ['收入不够高', '支出压缩不下去', '没有清晰的计划', '缺乏坚持的动力', '不知道怎么投资'],
  },
];

interface Props {
  onComplete: (answers: QuestionnaireAnswers) => void;
}

export default function Questionnaire({ onComplete }: Props) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuestionnaireAnswers>>({});
  const [animating, setAnimating] = useState(false);

  const q = QUESTIONS[current];

  function selectOption(option: string) {
    if (animating) return;
    const updated = { ...answers, [q.id]: option };
    setAnswers(updated);

    if (current < QUESTIONS.length - 1) {
      setAnimating(true);
      setTimeout(() => {
        setCurrent(current + 1);
        setAnimating(false);
      }, 240);
    } else {
      onComplete(updated as QuestionnaireAnswers);
    }
  }

  function goBack() {
    if (current > 0 && !animating) setCurrent(current - 1);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-white">
      {/* Progress */}
      <div className="w-full max-w-xl mb-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-400">{current + 1} / {QUESTIONS.length}</span>
          <span className="text-sm font-medium text-orange-500">{Math.round(((current + 1) / QUESTIONS.length) * 100)}%</span>
        </div>
        <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-500 rounded-full transition-all duration-500"
            style={{ width: `${((current + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card */}
      <div
        key={current}
        className={`w-full max-w-xl transition-all duration-240 ${animating ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0 animate-slide-up'}`}
      >
        <div className="flex items-center gap-2 mb-8">
          <span className="text-2xl">🔥</span>
          <span className="text-sm font-semibold text-gray-400 tracking-widest uppercase">小火人 FIRE</span>
        </div>

        <h2 className="text-2xl font-semibold text-gray-900 leading-snug mb-2">{q.text}</h2>
        {q.sub && <p className="text-sm text-gray-400 mb-7">{q.sub}</p>}
        {!q.sub && <div className="mb-7" />}

        <div className="space-y-3">
          {q.options.map((opt) => {
            const selected = answers[q.id] === opt;
            return (
              <button
                key={opt}
                onClick={() => selectOption(opt)}
                className={`w-full text-left px-5 py-4 rounded-xl border text-[15px] font-medium transition-all duration-150 ${
                  selected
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
          <button onClick={goBack} className="mt-6 text-sm text-gray-400 hover:text-gray-600 transition-colors">
            ← 上一题
          </button>
        )}
      </div>
    </div>
  );
}
