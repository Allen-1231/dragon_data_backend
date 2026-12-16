import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { matchesJobFilters, useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

/**
 * 各縣市平均月薪水平長條圖（/api/job/info）。
 */
const CitySalaryChart = ({ isDark, height = 480, filters = {} }) => {
  const t = chartTheme(isDark);
  const res = useApi('/api/job/info');

  const rows = useMemo(() => {
    if (res.loading || !res.data) return undefined;

    const cityMap = new Map();
    res.data.forEach((job) => {
      if (!job.city || job.city === '海外') return;
      if (!matchesJobFilters(job, filters)) return;
      if (job.salary_type !== '月薪' || job.salary_min == null || job.salary_max == null) return;

      const avgSalary = (job.salary_min + job.salary_max) / 2;
      if (!cityMap.has(job.city)) {
        cityMap.set(job.city, { sum: 0, count: 0 });
      }
      const item = cityMap.get(job.city);
      item.sum += avgSalary;
      item.count += 1;
    });

    return [...cityMap.entries()]
      .map(([city, { sum, count }]) => ({
        city,
        avgSalary: Math.round(sum / count),
        count,
      }))
      .sort((a, b) => b.avgSalary - a.avgSalary);
  }, [res.loading, res.data, filters]);

  return (
    <ChartCard
      title="各縣市平均月薪水平"
      loading={res.loading}
      error={res.error}
      empty={!res.loading && !res.error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 64 }}>
            <CartesianGrid horizontal={false} stroke={t.grid} />
            <XAxis
              type="number"
              domain={[
                0,
                (max) => {
                  if (!Number.isFinite(max) || max <= 0) return 100000;
                  const step = 10000;
                  return Math.ceil(max / step) * step;
                },
              ]}
              tickFormatter={(v) => `${v / 10000} 萬`}
              tick={t.axisTick}
              axisLine={t.axisLine}
              tickLine={false}
            />
            <YAxis type="category" dataKey="city" width={64} interval={0} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
            <Tooltip
              {...t.tooltip}
              formatter={(v, name, item) => [
                `${formatNumber(v)} 元 (有效樣本 ${formatNumber(item.payload.count)} 筆)`,
                '平均月薪',
              ]}
            />
            <Bar dataKey="avgSalary" fill={t.series[1] || t.series[0]} maxBarSize={24} radius={[0, 4, 4, 0]}>
              <LabelList
                dataKey="avgSalary"
                position="right"
                fill={t.axisTick.fill}
                formatter={(v) => `${(v / 10000).toFixed(1)} 萬`}
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default CitySalaryChart;
