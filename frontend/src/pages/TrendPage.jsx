import IndustryTrendChart from '../charts/IndustryTrendChart';

// 產業趨勢：勞動部 2022～2025 統計（/api/job/trend）
const TrendPage = ({ isDark }) => (
  <div style={{ display: 'grid', gap: 24 }}>
    <IndustryTrendChart isDark={isDark} height={420} />
  </div>
);

export default TrendPage;
