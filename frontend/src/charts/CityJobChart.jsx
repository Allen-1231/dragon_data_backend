import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

/**
 * 各縣市職缺數長條圖（/api/job/city）。
 */
const CityJobChart = ({ isDark, height = 480 }) => {
  const t = chartTheme(isDark);
  const city = useApi('/api/job/city');

  return (
    <ChartCard
      title="各縣市職缺數"
      subtitle="排除未標地點與海外職缺"
      loading={city.loading}
      error={city.error}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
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
  );
};

export default CityJobChart;
