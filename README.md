# 台灣 Python／AI 工程師職缺與技能需求分析系統

整合 Yourator、iPAS 職缺資料與勞動部 2022～2025 年產業統計資料，提供資料爬取、MySQL 儲存、FastAPI 後端服務與 React 前端視覺化儀表板。

## 專案結構

```text
dragon_data_backend/
├── backend/                # 資料爬蟲、MySQL 資料庫存取與 FastAPI 後端服務
│   ├── src/
│   │   └── dragon_data_backend/
│   │       ├── crawlers/   # Yourator、iPAS 與勞動部統計資料爬蟲
│   │       ├── database/   # MySQL 連線、資料表結構 (schema.sql) 與寫入腳本
│   │       └── main.py     # FastAPI 應用程式與 API 路由
│   ├── job_salary_111~114.csv  # 勞動部 111～114 年薪資與從業人數統計 CSV
│   ├── pyproject.toml      # Python 套件相依與專案設定 (uv)
│   └── README.md           # 後端詳細說明
│
├── frontend/               # React + Vite + Ant Design + Recharts 視覺化儀表板
│   ├── src/
│   │   ├── charts/         # 圖表主題配色與格式工具
│   │   ├── components/     # 版面配置與共用圖表卡片
│   │   ├── pages/          # 技能、地區、薪資、產業趨勢與職缺列表頁面
│   │   ├── api.js          # 後端 API 呼叫與 Hook
│   │   └── App.jsx         # 應用程式進入點與深淺色主題設定
│   ├── package.json        # 前端套件相依與腳本設定
│   └── README.md           # 前端詳細說明
│
└── README.md               # 專案總覽與快速啟動說明
```

## 執行方式

下載專案：
```bash
git clone https://github.com/Allen-1231/dragon_data_backend
cd dragon_data_backend
```

後端 FastAPI（詳細設定請見 [backend/README.md](backend/README.md)）：
```bash
cd backend
uv sync
uv run uvicorn src.dragon_data_backend.main:app --reload
```
啟動後 API 預設執行於 `http://127.0.0.1:8000`（Swagger 文件位於 `http://127.0.0.1:8000/docs`）。

前端 Dashboard（詳細設定請見 [frontend/README.md](frontend/README.md)）：
```bash
cd frontend
npm install
npm run dev
```
啟動後畫面預設執行於 `http://localhost:5173`。
