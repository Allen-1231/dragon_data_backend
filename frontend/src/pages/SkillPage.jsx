import SkillRankChart from '../charts/SkillRankChart';
import SkillScatterChart from '../charts/SkillScatterChart';

// 技能需求：排行（/api/job/skills）與平均月薪範圍（/api/job/skills/salary）
const SkillsPage = ({ isDark }) => (
  <div className="chart-grid">
    <SkillRankChart isDark={isDark} />
    <SkillScatterChart isDark={isDark} />
  </div>
);

export default SkillsPage;
