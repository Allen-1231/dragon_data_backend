# 後端 API 與資料爬蟲（Backend）

使用 FastAPI 提供職缺分析與 Gemini AI 助理 API，並透過爬蟲與 CSV 清洗管線將資料寫入 MySQL。

## 程式架構與各檔案作用

```text
backend/
├── docs/schema_image.png                  # MySQL 資料表 ER Diagram
├── job_salary_111~114.csv                 # 勞動部 111～114 年薪資與人數統計原始 CSV
├── pyproject.toml                         # Python 3.12+ 套件與 uv 專案設定
└── src/dragon_data_backend/
    ├── main.py                            # FastAPI 進入點、CORS 設定、/api/job/* 路由與掛載 chat 路由
    ├── chat.py                            # /api/chat AI 助理路由（撈取彙總資料並呼叫 Gemini API）
    ├── crawlers/
    │   ├── crawler_yourator.py            # Yourator 職缺爬蟲與薪資／地點清洗
    │   ├── crawler_ipas.py                # iPAS 職缺爬蟲與正則技能標籤擷取
    │   ├── crawler_trend.py               # 清洗 job_salary_111~114.csv 年度統計資料
    │   └── run_all_crawler.py             # 整合執行三個資料來源並回傳 DataFrame
    └── database/
        ├── schema.sql                     # 建立 job_analysis 資料庫及 jobs、skills、trend 資料表
        ├── connection.py                  # 讀取 .env 建立寫入／查詢用 MySQL 連線
        └── write_to_database.py           # 執行爬蟲並將資料寫入／更新至 MySQL
```

## API 路由

| 方法 | 路徑 | 說明 | 選用參數 |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 確認 API 服務狀態 | — |
| `GET` | `/api/job/trend` | 勞動部 2022～2025 年產業薪資與人數趨勢 | `year`, `industry`, `category` |
| `GET` | `/api/job/skills` | 技能需求排行與佔比 | `skill` |
| `GET` | `/api/job/skills/salary` | 各技能平均月薪下限／上限（僅計月薪） | `skill` |
| `GET` | `/api/job/skills/city` | 各縣市技能需求統計（排除海外與未標地點） | `skill` |
| `GET` | `/api/job/info` | 職缺明細列表 | `city`, `stype` |
| `GET` | `/api/job/salary` | 月薪區間分布（每 1 萬元一組，10 萬以上合併） | — |
| `GET` | `/api/job/city` | 各縣市職缺數排行（排除海外與未標地點） | `city` |
| `POST` | `/api/chat` | Gemini AI 職缺數據問答（Body：`{"question": "..."}`） | — |

## 環境與執行

1. 執行 `src/dragon_data_backend/database/schema.sql` 建立資料庫，並於 `backend/.env` 設定：`CONNECT_HOST/PORT/USER/PWD/DATABASE`（寫入用）、`DB_HOST/PORT/USER/PWD/DATABASE`（查詢用），以及選用的 `GEMINI_API_KEY`、`GEMINI_MODEL`、`ALLOWED_ORIGINS`。
2. 安裝與執行（需於 `backend/` 目錄下執行）：

```bash
uv sync
uv run python -m dragon_data_backend.database.write_to_database   # 爬取並寫入 MySQL
uv run uvicorn dragon_data_backend.main:app --reload             # 啟動 FastAPI（127.0.0.1:8000）
```
