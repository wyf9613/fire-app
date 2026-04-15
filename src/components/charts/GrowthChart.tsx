import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer, Legend,
} from 'recharts';
import type { YearlyDataPoint } from '../../types';
import { fmt } from '../../lib/fireCalculations';

interface Props {
  data: YearlyDataPoint[];
  fireTarget: number;
  fireAge: number | null;
  coastTarget?: number | null;
  coastStopAge?: number;
  showCoast: boolean;
}

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: number;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-700 mb-2">{label} 岁</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-gray-500">{entry.name}:</span>
          <span className="font-medium text-gray-800">{fmt(entry.value)} 元</span>
        </div>
      ))}
    </div>
  );
};

export default function GrowthChart({ data, fireTarget, fireAge, coastTarget, coastStopAge, showCoast }: Props) {
  const maxAsset = Math.max(...data.map((d) => d.optimistic), fireTarget) * 1.1;

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#f97316" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="rangeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#94a3b8" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

          <XAxis
            dataKey="age"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}岁`}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => fmt(v)}
            domain={[0, Math.ceil(maxAsset / 100) * 100]}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Scenario band */}
          <Area
            type="monotone"
            dataKey="optimistic"
            stroke="none"
            fill="url(#rangeGrad)"
            name="乐观情景"
            legendType="none"
          />
          <Area
            type="monotone"
            dataKey="pessimistic"
            stroke="none"
            fill="#fff"
            name="悲观情景"
            legendType="none"
          />

          {/* Base curve */}
          <Area
            type="monotone"
            dataKey="base"
            stroke="#f97316"
            strokeWidth={2.5}
            fill="url(#baseGrad)"
            name="预期资产"
            dot={false}
            activeDot={{ r: 5, fill: '#f97316' }}
          />

          {/* FIRE target line */}
          <ReferenceLine
            y={fireTarget}
            stroke="#f97316"
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{ value: `FIRE 目标 ${fmt(fireTarget)}元`, position: 'insideTopRight', fontSize: 11, fill: '#f97316' }}
          />

          {/* Coast target */}
          {showCoast && coastTarget && (
            <ReferenceLine
              y={coastTarget}
              stroke="#3b82f6"
              strokeDasharray="4 3"
              strokeWidth={1.5}
              label={{ value: `Coast 点 ${fmt(coastTarget)}元`, position: 'insideBottomRight', fontSize: 11, fill: '#3b82f6' }}
            />
          )}

          {/* Fire achievement marker */}
          {fireAge && (
            <ReferenceLine
              x={fireAge}
              stroke="#10b981"
              strokeDasharray="4 3"
              strokeWidth={1.5}
              label={{ value: `${fireAge}岁达成`, position: 'top', fontSize: 11, fill: '#10b981' }}
            />
          )}

          {/* Coast stop age */}
          {showCoast && coastStopAge && coastStopAge > 0 && (
            <ReferenceLine
              x={coastStopAge}
              stroke="#94a3b8"
              strokeDasharray="3 3"
              strokeWidth={1}
              label={{ value: `${coastStopAge}岁停止储蓄`, position: 'insideTopLeft', fontSize: 10, fill: '#94a3b8' }}
            />
          )}

          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, color: '#94a3b8', paddingTop: 8 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
