import React from 'react';
import {
  BarChartOutlined,
  DashboardOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  LineChartOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  TableOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons';
import { Button, Layout, Menu, theme as antdTheme } from 'antd';

import OverviewPage from '../pages/OverviewPage';
import SkillsPage from '../pages/SkillPage';
import CityPage from '../pages/CityPage';
import SalaryPage from '../pages/SalaryPage';
import TrendPage from '../pages/TrendPage';
import JobsPage from '../pages/JobsPage';
import ChatWidget from './ChatWidget';

const { Header, Content, Sider } = Layout;

// 選單項目與對應頁面
const PAGES = [
  { key: 'overview', icon: DashboardOutlined, label: 'Dashboard', page: OverviewPage },
  { key: 'skills', icon: BarChartOutlined, label: '技能需求', page: SkillsPage },
  { key: 'city', icon: EnvironmentOutlined, label: '地區分布', page: CityPage },
  { key: 'salary', icon: DollarOutlined, label: '薪資分布', page: SalaryPage },
  { key: 'trend', icon: LineChartOutlined, label: '產業趨勢', page: TrendPage },
  { key: 'jobs', icon: TableOutlined, label: '職缺列表', page: JobsPage },
];

const items = PAGES.map(({ key, icon, label }) => ({
  key,
  icon: React.createElement(icon),
  label,
}));

const AppSider = ({ theme, colorBorder, pageKey, onSelectPage }) => {
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      theme={theme}
      width={190}            // 側邊欄欄位寬度
      collapsedWidth={50}    // 收合時側邊欄欄位寬度
      trigger={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      onCollapse={setCollapsed}
      style={{ borderRight: `1px solid ${colorBorder}` }}
    >
      <Menu
        theme={theme}
        mode="inline"
        selectedKeys={[pageKey]}
        onClick={({ key }) => onSelectPage(key)}
        items={items}
        style={{
          borderInlineEnd: 'none',
          paddingTop: 20, // 改在這裡加上頂部列與下方區域的間距 20px，讓選單往下移但邊框線不中斷
        }}
      />
    </Sider>
  );
};

const AppLayout = ({ theme, setTheme }) => {
  const [pageKey, setPageKey] = React.useState(PAGES[0].key);
  const {
    token: { colorBorder },
  } = antdTheme.useToken();
  const isDark = theme === 'dark';
  const Page = PAGES.find((p) => p.key === pageKey).page;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0 24px',
          borderBottom: `1px solid ${colorBorder}`,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            background: 'linear-gradient(90deg, #00d4ff, #7c3aed)',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
          }}
        >
          台灣 Python / AI 工程師職缺與技能需求分析系統
        </h1>
        <Button
          type="text"
          size="large"
          icon={isDark ? <SunOutlined /> : <MoonOutlined />}
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        />
      </Header>
      <Layout>
        <AppSider
          theme={theme}
          colorBorder={colorBorder}
          pageKey={pageKey}
          onSelectPage={setPageKey}
        />
        <Content style={{ margin: 24, minWidth: 0 }}>
          <Page isDark={isDark} />
        </Content>
      </Layout>
      <ChatWidget />
    </Layout>
  );
};

export default AppLayout;