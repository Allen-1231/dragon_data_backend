import { useMemo } from 'react';
import { Card, Col, Row, Statistic } from 'antd';

import { matchesJobFilters, medianMonthlySalary, useApi } from '../api';
import { formatNumber, formatPercent } from '../charts/ChartTheme';

/**
 * 職缺總數與薪資類型統計摘要卡片（/api/job/info）。
 */
const SalarySummaryTiles = ({ filters = {} }) => {
  const jobs = useApi('/api/job/info');

  const filteredJobs = useMemo(
    () => jobs.data?.filter((j) => matchesJobFilters(j, filters)),
    [jobs.data, filters],
  );

  const hasData = Array.isArray(filteredJobs);
  const total = filteredJobs?.length ?? 0;
  const countBy = (type) => filteredJobs?.filter((j) => j.salary_type === type).length ?? 0;
  const median = hasData ? medianMonthlySalary(filteredJobs) : null;
  const negotiable = countBy('面議');

  const tiles = [
    { title: '職缺總數', value: hasData ? formatNumber(total) : '—' },
    {
      title: '月薪中位數',
      value: median ? (median.value / 10000).toFixed(1) : '—',
      suffix: median ? `萬` : '',
    },
    { title: '薪資面議', value: hasData ? formatNumber(negotiable) : '—', suffix: total ? `（${formatPercent(negotiable / total)}）` : '' },
  ];

  return (
    <Row gutter={[24, 24]}>
      {tiles.map((tile) => (
        <Col key={tile.title} xs={24} md={8}>
          <Card loading={jobs.loading && !hasData}>
            <Statistic title={tile.title} value={tile.value} suffix={<span style={{ fontSize: 14 }}>{tile.suffix}</span>} />
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default SalarySummaryTiles;