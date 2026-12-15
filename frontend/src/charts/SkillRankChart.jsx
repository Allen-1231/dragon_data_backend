import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber, formatPercent } from './ChartTheme';

/**
 * 技能需求排行長條圖（/api/job/skills）。
 */
const SkillRankChart = ({ isDark, height = 360, filters = {} }) => {
  const t = chartTheme(isDark);
  const skills = useApi('/api/job/skills');

  const rows = useMemo(
    () =>
      filters.skill
        ? skills.data?.filter((r) => r.skill_demand === filters.skill)
        : skills.data,
    [skills.data, filters.skill],
  );

  return (
    <ChartCard
      title="技能需求排行"
      subtitle="每個技能被多少職缺要求（Yourator＋iPAS）"
      loading={skills.loading}
      error={skills.error}
      empty={!skills.loading && !skills.error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 96 }} barCategoryGap={10}>
            <CartesianGrid horizontal={false} stroke={t.grid} />
            <XAxis
              type="number"
              domain={[
                0,
                (max) => {
                  if (!Number.isFinite(max) || max <= 0) return 10;
                  const step = max > 100 ? 50 : max > 20 ? 10 : 5;
                  return Math.ceil(max / step) * step;
                },
              ]}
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
  );
};

export default SkillRankChart;
