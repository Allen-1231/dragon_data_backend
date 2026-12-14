import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, SKILLS, chartTheme } from './ChartTheme';

/**
 * 各縣市技能需求堆疊長條圖（/api/job/skills/city）。
 */
const CitySkillChart = ({ isDark, height = 480 }) => {
  const t = chartTheme(isDark);
  const skillCity = useApi('/api/job/skills/city');

  // /skills/city 只回傳有出現的技能，缺的補 0，再依合計排序
  const skillCityRows = useMemo(
    () =>
      skillCity.data
        ?.map((r) => {
          const row = { city: r.city };
          SKILLS.forEach((s) => { row[s] = r[s] ?? 0; });
          row.total = SKILLS.reduce((sum, s) => sum + row[s], 0);
          return row;
        })
        .sort((a, b) => b.total - a.total),
    [skillCity.data],
  );

  return (
    <ChartCard
      title="各縣市的技能需求"
      subtitle="同一職缺可能要求多項技能"
      loading={skillCity.loading}
      error={skillCity.error}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={skillCityRows} layout="vertical" margin={{ left: 8, right: 32 }}>
            <CartesianGrid horizontal={false} stroke={t.grid} />
            <XAxis type="number" allowDecimals={false} tick={t.axisTick} />
            <YAxis type="category" dataKey="city" width={64} interval={0} tick={t.axisTick} />
            <Tooltip {...t.tooltip} />
            <Legend verticalAlign="top" height={36} />
            {SKILLS.map((s) => (
              <Bar key={s} dataKey={s} stackId="skills" fill={t.skillColor(s)} maxBarSize={24} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default CitySkillChart;
