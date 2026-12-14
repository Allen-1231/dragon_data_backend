import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

const SkillDemand = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/job/skills")
        if (!res.ok) throw new Error(`HTTP error! Status code: ${res.status}`);
        const json = await res.json()
        setData(json.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    };
    load();
  }, []);

  if (loading) return <p>載入中...</p>
  if (error) return <p>載入失敗：{error}</p>

  return (
    <ResponsiveContainer width={800} height={500}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="skill_demand" />
        <YAxis />
        <Tooltip 
          defaultIndex={3}
          contentStyle={{ backgroundColor: 'Canvas', border: '2px solid CanvasText', borderRadius: 8, padding: 10 }}
          labelStyle={{ margin: 0, fontWeight: 700, color: 'CanvasText' }}
          itemStyle={{ display: 'block', paddingTop: 2, paddingBottom: 2 }}
        />
        {/* <Legend
          wrapperStyle={{
            backgroundColor: 'Canvas',
            border: '1px solid CanvasText',
            borderRadius: 4,
            paddingTop: 4,
            paddingBottom: 4,
          }}
          labelStyle={{ color: 'CanvasText', textTransform: 'uppercase', letterSpacing: '0.05' }}
          iconType="circle"
        /> */}
        <Bar dataKey="amount" fill="#8884d8" barSize={105} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default SkillDemand;