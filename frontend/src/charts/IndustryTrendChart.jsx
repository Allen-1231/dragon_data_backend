import { useMemo, useState } from 'react';
import { Segmented } from 'antd';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

const METRICS = [
  { value: 'people', label: '從業人數', unit: '人', tick: (v) => formatNumber(v) },
  { value: 'salary_month', label: '平均月薪', unit: '元', tick: (v) => `${v / 10000} 萬` },
  { value: 'salary_year', label: '平均年薪', unit: '元', tick: (v) => `${v / 10000} 萬` },
];

// 4 條線 = 2 個行業 × 2 個職類，順序固定，顏色跟著線走
const SERIES = [
  { industry: '電腦程式設計、諮詢及相關服務業', job_cate: '資訊專業人員', name: '程式設計業・資訊專業人員' },
  { industry: '電腦程式設計、諮詢及相關服務業', job_cate: '資訊管理維護技術員', name: '程式設計業・資訊管理維護技術員' },
  { industry: '資訊服務業', job_cate: '資訊專業人員', name: '資訊服務業・資訊專業人員' },
  { industry: '資訊服務業', job_cate: '資訊管理維護技術員', name: '資訊服務業・資訊管理維護技術員' },
];

/**
 * 產業趨勢折線圖：勞動部 2022～2025 統計（/api/job/trend）。
 */
const IndustryTrendChart = ({ isDark, height = 420, filters = {} }) => {
  const t = chartTheme(isDark);
  const [metricKey, setMetricKey] = useState('salary_month');
  const metric = METRICS.find((m) => m.value === metricKey);
  const trend = useApi('/api/job/trend');

  const visibleSeries = useMemo(
    () =>
      SERIES.filter(
        (s) =>
          (!filters.industry || s.industry === filters.industry) &&
          (!filters.category || s.job_cate === filters.category),
      ),
    [filters.industry, filters.category],
  );

  // 轉成一年一列：{ year, 程式設計業・資訊專業人員: 值, ... }
  const rows = useMemo(() => {
    if (!trend.data) return undefined;
    const years = [...new Set(trend.data.map((r) => r.year))].sort();
    return years.map((year) => {
      const row = { year };
      visibleSeries.forEach((s) => {
        const hit = trend.data.find((r) => r.year === year && r.industry === s.industry && r.job_cate === s.job_cate);
        row[s.name] = hit ? hit[metricKey] : null;
      });
      return row;
    });
  }, [trend.data, metricKey, visibleSeries]);

  return (
    <ChartCard
      title={`產業趨勢：${metric.label}`}
      subtitle="資料來源：勞動部 2022～2025 年度統計"
      extra={
        <Segmented
          size="small"
          value={metricKey}
          onChange={setMetricKey}
          options={METRICS.map(({ value, label }) => ({ value, label }))}
        />
      }
      loading={trend.loading}
      error={trend.error}
      empty={!trend.loading && !trend.error && (!rows || rows.length === 0 || visibleSeries.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <LineChart data={rows} margin={{ top: 16, left: 8, right: 24 }}>
            <CartesianGrid vertical={false} stroke={t.grid} />
            <XAxis dataKey="year" tick={t.axisTick} axisLine={t.axisLine} tickLine={false} padding={{ left: 24, right: 24 }} />
            <YAxis tickFormatter={metric.tick} tick={t.axisTick} axisLine={false} tickLine={false} width={72} />
            <Tooltip
              {...t.tooltip}
              cursor={{ stroke: t.axis }}
              formatter={(v, name) => [`${formatNumber(v)} ${metric.unit}`, name]}
            />
            <Legend {...t.legend} verticalAlign="top" height={56} />
            {visibleSeries.map((s) => {
              const color = t.series[SERIES.indexOf(s)];
              return (
                <Line
                  key={s.name}
                  dataKey={s.name}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 4, fill: color, stroke: t.surface, strokeWidth: 2 }}
                  activeDot={{ r: 6, stroke: t.surface, strokeWidth: 2 }}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default IndustryTrendChart;
