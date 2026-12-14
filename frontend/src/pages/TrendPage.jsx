import { useState } from 'react';
import { Segmented } from 'antd';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { chartTheme, formatNumber } from '../charts/ChartTheme';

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

// 產業趨勢：勞動部 2022～2025 統計（/api/job/trend）
const TrendPage = ({ isDark }) => {
  const t = chartTheme(isDark);
  const [metricKey, setMetricKey] = useState('salary_month');
  const metric = METRICS.find((m) => m.value === metricKey);
  const trend = useApi('/api/job/trend');

  // 轉成一年一列：{ year, 程式設計業・資訊專業人員: 值, ... }
  const years = [...new Set(trend.data?.map((r) => r.year) ?? [])].sort();
  const rows = trend.data
    ? years.map((year) => {
        const row = { year };
        SERIES.forEach((s) => {
          const hit = trend.data.find((r) => r.year === year && r.industry === s.industry && r.job_cate === s.job_cate);
          row[s.name] = hit ? hit[metricKey] : null;
        });
        return row;
      })
    : undefined;

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* 篩選列放在圖表上方 */}
      <div>
        <Segmented value={metricKey} onChange={setMetricKey} options={METRICS.map(({ value, label }) => ({ value, label }))} />
      </div>

      <ChartCard
        title={`產業趨勢：${metric.label}`}
        subtitle="資料來源：勞動部 2022～2025 年度統計"
        isDark={isDark}
        loading={trend.loading}
        error={trend.error}
        rows={rows}
        rowKey="year"
        height={420}
        columns={[
          { title: '年份', dataIndex: 'year' },
          ...SERIES.map((s) => ({ title: s.name, dataIndex: s.name, align: 'right', render: formatNumber })),
        ]}
        chart={
          <ResponsiveContainer>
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
              {SERIES.map((s, i) => (
                <Line
                  key={s.name}
                  dataKey={s.name}
                  stroke={t.series[i]}
                  strokeWidth={2}
                  dot={{ r: 4, fill: t.series[i], stroke: t.surface, strokeWidth: 2 }}
                  activeDot={{ r: 6, stroke: t.surface, strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        }
      />
    </div>
  );
};

export default TrendPage;