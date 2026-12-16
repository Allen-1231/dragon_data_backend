import { useMemo } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

// 基期年。2022→2023 四條線同步暴增 37～54%，疑為統計口徑變動，所以不拿 2022 當基期。
const BASE_YEAR = 2023;
const INDEX_STEP = 5;

// 4 條線 = 2 個行業 × 2 個職類，順序固定，顏色跟著線走
const SERIES = [
  { industry: '電腦程式設計、諮詢及相關服務業', job_cate: '資訊專業人員', name: '程式設計業・資訊專業人員' },
  { industry: '電腦程式設計、諮詢及相關服務業', job_cate: '資訊管理維護技術員', name: '程式設計業・資訊管理維護技術員' },
  { industry: '資訊服務業', job_cate: '資訊專業人員', name: '資訊服務業・資訊專業人員' },
  { industry: '資訊服務業', job_cate: '資訊管理維護技術員', name: '資訊服務業・資訊管理維護技術員' },
];

/**
 * 從業人數指數（基期年 = 100，/api/job/trend）。
 * 4 條線的人數差到十幾倍（約 4.9 萬 vs 3 千多），直接畫實際人數會讓小的那條變成一條平線，
 * 改成指數才能比較「成長快慢」；實際人數放在 tooltip。
 */
const HeadcountIndexChart = ({ isDark, height = 420, filters = {} }) => {
  const t = chartTheme(isDark);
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

  // 一年一列：{ year, 系列名: 指數, 系列名__raw: 實際人數 }
  const rows = useMemo(() => {
    if (!trend.data) return undefined;
    const years = [...new Set(trend.data.map((r) => r.year))].filter((y) => y >= BASE_YEAR).sort();
    return years.map((year) => {
      const row = { year };
      visibleSeries.forEach((s) => {
        const pick = (y) =>
          trend.data.find((r) => r.year === y && r.industry === s.industry && r.job_cate === s.job_cate)?.people;
        const value = pick(year);
        const base = pick(BASE_YEAR);
        row[s.name] = value != null && base ? (value / base) * 100 : null;
        row[`${s.name}__raw`] = value ?? null;
      });
      return row;
    });
  }, [trend.data, visibleSeries]);

  // Y 軸以 100 為中心，往外推到 5 的倍數
  const values = (rows ?? []).flatMap((r) => visibleSeries.map((s) => r[s.name])).filter((v) => v != null);
  const lo = Math.floor((Math.min(100, ...values) - 2) / INDEX_STEP) * INDEX_STEP;
  const hi = Math.ceil((Math.max(100, ...values) + 2) / INDEX_STEP) * INDEX_STEP;
  const ticks = Array.from({ length: Math.round((hi - lo) / INDEX_STEP) + 1 }, (_, i) => lo + i * INDEX_STEP);

  return (
    <ChartCard
      title={`從業人數指數（${BASE_YEAR} 年 = 100）`}
      loading={trend.loading}
      error={trend.error}
      empty={!trend.loading && !trend.error && (!rows || rows.length === 0 || visibleSeries.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <LineChart data={rows} margin={{ top: 16, left: 8, right: 24 }}>
            <CartesianGrid vertical={false} stroke={t.grid} />
            <XAxis dataKey="year" tick={t.axisTick} axisLine={t.axisLine} tickLine={false} padding={{ left: 24, right: 24 }} />
            <YAxis domain={[lo, hi]} ticks={ticks} tick={t.axisTick} axisLine={false} tickLine={false} width={48} />
            <ReferenceLine y={100} stroke={t.axis} strokeDasharray="4 4" />
            <Tooltip
              {...t.tooltip}
              cursor={{ stroke: t.axis }}
              formatter={(v, name, item) => [
                `${Number(v).toFixed(1)}（${formatNumber(item.payload[`${name}__raw`])} 人）`,
                name,
              ]}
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

export default HeadcountIndexChart;