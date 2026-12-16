import { useMemo } from 'react';
import { Card, Col, Row, Statistic } from 'antd';

import { matchesJobFilters, medianMonthlySalary, useApi } from '../api';
import { formatNumber, formatPercent } from '../charts/ChartTheme';

/**
 * 總覽頁的 4 張 KPI 卡片：職缺總數、月薪中位數、熱門技能、職缺最集中的縣市。
 * 職缺總數、月薪中位數、最集中縣市來自 /api/job/info（會跟著縣市／薪資類型／來源篩選變動）；
 * 熱門技能來自 /api/job/skills（後端沒有篩選參數，所以是全體資料）。
 */
const OverviewSummaryTiles = ({ filters = {} }) => {
  const jobs = useApi('/api/job/info');
  const skills = useApi('/api/job/skills');

  const filteredJobs = useMemo(
    () => jobs.data?.filter((j) => matchesJobFilters(j, filters)),
    [jobs.data, filters],
  );

  const median = useMemo(() => (filteredJobs ? medianMonthlySalary(filteredJobs) : null), [filteredJobs]);

  // 職缺最集中的縣市；和各縣市職缺數圖一致，不計海外與未標地點，占比以「有標縣市的職缺」為分母
  const topCity = useMemo(() => {
    if (!filteredJobs) return null;
    const counts = new Map();
    let located = 0;
    filteredJobs.forEach((job) => {
      if (!job.city || job.city === '海外') return;
      counts.set(job.city, (counts.get(job.city) ?? 0) + 1);
      located += 1;
    });
    if (located === 0) return null;
    const [city, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    return { city, count, share: count / located };
  }, [filteredJobs]);

  // 熱門技能：職缺數最多的技能，perc 是占全部技能標籤的比例
  const topSkill = useMemo(
    () => (skills.data?.length ? skills.data.reduce((a, b) => (b.amount > a.amount ? b : a)) : null),
    [skills.data],
  );

  const tiles = [
    {
      title: '職缺總數',
      loading: !filteredJobs,
      value: filteredJobs ? formatNumber(filteredJobs.length) : '—',
    },
    {
      title: '月薪中位數',
      loading: !filteredJobs,
      value: median ? (median.value / 10000).toFixed(1) : '—',
      suffix: median ? `萬` : '',
    },
    {
      title: '熱門技能',
      loading: !skills.data,
      value: topSkill ? topSkill.skill_demand : '—',
      suffix: topSkill ? `（${formatPercent(topSkill.perc)}）` : '',
    },
    {
      title: '職缺最集中的縣市',
      loading: !filteredJobs,
      value: topCity ? topCity.city : '—',
      suffix: topCity ? `（${formatNumber(topCity.count)} 筆，${formatPercent(topCity.share)}）` : '',
    },
  ];

  return (
    <Row gutter={[24, 24]}>
      {tiles.map((tile) => (
        <Col key={tile.title} xs={24} sm={12} xl={6}>
          <Card loading={tile.loading}>
            <Statistic title={tile.title} value={tile.value} suffix={<span style={{ fontSize: 14 }}>{tile.suffix}</span>} />
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default OverviewSummaryTiles;