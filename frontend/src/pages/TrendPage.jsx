import SalaryTrendChart from '../charts/SalaryTrendChart';
import HeadcountIndexChart from '../charts/HeadcountIndexChart';

// 產業趨勢：勞動部 2022～2025 統計（/api/job/trend），左看薪資、右看人數
const TrendPage = ({ isDark }) => (
  <div className="chart-grid">
    <SalaryTrendChart isDark={isDark} height='70vh' />
    <HeadcountIndexChart isDark={isDark} height='70vh' />
  </div>
);

export default TrendPage;