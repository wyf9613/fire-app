import { useState, useMemo, useCallback } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import type { CalculatorParams, FireTypeResult } from '../types';
import { calculate, fmt, pct } from '../lib/fireCalculations';
import { copyShareLink } from '../lib/urlState';
import GrowthChart from './charts/GrowthChart';
import SensitivityTable from './charts/SensitivityTable';

interface Props {
  fireResult: FireTypeResult;
  initialParams: CalculatorParams;
  onRestart: () => void;
}

function SliderRow({
  label, value, min, max, step, unit, format, onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const display = format ? format(value) : `${value}${unit ?? ''}`;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-600">{label}</label>
        <span className="text-sm font-semibold text-gray-900 tabular-nums">{display}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
        style={{
          background: `linear-gradient(to right, #f97316 ${((value - min) / (max - min)) * 100}%, #e5e7eb ${((value - min) / (max - min)) * 100}%)`
        }}
      />
      <div className="flex justify-between text-xs text-gray-300">
        <span>{format ? format(min) : `${min}${unit ?? ''}`}</span>
        <span>{format ? format(max) : `${max}${unit ?? ''}`}</span>
      </div>
    </div>
  );
}

function NumberInput({
  label, value, unit, onChange,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm text-gray-600">{label}</label>
      <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-orange-400 transition-colors bg-white">
        <span className="text-gray-400 text-sm">¥</span>
        <input
          type="number"
          value={value}
          min={0}
          step={1}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (!isNaN(v) && v >= 0) onChange(v);
          }}
          className="flex-1 outline-none text-sm font-medium text-gray-900 bg-transparent tabular-nums"
        />
        <span className="text-gray-400 text-sm shrink-0">{unit}</span>
      </div>
    </div>
  );
}

function MetricCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl p-4 border ${accent ? 'border-orange-200 bg-orange-50' : 'border-gray-100 bg-gray-50'}`}>
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold tabular-nums ${accent ? 'text-orange-600' : 'text-gray-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

const isCoastType = (type: string) => type === 'coast' || type === 'coast-traditional';
const isBaristaType = (type: string) => type === 'barista' || type === 'coast-traditional';

export default function Calculator({ fireResult, initialParams, onRestart }: Props) {
  const [params, setParams] = useState<CalculatorParams>(initialParams);
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showSensitivity, setShowSensitivity] = useState(false);

  const set = useCallback(<K extends keyof CalculatorParams>(key: K, val: CalculatorParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: val }));
  }, []);

  const results = useMemo(() => calculate(params), [params]);
  const showCoast = isCoastType(fireResult.type);
  const showBarista = isBaristaType(fireResult.type);

  function handleShare() {
    copyShareLink(params).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  function handleReset() {
    setParams(initialParams);
  }

  const yearsToFireDisplay = results.yearsToFire !== null
    ? results.yearsToFire <= 0
      ? '🎉 已达成！'
      : `${results.fireAge} 岁`
    : '暂无法达成';

  const progressColor = results.completionPct >= 80
    ? 'bg-emerald-500'
    : results.completionPct >= 40
    ? 'bg-orange-500'
    : 'bg-orange-400';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔥</span>
            <span className="text-sm font-semibold text-gray-700">小火人 FIRE</span>
            <span className="hidden sm:inline text-gray-300 mx-1">·</span>
            <span className="hidden sm:inline text-sm text-gray-400">{fireResult.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">重置</span>
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-sm bg-gray-900 text-white px-3.5 py-1.5 rounded-lg hover:bg-gray-700 transition-colors"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? '已复制' : '分享链接'}
            </button>
            <button
              onClick={onRestart}
              className="text-sm text-gray-400 hover:text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              重做问卷
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8" id="calculator">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
          {/* ── LEFT: Params ── */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">基础参数</h2>

              <SliderRow label="当前年龄" value={params.currentAge} min={18} max={65} step={1} unit=" 岁"
                onChange={(v) => set('currentAge', v)} />

              <SliderRow label="目标退休年龄" value={params.targetAge} min={params.currentAge + 1} max={75} step={1} unit=" 岁"
                onChange={(v) => set('targetAge', v)} />

              <NumberInput label="当前可投资资产" value={params.currentAssets} unit="万元"
                onChange={(v) => set('currentAssets', v)} />

              <NumberInput label="年收入（税后）" value={params.annualIncome} unit="万元/年"
                onChange={(v) => set('annualIncome', v)} />

              <NumberInput label="当前年支出" value={params.annualExpenses} unit="万元/年"
                onChange={(v) => set('annualExpenses', v)} />

              <NumberInput label="退休后预计年支出" value={params.retirementExpenses} unit="万元/年"
                onChange={(v) => set('retirementExpenses', v)} />

              {showBarista && (
                <NumberInput label="退休后兼职年收入" value={params.partTimeIncome} unit="万元/年"
                  onChange={(v) => set('partTimeIncome', v)} />
              )}
            </div>

            {/* Advanced */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full px-6 py-4 text-left flex items-center justify-between"
              >
                <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest">高级参数</span>
                <span className="text-gray-400 text-xs">{showAdvanced ? '收起 ▲' : '展开 ▼'}</span>
              </button>

              {showAdvanced && (
                <div className="px-6 pb-6 space-y-6 border-t border-gray-50">
                  <div className="pt-4" />
                  <SliderRow label="预期年化收益率" value={params.returnRate * 100} min={0} max={15} step={0.5}
                    format={(v) => `${v.toFixed(1)}%`}
                    onChange={(v) => set('returnRate', v / 100)} />

                  <SliderRow label="安全提取率（SWR）" value={params.withdrawalRate * 100} min={2} max={6} step={0.5}
                    format={(v) => `${v.toFixed(1)}%`}
                    onChange={(v) => set('withdrawalRate', v / 100)} />

                  <SliderRow label="收入年增长率" value={params.incomeGrowthRate * 100} min={0} max={20} step={0.5}
                    format={(v) => `${v.toFixed(1)}%`}
                    onChange={(v) => set('incomeGrowthRate', v / 100)} />

                  {showCoast && (
                    <SliderRow label="停止主动储蓄年龄（Coast）" value={params.coastStopAge}
                      min={params.currentAge + 1} max={params.targetAge - 1} step={1} unit=" 岁"
                      onChange={(v) => set('coastStopAge', v)} />
                  )}
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-gray-400 leading-relaxed px-1">
              ⚠️ 本工具仅供规划参考，所有收益率均由用户自行设定，不构成任何投资建议。过去表现不代表未来结果。
            </p>
          </div>

          {/* ── RIGHT: Results ── */}
          <div className="space-y-4">
            {/* Key metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MetricCard
                label="FIRE 目标资产"
                value={`¥${fmt(results.fireTarget)}`}
                sub={`提取率 ${pct(params.withdrawalRate)}`}
                accent
              />
              <MetricCard
                label="当前完成度"
                value={`${results.completionPct.toFixed(1)}%`}
                sub={`¥${fmt(params.currentAssets)} / ¥${fmt(results.fireTarget)}`}
              />
              <MetricCard
                label="预计达成"
                value={yearsToFireDisplay}
                sub={results.yearsToFire !== null && results.yearsToFire > 0 ? `距今 ${results.yearsToFire.toFixed(1)} 年` : undefined}
              />
              <MetricCard
                label="当前储蓄率"
                value={pct(results.currentSavingsRate)}
                sub={`每年储蓄 ¥${fmt(Math.max(0, params.annualIncome - params.annualExpenses))}`}
              />
            </div>

            {showCoast && results.coastTarget !== null && (
              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  label="Coast 临界点资产"
                  value={`¥${fmt(results.coastTarget)}`}
                  sub="此后无需主动储蓄"
                />
                <MetricCard
                  label="距 Coast 临界点"
                  value={params.currentAssets >= results.coastTarget ? '🌊 已到达！' : `¥${fmt(results.coastTarget - params.currentAssets)}`}
                  sub={params.currentAssets >= results.coastTarget ? '可模拟降低工作强度' : '仍需积累'}
                />
              </div>
            )}

            {/* Progress bar */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">完成进度</span>
                <span className="text-sm font-bold text-gray-900">{results.completionPct.toFixed(1)}%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                  style={{ width: `${Math.min(100, results.completionPct)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>¥ 0</span>
                <span>¥ {fmt(results.fireTarget)} 元（目标）</span>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">资产增长预测</h3>
              <GrowthChart
                data={results.yearlyData}
                fireTarget={results.fireTarget}
                fireAge={results.fireAge}
                coastTarget={results.coastTarget}
                coastStopAge={params.coastStopAge}
                showCoast={showCoast}
              />
              <p className="text-xs text-gray-400 mt-3 text-center">
                阴影区间为收益率 ±2% 情景；图表仅展示退休后 10 年
              </p>
            </div>

            {/* Sensitivity */}
            <div>
              <button
                onClick={() => setShowSensitivity(!showSensitivity)}
                className="w-full text-left text-sm text-gray-500 hover:text-gray-700 font-medium py-2 flex items-center gap-2 transition-colors"
              >
                <span>{showSensitivity ? '▼' : '▶'}</span>
                敏感性分析（各变量 ±20% 对达成年龄的影响）
              </button>
              {showSensitivity && (
                <div className="mt-2 animate-slide-up">
                  <SensitivityTable rows={results.sensitivity} baseFireAge={results.fireAge} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
