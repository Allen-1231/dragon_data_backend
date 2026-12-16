import CityJobChart from '../charts/CityJobChart';
import CitySalaryChart from '../charts/CitySalaryChart';
import CitySkillChart from '../charts/CitySkillChart';

const CityPage = ({ isDark }) => (
  <div className="chart-grid">
    <CityJobChart isDark={isDark} />
    <CitySalaryChart isDark={isDark} />
    <CitySkillChart isDark={isDark} />
  </div>
);

export default CityPage;
