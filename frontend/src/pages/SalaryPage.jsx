import { Card, Col, Row, Statistic } from 'antd';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { chartTheme, formatNumber, formatPercent } from '../charts/ChartTheme';

// 薪資分布：月薪區間（/api/job/salary），加上薪資類型的統計（由 /api/job/info 計算）
const SalaryPage = ({ isDark }) => {
  const t = chartTheme(isDark);
  const salary = useApi('/api/job/salary');
  const jobs = useApi('/api/job/info');

  const total = jobs.data?.length ?? 0;
  const countBy = (type) => jobs.data?.filter((j) => j.salary_type === type).length ?? 0;
  const monthly = countBy('月薪');
  const negotiable = countBy('面議');

  const tiles = [
    { title: '職缺總數', value: total ? formatNumber(total) : '—' },
    { title: '標示月薪', value: total ? formatNumber(monthly) : '—', suffix: total ? `（${formatPercent(monthly / total)}）` : '' },
    { title: '薪資面議', value: total ? formatNumber(negotiable) : '—', suffix: total ? `（${formatPercent(negotiable / total)}）` : '' },
  ];

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <Row gutter={[24, 24]}>
        {tiles.map((tile) => (
          <Col key={tile.title} xs={24} md={8}>
            <Card>
              <Statistic title={tile.title} value={tile.value} suffix={<span style={{ fontSize: 14 }}>{tile.suffix}</span>} />
            </Card>
          </Col>
        ))}
      </Row>

      <ChartCard
        title="月薪分布"
        subtitle="以（月薪下限＋上限）÷ 2 分組，每 1 萬一個區間；面議、年薪、時薪不列入"
        isDark={isDark}
        loading={salary.loading}
        error={salary.error}
        rows={salary.data}
        rowKey="range_start"
        columns={[
          { title: '區間', dataIndex: 'label' },
          { title: '職缺數', dataIndex: 'amount', align: 'right', render: formatNumber },
        ]}
        chart={
          <ResponsiveContainer>
            <BarChart data={salary.data} margin={{ top: 24, left: 8, right: 8, bottom: 16 }} barCategoryGap={4}>
              <CartesianGrid vertical={false} stroke={t.grid} />
              {/* 刻度用短標籤（3–4、10+），完整區間名稱放在 tooltip 和表格 */}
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
    </div>
  );
};

export default SalaryPage;