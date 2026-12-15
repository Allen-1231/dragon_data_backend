import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { matchesJobFilters, useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

/**
 * 各縣市職缺數長條圖（/api/job/city；有進階篩選時改由 /api/job/info 前端彙整）。
 */
const CityJobChart = ({ isDark, height = 480, filters = {} }) => {
  const t = chartTheme(isDark);
  const useJobDetails = Boolean(filters.stype || filters.source);
  const res = useApi(useJobDetails ? '/api/job/info' : '/api/job/city');

  const rows = useMemo(() => {
    if (res.loading || !res.data) return undefined;
    if (!useJobDetails) {
      return filters.city ? res.data.filter((r) => r.city === filters.city) : res.data;
    }

    const counts = new Map();
    res.data.forEach((job) => {
      if (!job.city || job.city === '海外') return;
      if (!matchesJobFilters(job, filters)) return;
      counts.set(job.city, (counts.get(job.city) ?? 0) + 1);
    });
    return [...counts.entries()]
      .map(([city, amount]) => ({ city, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [res.loading, res.data, useJobDetails, filters]);

  return (
    <ChartCard
      title="各縣市職缺數"
      subtitle="排除未標地點與海外職缺"
      loading={res.loading}
      error={res.error}
      empty={!res.loading && !res.error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 56 }}>
            <CartesianGrid horizontal={false} stroke={t.grid} />
            <XAxis type="number" allowDecimals={false} tick={t.axisTick} />
            <YAxis type="category" dataKey="city" width={64} interval={0} tick={t.axisTick} />
            <Tooltip {...t.tooltip} />
            <Bar dataKey="amount" fill={t.series[0]} maxBarSize={24}>
              <LabelList dataKey="amount" position="right" fill={t.axisTick.fill} formatter={formatNumber} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default CityJobChart;
