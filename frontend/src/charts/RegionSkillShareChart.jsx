import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { CHART_RESIZE_DEBOUNCE, SKILLS, chartTheme, formatNumber } from './ChartTheme';

// 縣市 → 區域。縣市名稱以資料庫為準（臺），比對前會把「台」統一成「臺」。
// 想調整分區，只要改這張表。
const REGIONS = [
  { name: '北北基桃', cities: ['臺北市', '新北市', '基隆市', '桃園市'] },
  { name: '竹苗', cities: ['新竹市', '新竹縣', '苗栗縣'] },
  { name: '中彰投', cities: ['臺中市', '彰化縣', '南投縣'] },
  { name: '雲嘉南', cities: ['雲林縣', '嘉義市', '嘉義縣', '臺南市'] },
  { name: '高屏', cities: ['高雄市', '屏東縣'] },
  { name: '宜花東', cities: ['宜蘭縣', '花蓮縣', '臺東縣'] },
];
const OTHER = '其他區域';
// 技能標籤數少於這個數字的區域，合併成「其他區域」。
// 100% 堆疊長條不管樣本多寡都一樣高，2 筆標籤的區域會看起來跟 200 筆的一樣重要。設成 0 就不合併。
const MIN_N = 20;
const CITY_TO_REGION = new Map(REGIONS.flatMap((r) => r.cities.map((c) => [c, r.name])));
const REGION_ORDER = [...REGIONS.map((r) => r.name), OTHER];

const normalizeCity = (city) => String(city ?? '').replace('台', '臺');

/**
 * 區域技能占比：把 /api/job/skills/city 依區域加總，用 100% 堆疊長條看各區域的技能結構。
 * 這裡的「筆」是技能標籤數（一筆職缺可有多個技能），不是職缺數。
 * 選了技能篩選時，改成顯示該技能在各區域的標籤數（只剩一種技能，占比沒有意義）。
 */
const RegionSkillShareChart = ({ isDark, height = 420, filters = {} }) => {
  const t = chartTheme(isDark);
  const res = useApi('/api/job/skills/city');
  const showShare = !filters.skill;

  const visibleSkills = useMemo(
    () => (filters.skill ? SKILLS.filter((s) => s === filters.skill) : SKILLS),
    [filters.skill],
  );

  const rows = useMemo(() => {
    if (!res.data) return undefined;

    const cityRows = res.data.filter((r) => !filters.city || normalizeCity(r.city) === normalizeCity(filters.city));
    const regionOf = (r) => CITY_TO_REGION.get(normalizeCity(r.city)) ?? OTHER;

    // 先算每個區域「所有技能」的標籤總數，太少的區域併進「其他區域」；選了縣市時不合併
    const regionTotal = new Map();
    cityRows.forEach((r) => {
      const n = SKILLS.reduce((sum, s) => sum + Number(r[s] ?? 0), 0);
      regionTotal.set(regionOf(r), (regionTotal.get(regionOf(r)) ?? 0) + n);
    });
    const minN = filters.city ? 0 : MIN_N;

    const byRegion = new Map();
    cityRows.forEach((r) => {
      const own = regionOf(r);
      const region = (regionTotal.get(own) ?? 0) < minN ? OTHER : own;
      if (!byRegion.has(region)) {
        byRegion.set(region, Object.fromEntries(visibleSkills.map((s) => [s, 0])));
      }
      const bucket = byRegion.get(region);
      visibleSkills.forEach((s) => {
        bucket[s] += Number(r[s] ?? 0);
      });
    });

    return REGION_ORDER.filter((name) => byRegion.has(name))
      .map((name) => {
        const counts = byRegion.get(name);
        const total = visibleSkills.reduce((sum, s) => sum + counts[s], 0);
        const row = { region: name, total, label: `${name}（${formatNumber(total)}）` };
        visibleSkills.forEach((s) => {
          row[`${s}__n`] = counts[s];
          row[s] = showShare ? (total ? (counts[s] / total) * 100 : 0) : counts[s];
        });
        return row;
      })
      .filter((row) => row.total > 0);
  }, [res.data, filters.city, visibleSkills, showShare]);

  const mergeNote = MIN_N > 0 && !filters.city ? `；標籤數少於 ${MIN_N} 的區域合併為「${OTHER}」` : '';

  return (
    <ChartCard
      title={showShare ? '區域技能占比' : `各區域「${filters.skill}」標籤數`}
      loading={res.loading}
      error={res.error}
      empty={!res.loading && !res.error && (!rows || rows.length === 0)}
      height={height}
      chart={
        <ResponsiveContainer debounce={CHART_RESIZE_DEBOUNCE}>
          <BarChart data={rows} margin={{ top: 8, left: 8, right: 16, bottom: 8 }} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke={t.grid} />
            <XAxis dataKey="label" interval={0} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
            <YAxis
              domain={showShare ? [0, 100] : [0, 'auto']}
              tickFormatter={showShare ? (v) => `${v}%` : undefined}
              allowDecimals={false}
              tick={t.axisTick}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip
              {...t.tooltip}
              formatter={(v, name, item) => {
                const n = item.payload[`${name}__n`];
                return showShare
                  ? [`${Number(v).toFixed(1)}%（${formatNumber(n)} 筆標籤）`, name]
                  : [`${formatNumber(v)} 筆標籤`, name];
              }}
            />
            <Legend {...t.legend} verticalAlign="top" height={36} />
            {visibleSkills.map((s) => (
              <Bar key={s} dataKey={s} stackId="skill" fill={t.skillColor(s)} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      }
    />
  );
};

export default RegionSkillShareChart;