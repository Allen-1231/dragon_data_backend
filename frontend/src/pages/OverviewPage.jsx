import { useState } from 'react';
import { Button, Card, Select, Space, theme as antdTheme } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

import { useApi } from '../api';
import { SKILLS } from '../charts/ChartTheme';
import OverviewSummaryTiles from '../components/OverviewSummaryTiles';
import SkillRankChart from '../charts/SkillRankChart';
import SkillScatterChart from '../charts/SkillScatterChart';
import CityJobChart from '../charts/CityJobChart';
import RegionSkillShareChart from '../charts/RegionSkillShareChart';
import SalaryTypePieChart from '../charts/SalaryTypePieChart';
import SalaryDistChart from '../charts/SalaryDistChart';
import SalaryTrendChart from '../charts/SalaryTrendChart';
import HeadcountIndexChart from '../charts/HeadcountIndexChart';

const SALARY_TYPES = ['月薪', '年薪', '時薪', '面議'];
const SOURCES = [
  { value: 'yourator', label: 'Yourator' },
  { value: 'ipas', label: 'iPAS' },
];
const INDUSTRIES = [
  { value: '電腦程式設計、諮詢及相關服務業', label: '程式設計、諮詢及相關服務業' },
  { value: '資訊服務業', label: '資訊服務業' },
];
const CATEGORIES = ['資訊專業人員', '資訊管理維護技術員'];

const INITIAL_FILTERS = {
  city: undefined,
  skill: undefined,
  stype: undefined,
  source: undefined,
  industry: undefined,
  category: undefined,
};

// 圖表總覽：集中呈現所有儀表板圖表；上方篩選列可連動更新底下所有統計與圖表
const OverviewPage = ({ isDark }) => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const {
    token: { colorBgLayout },
  } = antdTheme.useToken();
  const cities = useApi('/api/job/city');

  const updateFilter = (key) => (value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };
  const hasFilters = Object.values(filters).some((v) => v != null && v !== '');

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* 篩選列固定在視窗上方：捲動時仍看得到；底色用頁面背景色，才不會透出底下的圖 */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: colorBgLayout, padding: '12px 0', margin: '-12px 0' }}>
      <Card size="small">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <Space wrap size={[12, 12]}>
            <Select
              allowClear
              placeholder="全部縣市"
              style={{ width: 160 }}
              value={filters.city}
              onChange={updateFilter('city')}
              options={cities.data?.map((c) => ({ value: c.city, label: `${c.city}（${c.amount}）` }))}
            />
            <Select
              allowClear
              placeholder="全部技能"
              style={{ width: 140 }}
              value={filters.skill}
              onChange={updateFilter('skill')}
              options={SKILLS.map((s) => ({ value: s, label: s }))}
            />
            <Select
              allowClear
              placeholder="全部薪資類型"
              style={{ width: 150 }}
              value={filters.stype}
              onChange={updateFilter('stype')}
              options={SALARY_TYPES.map((s) => ({ value: s, label: s }))}
            />
            <Select
              allowClear
              placeholder="全部來源"
              style={{ width: 140 }}
              value={filters.source}
              onChange={updateFilter('source')}
              options={SOURCES}
            />
            <Select
              allowClear
              placeholder="趨勢：全部行業"
              style={{ width: 220 }}
              value={filters.industry}
              onChange={updateFilter('industry')}
              options={INDUSTRIES}
            />
            <Select
              allowClear
              placeholder="趨勢：全部職類"
              style={{ width: 190 }}
              value={filters.category}
              onChange={updateFilter('category')}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </Space>
          <Button
            icon={<ReloadOutlined />}
            disabled={!hasFilters}
            onClick={() => setFilters(INITIAL_FILTERS)}
          >
            重設篩選
          </Button>
        </div>
      </Card>
      </div>

      <OverviewSummaryTiles filters={filters} />
      <div className="chart-grid">
        {/* 每兩張一列，對應四個導覽頁：技能需求、地區分布、薪資分布、產業趨勢 */}
        <SkillRankChart isDark={isDark} height={360} filters={filters} />
        <SkillScatterChart isDark={isDark} height={360} filters={filters} />
        <CityJobChart isDark={isDark} height={420} filters={filters} />
        <RegionSkillShareChart isDark={isDark} height={420} filters={filters} />
        <SalaryTypePieChart isDark={isDark} height={380} filters={filters} />
        <SalaryDistChart isDark={isDark} height={380} filters={filters} />
        <SalaryTrendChart isDark={isDark} height={380} filters={filters} />
        <HeadcountIndexChart isDark={isDark} height={380} filters={filters} />
        {/* 之後新增其他圖表元件，可直接加在這裡，例如：<NewChart isDark={isDark} filters={filters} /> */}
      </div>
    </div>
  );
};

export default OverviewPage;