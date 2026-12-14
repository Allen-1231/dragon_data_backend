import SalarySummaryTiles from '../components/SalarySummaryTiles';
import SalaryDistChart from '../charts/SalaryDistChart';

// 薪資分布：月薪區間（/api/job/salary），加上薪資類型的統計（由 /api/job/info 計算）
const SalaryPage = ({ isDark }) => (
  <div style={{ display: 'grid', gap: 24 }}>
    <SalarySummaryTiles />
    <SalaryDistChart isDark={isDark} />
  </div>
);

export default SalaryPage;
