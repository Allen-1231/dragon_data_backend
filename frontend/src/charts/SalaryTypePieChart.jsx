import { useMemo } from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { matchesJobFilters, useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber, formatPercent } from './ChartTheme';

/**
 * 薪資型態占比圓餅圖（/api/job/info）。
 */
const SalaryTypePieChart = ({ isDark, height = 420, filters = {} }) => {
  const t = chartTheme(isDark);
  const res = useApi('/api/job/info');

  const rows = useMemo(() => {
    if (res.loading || !res.data) return undefined;

    const counts = new Map();
    let total = 0;
    res.data.forEach((job) => {
      if (!matchesJobFilters(job, filters)) return;
      const stype = job.salary_type || '未標示';
      counts.set(stype, (counts.get(stype) ?? 0) + 1);
      total += 1;
    });

    if (total === 0) return [];

    return [...counts.entries()]
      .map(([name, value]) => ({
        name,
        value,
        percent: value / total,
      }))
      .sort((a, b) => b.value - a.value);
  }, [res.loading, res.data, filters]);

  return (
    <ChartCard
      title="薪資型態占比"
      loading={res.loading}
      error={res.error}
      empty={!res.loading && !res.error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <PieChart margin={{ top: 16, bottom: 16, left: 16, right: 16 }}>
            <Tooltip
              {...t.tooltip}
              formatter={(v, name, item) => [
                `${formatNumber(v)} 筆 (${formatPercent(item.payload.percent)})`,
                name,
              ]}
            />
            <Legend
              {...t.legend}
              layout="horizontal"
              verticalAlign="bottom"
              align="center"
              formatter={(value, entry) => (
                <span style={{ color: t.textSecondary, marginRight: 12 }}>
                  {value} ({formatNumber(entry.payload.value)} 筆)
                </span>
              )}
            />
            <Pie
              data={rows}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={110}
              innerRadius={55}
              paddingAngle={2}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
              labelLine={true}
            >
              {rows?.map((_, index) => (
                <Cell key={`cell-${index}`} fill={t.series[index % t.series.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default SalaryTypePieChart;
