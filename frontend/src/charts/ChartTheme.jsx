// 圖表配色。分類色票的順序就是色盲安全機制，不要調換順序或自行新增顏色。
// 亮色／暗色是同一組色相、針對各自底色挑選的不同深淺，不是自動反轉。

// 技能固定對應一個顏色（顏色跟著技能走，不跟排名走）
export const SKILLS = ['Python', 'Linux', 'Cloud', 'SQL', 'API', 'AI'];

const SERIES = {
  light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'],
  dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'],
};

const INK = {
  light: {
    surface: '#ffffff',
    text: '#191919',
    textSecondary: '#666666',
    grid: '#e7e7e7',
    axis: '#c2c2c2',
    cursor: 'rgba(11, 11, 11, 0.05)',
  },
  dark: {
    surface: '#0f1b2e', // 與 App.jsx 的 CARD 相同
    text: '#efefef',
    textSecondary: '#9c9c9c',
    grid: '#1a2b45',
    axis: '#2c4a70',
    cursor: 'rgba(255, 255, 255, 0.06)',
  },
};

export function chartTheme(isDark) {
  const mode = isDark ? 'dark' : 'light';
  const ink = INK[mode];
  const series = SERIES[mode];

  return {
    ...ink,
    series,
    skillColor: (skill) => series[SKILLS.indexOf(skill)] ?? ink.textSecondary,
    // Recharts 共用設定
    axisTick: { fill: ink.textSecondary, fontSize: 13 },
    axisLine: { stroke: ink.axis },
    tooltip: {
      contentStyle: {
        background: ink.surface,
        border: `1px solid ${ink.axis}`,
        borderRadius: 8,
        color: ink.text,
        fontSize: 14,
      },
      labelStyle: { color: ink.text, fontWeight: 600, marginBottom: 4 },
      itemStyle: { color: ink.text, padding: 0 },
      cursor: { fill: ink.cursor },
    },
    // 圖例文字用中性墨色，系列身分由旁邊的色塊表示（Recharts 預設會把文字染成系列色）
    legend: {
      wrapperStyle: { fontSize: 14 },
      formatter: (value) => <span style={{ color: ink.textSecondary }}>{value}</span>,
    },
  };
}

export const formatNumber = (n) => Number(n).toLocaleString('zh-TW', { maximumFractionDigits: 0 });
export const formatPercent = (r) => `${(r * 100).toFixed(1)}%`;
// 略大於 AntD Sider 收合動畫時間（200ms），避免動畫過程逐幀重繪 SVG
export const CHART_RESIZE_DEBOUNCE = 220;