import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

/**
 * 月薪區間分布長條圖（/api/job/salary）。
 */
const SalaryDistChart = ({ isDark, height = 360 }) => {
  const t = chartTheme(isDark);
  const salary = useApi('/api/job/salary');

  return (
    <ChartCard
      title="月薪分布"
      subtitle="以（月薪下限＋上限）÷ 2 分組，每 1 萬一個區間；面議、年薪、時薪不列入"
      loading={salary.loading}
      error={salary.error}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={salary.data} margin={{ top: 24, left: 8, right: 8, bottom: 16 }} barCategoryGap={4}>
            <CartesianGrid vertical={false} stroke={t.grid} />
            {/* 刻度用短標籤（3–4、10+），完整區間名稱放在 tooltip */}
            <XAxis
              dataKey="range_start"
              interval={0}
              tickFormatter={(v) => (v >= 100000 ? '10+' : `${v / 10000}–${v / 10000 + 1}`)}
              label={{ value: '月薪（萬元）', position: 'insideBottom', offset: -4, fill: t.textSecondary, fontSize: 13 }}
              tick={t.axisTick}
              axisLine={t.axisLine}
              tickLine={false}
            />
            <YAxis
              domain={[0, (max) => Math.ceil(max / 100) * 100]}
              tickCount={4}
              allowDecimals={false}
              tick={t.axisTick}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              {...t.tooltip}
              labelFormatter={(_v, payload) => payload?.[0]?.payload.label}
              formatter={(v) => [`${formatNumber(v)} 筆`, '職缺數']}
            />
            <Bar dataKey="amount" fill={t.series[0]} radius={[4, 4, 0, 0]}>
              <LabelList dataKey="amount" position="top" fill={t.textSecondary} fontSize={13} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default SalaryDistChart;
