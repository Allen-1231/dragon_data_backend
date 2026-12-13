const SkillDemand = () => {
  // 從 API 抓資料下來
  const get_skill_data = async () => {
    const res = await fetch("http://127.0.0.1:8000/api/job/skills");
    const data = await res.json();
    return data;
  };

  const skill_data = get_skill_data()

  return (
    <ResponsiveContainer>
      <BarChart data={skill_data}>

      </BarChart>
    </ResponsiveContainer>
  );
};

export default SkillDemand;