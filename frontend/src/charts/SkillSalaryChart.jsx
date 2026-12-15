import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

const STEP = 10000;

/**
 * 各技能平均月薪範圍長條圖（/api/job/skills/salary）。
 */
const SkillSalaryChart = ({ isDark, height = 360, filters = {} }) => {
  const t = chartTheme(isDark);
  const salary = useApi('/api/job/skills/salary');

  const salaryRows = useMemo(() => {
    if (!salary.data) return undefined;
    if (filters.stype && filters.stype !== '月薪') return [];
    return salary.data
      .filter((r) => !filters.skill || r.skill_demand === filters.skill)
      .map((r) => ({
        skill_demand: r.skill_demand,
        avg_min: Number(r.avg_min),
        avg_max: Number(r.avg_max),
        range: [Number(r.avg_min), Number(r.avg_max)],
      }));
  }, [salary.data, filters.skill, filters.stype]);

  // X 軸從資料範圍外推到整萬，每 1 萬一個刻度
  const lo = salaryRows?.length ? Math.floor(Math.min(...salaryRows.map((r) => r.avg_min)) / STEP) * STEP : 0;
  const rawHi = salaryRows?.length ? Math.ceil(Math.max(...salaryRows.map((r) => r.avg_max)) / STEP) * STEP : STEP;
  const hi = rawHi <= lo ? lo + STEP : rawHi;
  const salaryTicks = Array.from({ length: (hi - lo) / STEP + 1 }, (_, i) => lo + i * STEP);

  return (
    <ChartCard
      title="各技能平均月薪範圍"
      subtitle="只計入標示月薪的職缺；長條左端是平均下限、右端是平均上限"
      loading={salary.loading}
      error={salary.error}
      empty={!salary.loading && !salary.error && (!salaryRows || salaryRows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={salaryRows} layout="vertical" margin={{ left: 8, right: 32 }} barCategoryGap={10}>
            <CartesianGrid horizontal={false} stroke={t.grid} />
            <XAxis
              type="number"
              domain={[lo, hi]}
              ticks={salaryTicks}
              tickFormatter={(v) => `${v / 10000} 萬`}
              tick={t.axisTick}
              axisLine={t.axisLine}
              tickLine={false}
            />
            <YAxis type="category" dataKey="skill_demand" width={64} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
            <Tooltip
              {...t.tooltip}
              formatter={(v) => [`${formatNumber(v[0])} ～ ${formatNumber(v[1])}`, '平均月薪']}
            />
            <Bar dataKey="range" fill={t.series[0]} radius={4} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default SkillSalaryChart;
