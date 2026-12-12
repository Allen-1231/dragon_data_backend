import { ConfigProvider, theme as antdTheme } from 'antd';
import { useState } from 'react';

import AppLayout from "./components/AppLayout";

// 深色模式只用三層色階，全站統一：
const BG = '#050b18';     // 頁面底色
const CHROME = '#0a1220'; // 側邊欄、選單、Header、收合按鈕（同一個色）
const CARD = '#0f1b2e';   // 內容卡片
const LINE = '#1e3a5f';   // 邊框線

const App = () => {
  const [theme, setTheme] = useState("dark");
  const isDark = theme === "dark";

  return (
    <ConfigProvider
      theme={{
        algorithm: theme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,   // 深色演算法
        token: {
          colorPrimary: isDark ? '#00d4ff' : '#0891b2',
          colorBgBase: isDark ? BG : '#ffffff',
          colorBgLayout: isDark ? BG : '#f5f6fa',
          colorBgContainer: isDark ? CARD : '#ffffff',
          colorBorder: isDark ? LINE : '#d9d9d9',
          colorBorderSecondary: isDark ? '#16294a' : '#f0f0f0',
          borderRadius: 12,
          fontSize: 16,           // 全站文字大小，預設 14，所有 antd 元件的基準字級
        },
        components: {
          Layout: {
            siderBg: CHROME,
            headerBg: isDark ? CHROME : '#ffffff',
            triggerBg: CHROME,        // 側邊欄底部收合按鈕，預設是另一個藍色
            zeroTriggerBg: CHROME,
          },
          Menu: {
            darkItemBg: CHROME,
            darkSubMenuItemBg: CHROME,
            darkItemSelectedBg: 'rgba(0, 212, 255, 0.15)',
            darkItemSelectedColor: '#00d4ff',
            itemHeight: 55,       // 每個選項的高度，預設 40
            fontSize: 18,         // 選單文字大小
          },
        },
      }}
    >
      <AppLayout theme={theme} setTheme={setTheme} />
    </ConfigProvider>
  );
};

export default App;