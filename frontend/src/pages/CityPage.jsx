import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { SKILLS, chartTheme, formatNumber } from '../charts/ChartTheme';

const CityPage = ({ isDark }) => {
  const t = chartTheme(isDark);
  const city = useApi('/api/job/city');
  const skillCity = useApi('/api/job/skills/city');

  // /skills/city 只回傳有出現的技能，缺的補 0，再依合計排序
  const skillCityRows = skillCity.data
    ?.map((r) => {
      const row = { city: r.city };
      SKILLS.forEach((s) => { row[s] = r[s] ?? 0; });
      row.total = SKILLS.reduce((sum, s) => sum + row[s], 0);
      return row;
    })
    .sort((a, b) => b.total - a.total);

  return (
    <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))' }}>
      <ChartCard title="各縣市職缺數" subtitle="排除未標地點與海外職缺"
        loading={city.loading} error={city.error} height={480}
        chart={
          <ResponsiveContainer>
            <BarChart data={city.data} layout="vertical" margin={{ left: 8, right: 56 }}>
              <CartesianGrid horizontal={false} stroke={t.grid} />
              <XAxis type="number" tick={t.axisTick} />
              <YAxis type="category" dataKey="city" width={64} interval={0} tick={t.axisTick} />
              <Tooltip {...t.tooltip} />
              <Bar dataKey="amount" fill={t.series[0]} maxBarSize={24}>
                <LabelList dataKey="amount" position="right" fill={t.axisTick.fill} formatter={formatNumber} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        }
      />

      <ChartCard title="各縣市的技能需求" subtitle="同一職缺可能要求多項技能"
        loading={skillCity.loading} error={skillCity.error} height={480}
        chart={
          <ResponsiveContainer>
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
    </div>
  );
};

export default CityPage;