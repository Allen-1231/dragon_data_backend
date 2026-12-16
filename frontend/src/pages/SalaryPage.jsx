import SalarySummaryTiles from '../components/SalarySummaryTiles';
import SalaryTypePieChart from '../charts/SalaryTypePieChart';
import SalaryDistChart from '../charts/SalaryDistChart';

// 薪資分布：月薪區間（/api/job/salary），加上薪資類型的統計與圓餅圖、長條圖
const SalaryPage = ({ isDark }) => (
  <div style={{ display: 'grid', gap: 24 }}>
    <SalarySummaryTiles />
    <div className="chart-grid">
      <SalaryTypePieChart isDark={isDark} />
      <SalaryDistChart isDark={isDark} />
    </div>
  </div>
);

export default SalaryPage;
