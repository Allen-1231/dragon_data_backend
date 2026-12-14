import { useState } from 'react';
import { Alert, Card, Select, Space, Table, Tag } from 'antd';

import { API_BASE, useApi } from '../api';
import { formatNumber } from '../charts/ChartTheme';

const SALARY_TYPES = ['月薪', '年薪', '時薪', '面議'];

const formatSalary = (job) => {
  if (job.salary_min == null) return '—';
  if (job.salary_min === job.salary_max) return formatNumber(job.salary_min);
  return `${formatNumber(job.salary_min)} ～ ${formatNumber(job.salary_max)}`;
};

// 職缺列表（/api/job/info），可依縣市、薪資類型篩選
const JobsPage = () => {
  const [city, setCity] = useState();
  const [stype, setStype] = useState();
  const cities = useApi('/api/job/city');

  const params = new URLSearchParams();
  if (city) params.set('city', city);
  if (stype) params.set('stype', stype);
  const query = params.toString();
  const jobs = useApi(`/api/job/info${query ? `?${query}` : ''}`);

  const columns = [
    { title: '職稱', dataIndex: 'job_title', width: 360, ellipsis: true },
    { title: '縣市', dataIndex: 'city', width: 110, render: (v) => v ?? '—' },
    { title: '薪資類型', dataIndex: 'salary_type', width: 110, render: (v) => v ?? '—' },
    { title: '薪資', key: 'salary', width: 190, align: 'right', render: (_, job) => formatSalary(job) },
    {
      title: '來源',
      dataIndex: 'job_id',
      width: 110,
      render: (id) => <Tag>{id.startsWith('ipas_') ? 'iPAS' : 'Yourator'}</Tag>,
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {/* 篩選列放在表格上方 */}
      <Space wrap>
        <Select
          allowClear
          placeholder="全部縣市"
          style={{ width: 180 }}
          value={city}
          onChange={setCity}
          options={cities.data?.map((c) => ({ value: c.city, label: `${c.city}（${c.amount}）` }))}
        />
        <Select
          allowClear
          placeholder="全部薪資類型"
          style={{ width: 180 }}
          value={stype}
          onChange={setStype}
          options={SALARY_TYPES.map((s) => ({ value: s, label: s }))}
        />
      </Space>

      {jobs.error ? (
        <Alert
          type="error"
          showIcon
          message="讀取資料失敗"
          description={`無法連到後端 API（${API_BASE}）：${jobs.error.message}。請確認後端已在 backend/ 啟動。`}
        />
      ) : (
        <Card title={`職缺列表（${jobs.data ? formatNumber(jobs.data.length) : '…'} 筆）`}>
          <Table
            size="small"
            rowKey="job_id"
            columns={columns}
            dataSource={jobs.data ?? []}
            loading={jobs.loading}
            scroll={{ x: 880 }}
            pagination={{ pageSize: 20, showSizeChanger: false }}
          />
        </Card>
      )}
    </div>
  );
};

export default JobsPage;