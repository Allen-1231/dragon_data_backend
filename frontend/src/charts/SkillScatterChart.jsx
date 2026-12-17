import { useMemo } from 'react';
import { CartesianGrid, LabelList, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, chartTheme, formatNumber } from './ChartTheme';

/**
 * 技能「需求量 × 平均月薪」散佈圖。
 * X 軸 = 職缺數（/api/job/skills 的 amount）
 * Y 軸 = 平均月薪（/api/job/skills/salary 的 (avg_min + avg_max) / 2）
 * 兩支 API 都用 skill_demand 當共同欄位，在前端合併。
 */
const SkillScatterChart = ({ isDark, height = '70vh', filters = {} }) => {
  const t = chartTheme(isDark);
  const skills = useApi('/api/job/skills');
  const salary = useApi('/api/job/skills/salary');

  const rows = useMemo(() => {
    if (!skills.data || !salary.data) return undefined;
    if (filters.stype && filters.stype !== '月薪') return [];

    // 技能名稱 -> 職缺數
    const amountOf = Object.fromEntries(skills.data.map((r) => [r.skill_demand, r.amount]));

    return salary.data
      .filter((r) => amountOf[r.skill_demand] !== undefined) // 兩邊都有資料才畫
      .filter((r) => !filters.skill || r.skill_demand === filters.skill)
      .map((r) => ({
        skill_demand: r.skill_demand,
        amount: amountOf[r.skill_demand],
        avg_salary: (Number(r.avg_min) + Number(r.avg_max)) / 2,
      }));
  }, [skills.data, salary.data, filters.skill, filters.stype]);

  // Y 軸刻度：從資料範圍外推到整萬，每 1 萬一個刻度
  const STEP = 10000;
  const ys = rows?.map((r) => r.avg_salary) ?? [];
  const lo = ys.length ? Math.floor((Math.min(...ys) - 5000) / STEP) * STEP : 0;
  const hi = ys.length ? Math.ceil((Math.max(...ys) + 5000) / STEP) * STEP : STEP;
  const yTicks = Array.from({ length: (hi - lo) / STEP + 1 }, (_, i) => lo + i * STEP);

  const loading = skills.loading || salary.loading;
  const error = skills.error || salary.error;

  return (
    <ChartCard
      title="技能需求量 × 平均月薪"
      subtitle="越右邊越多人要、越上面薪水越高；薪資只計入標示月薪的職缺，樣本少時僅供參考"
      loading={loading}
      error={error}
      empty={!loading && !error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <ScatterChart margin={{ top: 16, left: 8, right: 40, bottom: 16 }}>
            <CartesianGrid stroke={t.grid} />
            <XAxis
              type="number"
              dataKey="amount"
              name="職缺數"
              domain={[0, (max) => Math.ceil((max * 1.15) / 10) * 10]}
              allowDecimals={false}
              tick={t.axisTick}
              axisLine={t.axisLine}
              tickLine={false}
              label={{ value: '職缺數', position: 'insideBottom', offset: -8, fill: t.textSecondary, fontSize: 13 }}
            />
            <YAxis
              type="number"
              dataKey="avg_salary"
              name="平均月薪"
              domain={[lo, hi]}
              ticks={yTicks}
              tickFormatter={(v) => `${v / STEP} 萬`}
              tick={t.axisTick}
              axisLine={t.axisLine}
              tickLine={false}
              width={64}
            />
            {/* 固定點的大小；若之後後端提供樣本數 n，可改成用 dataKey="n" 讓點大小代表樣本數 */}
            <ZAxis range={[220, 220]} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: t.axis }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload;
                return (
                  <div style={t.tooltip.contentStyle}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.skill_demand}</div>
                    <div>職缺數：{formatNumber(p.amount)} 筆</div>
                    <div>平均月薪：{formatNumber(p.avg_salary)} 元</div>
                  </div>
                );
              }}
            />
            {/* 每個技能一個 <Scatter>，顏色固定跟著技能走，點旁邊直接標技能名稱 */}
            {rows?.map((r) => (
              <Scatter key={r.skill_demand} data={[r]} fill={t.skillColor(r.skill_demand)}>
                <LabelList dataKey="skill_demand" position="top" fill={t.text} fontSize={13} offset={10} />
              </Scatter>
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default SkillScatterChart;