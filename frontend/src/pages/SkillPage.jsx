import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { chartTheme, formatNumber, formatPercent } from '../charts/ChartTheme';

// 技能需求：排行（/api/job/skills）與平均月薪範圍（/api/job/skills/salary）
const SkillsPage = ({ isDark }) => {
  const t = chartTheme(isDark);
  const skills = useApi('/api/job/skills');
  const salary = useApi('/api/job/skills/salary');

  const salaryRows = salary.data?.map((r) => ({
    skill_demand: r.skill_demand,
    avg_min: Number(r.avg_min),
    avg_max: Number(r.avg_max),
    range: [Number(r.avg_min), Number(r.avg_max)],
  }));

  // X 軸從資料範圍外推到整萬，每 1 萬一個刻度
  const STEP = 10000;
  const lo = salaryRows?.length ? Math.floor(Math.min(...salaryRows.map((r) => r.avg_min)) / STEP) * STEP : 0;
  const hi = salaryRows?.length ? Math.ceil(Math.max(...salaryRows.map((r) => r.avg_max)) / STEP) * STEP : STEP;
  const salaryTicks = Array.from({ length: (hi - lo) / STEP + 1 }, (_, i) => lo + i * STEP);

  return (
    <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))' }}>
      <ChartCard
        title="技能需求排行"
        subtitle="每個技能被多少職缺要求（Yourator＋iPAS）"
        isDark={isDark}
        loading={skills.loading}
        error={skills.error}
        rows={skills.data}
        rowKey="skill_demand"
        columns={[
          { title: '技能', dataIndex: 'skill_demand' },
          { title: '職缺數', dataIndex: 'amount', align: 'right', render: formatNumber },
          { title: '佔比', dataIndex: 'perc', align: 'right', render: formatPercent },
        ]}
        chart={
          <ResponsiveContainer>
            <BarChart data={skills.data} layout="vertical" margin={{ left: 8, right: 96 }} barCategoryGap={10}>
              <CartesianGrid horizontal={false} stroke={t.grid} />
              <XAxis
                type="number"
                domain={[0, (max) => Math.ceil(max / 50) * 50]}
                tickCount={4}
                allowDecimals={false}
                tick={t.axisTick}
                axisLine={t.axisLine}
                tickLine={false}
              />
              <YAxis type="category" dataKey="skill_demand" width={64} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
              <Tooltip
                {...t.tooltip}
                formatter={(v, _n, item) => [`${formatNumber(v)} 筆（${formatPercent(item.payload.perc)}）`, '職缺數']}
              />
              <Bar dataKey="amount" fill={t.series[0]} radius={[0, 4, 4, 0]} maxBarSize={28}>
                <LabelList
                  dataKey="amount"
                  position="right"
                  fill={t.textSecondary}
                  fontSize={13}
                  formatter={(v) => formatNumber(v)}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        }
      />

      <ChartCard
        title="各技能平均月薪範圍"
        subtitle="只計入標示月薪的職缺；長條左端是平均下限、右端是平均上限"
        isDark={isDark}
        loading={salary.loading}
        error={salary.error}
        rows={salaryRows}
        rowKey="skill_demand"
        columns={[
          { title: '技能', dataIndex: 'skill_demand' },
          { title: '平均下限', dataIndex: 'avg_min', align: 'right', render: formatNumber },
          { title: '平均上限', dataIndex: 'avg_max', align: 'right', render: formatNumber },
        ]}
        chart={
          <ResponsiveContainer>
            <BarChart data={salaryRows} layout="vertical" margin={{ left: 8, right: 32 }} barCategoryGap={10}>
              <CartesianGrid horizontal={false} stroke={t.grid} />
              <XAxis
                type="number"
                domain={[lo, hi]}
                ticks={salaryTicks}
                tickFormatter={(v) => `${v / 10000} 萬`}
                tick={t.axisTick}
                axisLine={t.axisLine}
                tickLine={false}
              />
              <YAxis type="category" dataKey="skill_demand" width={64} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
              <Tooltip
                {...t.tooltip}
                formatter={(v) => [`${formatNumber(v[0])} ～ ${formatNumber(v[1])}`, '平均月薪']}
              />
              <Bar dataKey="range" fill={t.series[0]} radius={4} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        }
      />
    </div>
  );
};

export default SkillsPage;