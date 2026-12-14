import SalarySummaryTiles from '../components/SalarySummaryTiles';
import SkillRankChart from '../charts/SkillRankChart';
import SkillSalaryChart from '../charts/SkillSalaryChart';
import CityJobChart from '../charts/CityJobChart';
import CitySkillChart from '../charts/CitySkillChart';
import SalaryDistChart from '../charts/SalaryDistChart';
import IndustryTrendChart from '../charts/IndustryTrendChart';

// 圖表總覽：集中呈現所有儀表板圖表；之後新增其他圖表元件時，可直接在此加入
const OverviewPage = ({ isDark }) => (
  <div style={{ display: 'grid', gap: 24 }}>
    <SalarySummaryTiles />
    <div className="chart-grid">
      <SkillRankChart isDark={isDark} height={360} />
      <SkillSalaryChart isDark={isDark} height={360} />
      <CityJobChart isDark={isDark} height={420} />
      <CitySkillChart isDark={isDark} height={420} />
      <SalaryDistChart isDark={isDark} height={380} />
      <IndustryTrendChart isDark={isDark} height={380} />
      {/* 之後新增其他圖表元件，可直接加在這裡，例如：<NewChart isDark={isDark} /> */}
    </div>
  </div>
);

export default OverviewPage;
