import type { SensitivityRow } from '../../types';

interface Props {
  rows: SensitivityRow[];
  baseFireAge: number | null;
}

function cell(age: number | null, base: number | null) {
  if (age === null) return { label: '无法达成', delta: null };
  if (base === null) return { label: `${age} 岁`, delta: null };
  const delta = age - base;
  return {
    label: `${age} 岁`,
    delta,
  };
}

function DeltaBadge({ delta }: { delta: number | null }) {
  if (delta === null) return null;
  if (delta === 0) return <span className="text-gray-400 text-xs ml-1">—</span>;
  const positive = delta > 0; // positive delta = later = worse
  return (
    <span className={`text-xs font-medium ml-1 ${positive ? 'text-red-500' : 'text-emerald-600'}`}>
      {positive ? `+${delta}年` : `${delta}年`}
    </span>
  );
}

export default function SensitivityTable({ rows, baseFireAge }: Props) {
  return (
    <div className="rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">敏感性分析</h3>
        <p className="text-xs text-gray-400 mt-0.5">各变量变化 ±20% 对达成年龄的影响</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">变量</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">−20%</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-orange-500 uppercase tracking-wider">基准</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">+20%</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const m = cell(row.minus20, baseFireAge);
              const b = cell(row.base, null);
              const p = cell(row.plus20, baseFireAge);
              return (
                <tr key={row.variable} className="border-t border-gray-50">
                  <td className="px-5 py-3.5 font-medium text-gray-700">{row.variable}</td>
                  <td className="px-4 py-3.5 text-center text-gray-600">
                    {m.label}
                    <DeltaBadge delta={m.delta} />
                  </td>
                  <td className="px-4 py-3.5 text-center font-semibold text-orange-600">
                    {b.label}
                  </td>
                  <td className="px-4 py-3.5 text-center text-gray-600">
                    {p.label}
                    <DeltaBadge delta={p.delta} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
