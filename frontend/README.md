# 前端分析儀表板（Frontend Dashboard）

以 React、Vite、Ant Design 與 Recharts 建置的資料視覺化儀表板，支援深色／淺色主題切換，串接後端 FastAPI 呈現台灣 Python／AI 工程師的技能需求、地區分布、薪資分布、產業趨勢與職缺列表。

## 專案結構

```text
frontend/
├── src/
│   ├── charts/
│   │   ├── ChartTheme.jsx      # 圖表色盲安全配色、深淺色主題與數值格式工具
│   │   └── SkillDemand.jsx     # 早期技能需求長條圖範例元件
│   ├── components/
│   │   ├── AppLayout.jsx       # 主版面（頂部標題列、主題切換、側邊選單與頁面切換）
│   │   └── ChartCard.jsx       # 共用圖表外框卡片（載入中、錯誤提示與圖表容器）
│   ├── pages/
│   │   ├── OverviewPage.jsx    # 圖表總覽頁（上方篩選列連動所有摘要與圖表）
│   │   ├── SkillPage.jsx       # 技能需求排行與各技能平均月薪範圍
│   │   ├── CityPage.jsx        # 各縣市職缺數與各縣市技能需求分組長條圖
│   │   ├── SalaryPage.jsx      # 職缺薪資統計卡與月薪區間分布圖
│   │   ├── TrendPage.jsx       # 勞動部 2022～2025 產業趨勢折線圖
│   │   └── JobsPage.jsx        # 職缺列表與縣市／薪資類型篩選
│   ├── api.js                  # 後端 API 位址設定與 useApi 資料擷取 Hook
│   ├── App.jsx                 # Ant Design ConfigProvider 與深淺色主題 Token
│   ├── index.css               # 全域基本樣式
│   └── main.jsx                # React 掛載進入點
├── index.html                  # HTML 樣板
├── package.json                # 套件相依與 Vite / ESLint 腳本
├── vite.config.js              # Vite 設定檔
├── eslint.config.js            # ESLint 設定檔
└── README.md
```

## 環境設定

1. 安裝 Node.js 相依套件：
```bash
cd frontend
npm install
```

2. 設定後端 API 位址（選用）：
   [src/api.js](src/api.js) 預設連線至 `http://127.0.0.1:8000`。若後端執行於其他位址，可建立 `frontend/.env.local` 覆寫：
```env
VITE_API_BASE=http://127.0.0.1:8000
```

## 執行方式

啟動開發伺服器（預設位址 `http://localhost:5173`）：
```bash
cd frontend
npm run dev
```

其他常用指令：
```bash
npm run build     # 建置正式環境檔案至 dist/
npm run lint      # 執行 ESLint 程式碼檢查
npm run preview   # 預覽 dist/ 建置結果
```

> 若在 Windows PowerShell 遇到指令碼執行原則阻擋 `npm.ps1`，可改用 `npm.cmd run dev` 或在 cmd 中執行。

## 頁面功能

* **圖表總覽**（`OverviewPage.jsx`）：集中呈現所有統計摘要與圖表，支援依縣市、技能、薪資類型、職缺來源與產業趨勢條件篩選並即時連動更新。
* **技能需求**（`SkillPage.jsx`）：各技能職缺需求排行長條圖，以及各技能的平均月薪範圍。
* **地區分布**（`CityPage.jsx`）：各縣市職缺數量排行，以及各縣市技能需求分組長條圖。
* **薪資分布**（`SalaryPage.jsx`）：職缺總數、標示月薪與薪資面議統計卡片，以及每 1 萬元為一組的月薪分布圖。
* **產業趨勢**（`TrendPage.jsx`）：切換檢視 2022～2025 年從業人數、平均月薪與平均年薪變化趨勢。
* **職缺列表**（`JobsPage.jsx`）：支援依縣市與薪資類型篩選，並標示職缺來源（Yourator / iPAS）。
