# 台灣 Python／AI 工程師職缺與技能需求分析系統

整合 Yourator、iPAS 職缺與勞動部 2022～2025 年產業統計資料，提供 MySQL 資料管線、FastAPI 後端服務（含 Gemini AI 助理）與 React 視覺化儀表板。

## 專案架構

```text
dragon_data_backend/
├── backend/    # 資料爬蟲、MySQL 資料庫存取與 FastAPI 後端（詳見 backend/README.md）
├── frontend/   # React + Vite + Ant Design + Recharts 儀表板（詳見 frontend/README.md）
└── README.md   # 專案總覽與啟動說明
```

## 快速啟動

```bash
git clone https://github.com/Allen-1231/dragon_data_backend
cd dragon_data_backend
```

1. **後端 FastAPI**（預設 `http://127.0.0.1:8000`，Swagger 文件 `/docs`）：
```bash
cd backend
uv sync
uv run uvicorn dragon_data_backend.main:app --reload
```

2. **前端 Dashboard**（預設 `http://localhost:5173`）：
```bash
cd frontend
npm install
npm run dev
```
