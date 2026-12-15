import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { matchesJobFilters, useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

/**
 * 月薪區間分布長條圖（/api/job/salary；有條件篩選時改由 /api/job/info 前端彙整）。
 */
const SalaryDistChart = ({ isDark, height = 360, filters = {} }) => {
  const t = chartTheme(isDark);
  const useJobDetails = Boolean(filters.city || filters.stype || filters.source);
  const res = useApi(useJobDetails ? '/api/job/info' : '/api/job/salary');

  const rows = useMemo(() => {
    if (res.loading || !res.data) return undefined;
    if (!useJobDetails) return res.data;

    const buckets = new Map();
    res.data.forEach((job) => {
      if (!matchesJobFilters(job, filters)) return;
      if (job.salary_type !== '月薪' || job.salary_min == null || job.salary_max == null) return;

      const rangeStart = Math.min(Math.floor((job.salary_min + job.salary_max) / 2 / 10000) * 10000, 100000);
      buckets.set(rangeStart, (buckets.get(rangeStart) ?? 0) + 1);
    });

    return [...buckets.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([range_start, amount]) => ({
        range_start,
        amount,
        label: range_start >= 100000 ? '10 萬以上' : `${range_start / 10000} 萬 ~ ${range_start / 10000 + 1} 萬`,
      }));
  }, [res.loading, res.data, useJobDetails, filters]);

  return (
    <ChartCard
      title="月薪分布"
      subtitle="以（月薪下限＋上限）÷ 2 分組，每 1 萬一個區間；面議、年薪、時薪不列入"
      loading={res.loading}
      error={res.error}
      empty={!res.loading && !res.error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={rows} margin={{ top: 24, left: 8, right: 8, bottom: 16 }} barCategoryGap={4}>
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
              domain={[
                0,
                (max) => {
                  if (!Number.isFinite(max) || max <= 0) return 10;
                  const step = max > 200 ? 100 : max > 40 ? 20 : 5;
                  return Math.ceil(max / step) * step;
                },
              ]}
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
