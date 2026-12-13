import SkillDemand from '../charts/SkillDemand';

import React from 'react';

import {
  DesktopOutlined,
  FileOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PieChartOutlined,
  TeamOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons';
import { Button, Layout, Menu, theme as antdTheme } from 'antd';

const { Header, Content, Sider } = Layout;

const items = [PieChartOutlined, DesktopOutlined, TeamOutlined, FileOutlined].map(
  (icon, index) => ({
    key: String(index + 1),
    icon: React.createElement(icon),
    label: `nav ${index + 1}`,
  }),
);

const AppLayout = ({ theme, setTheme }) => {
  const [collapsed, setCollapsed] = React.useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG, colorBorder },
  } = antdTheme.useToken();
  const isDark = theme === 'dark';

  // 圖表邊框樣式設計
  const borderStyle = {
    padding: 24,
    minHeight: 650,
    background: colorBgContainer,
    borderRadius: borderRadiusLG,
    border: isDark ? '1px solid rgba(0,212,255,0.25)' : `1px solid ${colorBorder}`,
    boxShadow: isDark ? '0 0 24px rgba(0,212,255,0.08)' : 'none',
  }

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
          台灣 Python／AI 工程師職缺與技能需求分析系統
        </h1>
        <Button
          type="text"
          size="large"
          icon={isDark ? <SunOutlined /> : <MoonOutlined />}
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        />
      </Header>
      <Layout>
        <Sider
          collapsible
          collapsed={collapsed}
          theme={theme}
          width={170}            // 側邊欄欄位寬度
          collapsedWidth={50}    // 收合時側邊欄欄位寬度
          trigger={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onCollapse={setCollapsed}
          style={{ borderRight: `1px solid ${colorBorder}` }}
        >
          <Menu
            theme={theme}
            mode="inline"
            defaultSelectedKeys={['1']}
            items={items}
            style={{
              borderInlineEnd: 'none',
              paddingTop: 20, // 改在這裡加上頂部列與下方區域的間距 20px，讓選單往下移但邊框線不中斷
            }}
          />
        </Sider>
        <Content style={{ margin: '24px 16px 0' }}>
          <div
            style={borderStyle}
          >
            <SkillDemand />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;