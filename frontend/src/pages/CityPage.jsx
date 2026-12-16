import CityJobChart from '../charts/CityJobChart';
import RegionSkillShareChart from '../charts/RegionSkillShareChart';

// 地區分布：各縣市職缺數（/api/job/city）與各區域技能占比（/api/job/skills/city）
const CityPage = ({ isDark }) => (
  <div className="chart-grid">
    <CityJobChart isDark={isDark} />
    <RegionSkillShareChart isDark={isDark} />
  </div>
);

export default CityPage;