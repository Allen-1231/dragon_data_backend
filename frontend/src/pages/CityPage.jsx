import CityJobChart from '../charts/CityJobChart';
import CitySkillChart from '../charts/CitySkillChart';

const CityPage = ({ isDark }) => (
  <div className="chart-grid">
    <CityJobChart isDark={isDark} />
    <CitySkillChart isDark={isDark} />
  </div>
);

export default CityPage;
