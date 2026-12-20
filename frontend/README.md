# 前端儀表板（Frontend）

使用 React、Vite、Ant Design 與 Recharts 建置的職缺分析儀表板，支援深／淺色主題切換與總覽交叉篩選。

## 頁面導覽與元件架構

```text
frontend/src/
├── main.jsx                               # React 掛載進入點
├── App.jsx                                # Ant Design ConfigProvider 與深／淺色主題 Token
├── api.js                                 # API_BASE、useApi Hook、matchesJobFilters 與薪資中位數計算
├── index.css                              # 全域樣式與 .chart-grid 雙欄響應式網格
├── components/
│   ├── AppLayout.jsx                      # 主版面（標題列、深淺色切換、可收合側邊選單與分頁切換）
│   ├── ChartCard.jsx                      # 共用圖表卡片（統一處理載入中、錯誤與空資料狀態）
│   ├── OverviewSummaryTiles.jsx           # 總覽 KPI 卡（職缺數、月薪中位數、熱門技能、最集中縣市）
│   └── SalarySummaryTiles.jsx             # 薪資頁統計卡（職缺總數、標示月薪、薪資面議）
├── pages/
│   ├── OverviewPage.jsx                   # Dashboard：上方固定篩選列 + 4 張 KPI 卡 + 8 張圖表
│   ├── SkillPage.jsx                      # 技能需求：排行與需求量×月薪散佈圖
│   ├── CityPage.jsx                       # 地區分布：縣市職缺數與區域技能占比圖
│   ├── SalaryPage.jsx                     # 薪資分布：摘要卡、薪資型態圓餅圖與月薪區間分布圖
│   ├── TrendPage.jsx                      # 產業趨勢：薪資趨勢與從業人數指數圖
│   └── JobsPage.jsx                       # 職缺列表：支援縣市／薪資類型篩選與來源標籤
└── charts/
    ├── ChartTheme.jsx                     # 色盲安全色票、深淺色樣式、數值／百分比格式與防抖設定
    ├── SkillRankChart.jsx                 # 各技能需求排行長條圖（/api/job/skills）
    ├── SkillScatterChart.jsx              # 技能需求量 × 平均月薪散佈圖（合併 skills 與 skills/salary）
    ├── CityJobChart.jsx                   # 各縣市職缺數長條圖（篩選時由 /api/job/info 前端彙整）
    ├── RegionSkillShareChart.jsx          # 各區域技能需求 100% 堆疊占比圖（/api/job/skills/city）
    ├── SalaryTypePieChart.jsx             # 薪資型態占比圓餅圖（/api/job/info）
    ├── SalaryDistChart.jsx                # 月薪區間分布長條圖（篩選時由 /api/job/info 前端彙整）
    ├── SalaryTrendChart.jsx               # 2022～2025 平均月薪／年薪折線圖（/api/job/trend）
    └── HeadcountIndexChart.jsx            # 2022～2025 從業人數成長指數折線圖（2023=100，/api/job/trend）
```

## 環境與執行

預設連線後端 `http://127.0.0.1:8000`（可在 `frontend/.env.local` 設定 `VITE_API_BASE` 覆寫）：

```bash
npm install
npm run dev      # 啟動開發伺服器（localhost:5173）
npm run build    # 建置正式版至 dist/
npm run lint     # 執行 ESLint 檢查
```

> Windows PowerShell 若阻擋 `npm.ps1`，可改用 `npm.cmd run dev`。
