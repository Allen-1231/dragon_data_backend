import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, SKILLS, chartTheme } from './ChartTheme';

/**
 * 各縣市技能需求直向分組長條圖（/api/job/skills/city）。
 */
const CitySkillChart = ({ isDark, height = 480, filters = {} }) => {
  const t = chartTheme(isDark);
  const skillCity = useApi('/api/job/skills/city');

  const visibleSkills = useMemo(
    () => (filters.skill ? SKILLS.filter((s) => s === filters.skill) : SKILLS),
    [filters.skill],
  );

  // /skills/city 只回傳有出現的技能，缺的補 0，再依合計排序
  const skillCityRows = useMemo(
    () =>
      skillCity.data
        ?.filter((r) => !filters.city || r.city === filters.city)
        .map((r) => {
          const row = { city: r.city };
          visibleSkills.forEach((s) => { row[s] = r[s] ?? 0; });
          row.total = visibleSkills.reduce((sum, s) => sum + row[s], 0);
          return row;
        })
        .filter((r) => r.total > 0)
        .sort((a, b) => b.total - a.total),
    [skillCity.data, filters.city, visibleSkills],
  );

  return (
    <ChartCard
      title="各縣市的技能需求"
      subtitle="同一職缺可能要求多項技能"
      loading={skillCity.loading}
      error={skillCity.error}
      empty={!skillCity.loading && !skillCity.error && (!skillCityRows || skillCityRows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart
            data={skillCityRows}
            margin={{ top: 8, left: 8, right: 16, bottom: 8 }}
            barCategoryGap="18%"
            barGap={2}
          >
            <CartesianGrid vertical={false} stroke={t.grid} />
            <XAxis dataKey="city" interval={0} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
            <YAxis allowDecimals={false} tick={t.axisTick} axisLine={false} tickLine={false} width={44} />
            <Tooltip {...t.tooltip} />
            <Legend {...t.legend} verticalAlign="top" height={36} />
            {visibleSkills.map((s) => (
              <Bar key={s} dataKey={s} fill={t.skillColor(s)} radius={[3, 3, 0, 0]} maxBarSize={14} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default CitySkillChart;
