import { useMemo, useState } from 'react';
import { Segmented } from 'antd';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

const METRICS = [
  { value: 'salary_month', label: '平均月薪', step: 10000, subtitle: '每年 7 月經常性薪資（勞動部），滑鼠移上去可看年增率' },
  {
    value: 'salary_year',
    label: '平均年薪',
    step: 100000,
    subtitle: '勞動部欄位為「去年全年薪資所得」，代表前一年的所得，滑鼠移上去可看年增率',
  },
];

// 4 條線 = 2 個行業 × 2 個職類，順序固定，顏色跟著線走
const SERIES = [
  { industry: '電腦程式設計、諮詢及相關服務業', job_cate: '資訊專業人員', name: '程式設計業・資訊專業人員' },
  { industry: '電腦程式設計、諮詢及相關服務業', job_cate: '資訊管理維護技術員', name: '程式設計業・資訊管理維護技術員' },
  { industry: '資訊服務業', job_cate: '資訊專業人員', name: '資訊服務業・資訊專業人員' },
  { industry: '資訊服務業', job_cate: '資訊管理維護技術員', name: '資訊服務業・資訊管理維護技術員' },
];

/**
 * 薪資趨勢折線圖（/api/job/trend）：Y 軸不從 0 起，才看得出每年幾 % 的變動；tooltip 附年增率。
 */
const SalaryTrendChart = ({ isDark, height = 420, filters = {} }) => {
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

  // 轉成一年一列：{ year, 系列名: 值, 系列名__yoy: 年增率(%) }
  const rows = useMemo(() => {
    if (!trend.data) return undefined;
    const years = [...new Set(trend.data.map((r) => r.year))].sort();
    return years.map((year, i) => {
      const row = { year };
      visibleSeries.forEach((s) => {
        const pick = (y) =>
          trend.data.find((r) => r.year === y && r.industry === s.industry && r.job_cate === s.job_cate)?.[metricKey];
        const value = pick(year);
        const prev = i > 0 ? pick(years[i - 1]) : null;
        row[s.name] = value ?? null;
        row[`${s.name}__yoy`] = value != null && prev ? (value / prev - 1) * 100 : null;
      });
      return row;
    });
  }, [trend.data, metricKey, visibleSeries]);

  // Y 軸取資料範圍外推一點，再對齊到整刻度
  const values = (rows ?? []).flatMap((r) => visibleSeries.map((s) => r[s.name])).filter((v) => v != null);
  const { step } = metric;
  const lo = values.length ? Math.floor((Math.min(...values) * 0.95) / step) * step : 0;
  const hi = values.length ? Math.ceil((Math.max(...values) * 1.05) / step) * step : step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);

  return (
    <ChartCard
      title={`薪資趨勢：${metric.label}`}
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
            <YAxis
              domain={[lo, hi]}
              ticks={ticks}
              tickFormatter={(v) => `${v / 10000} 萬`}
              tick={t.axisTick}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip
              {...t.tooltip}
              cursor={{ stroke: t.axis }}
              formatter={(v, name, item) => {
                const yoy = item.payload[`${name}__yoy`];
                const yoyText = yoy == null ? '' : `（年增 ${yoy >= 0 ? '+' : ''}${yoy.toFixed(1)}%）`;
                return [`${formatNumber(v)} 元${yoyText}`, name];
              }}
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

export default SalaryTrendChart;