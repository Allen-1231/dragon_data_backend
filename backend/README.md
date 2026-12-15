# 後端 API 與資料爬蟲（Backend）

負責爬取與清洗台灣 Python／AI 工程師職缺及勞動部統計資料，將結果寫入 MySQL 資料庫，並透過 FastAPI 提供前端儀表板所需的 REST API。

## 專案結構

```text
backend/
├── docs/
│   └── schema_image.png            # 資料庫 ER Diagram 示意圖
├── src/
│   └── dragon_data_backend/
│       ├── crawlers/
│       │   ├── crawler_yourator.py # Yourator 職缺爬蟲與技能擷取
│       │   ├── crawler_ipas.py     # iPAS 職缺爬蟲與技能擷取
│       │   ├── crawler_trend.py    # 勞動部 CSV 統計資料清洗
│       │   └── run_all_crawler.py  # 整合執行所有資料來源
│       ├── database/
│       │   ├── schema.sql          # MySQL 資料庫與資料表建立腳本 (jobs, skills, trend)
│       │   ├── connection.py       # 讀取 .env 建立寫入／查詢用的資料庫連線
│       │   └── write_to_database.py# 執行爬蟲並將資料寫入 MySQL
│       └── main.py                 # FastAPI 應用程式與 /api/job/* 路由
├── job_salary_111.csv              # 勞動部 111 年統計資料
├── job_salary_112.csv              # 勞動部 112 年統計資料
├── job_salary_113.csv              # 勞動部 113 年統計資料
├── job_salary_114.csv              # 勞動部 114 年統計資料
├── pyproject.toml                  # Python 3.12+ 套件管理設定
├── uv.lock                         # uv 鎖定檔
└── README.md
```

## 環境設定

1. 安裝相依套件（需先安裝 `uv`，Python 版本為 `3.12`）：
```bash
cd backend
uv sync
```

2. 建立 MySQL 資料庫與資料表：
   執行 `src/dragon_data_backend/database/schema.sql`，建立 `job_analysis` 資料庫以及 `jobs`、`skills`、`trend` 三張資料表。

3. 在 `backend/.env` 設定資料庫連線資訊（寫入與 API 查詢連線分開設定）：
```env
# 爬蟲寫入資料庫用
CONNECT_HOST=127.0.0.1
CONNECT_PORT=3306
CONNECT_USER=your_user
CONNECT_PWD=your_password
CONNECT_DATABASE=job_analysis

# FastAPI 查詢資料庫用
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_user
DB_PWD=your_password
DB_DATABASE=job_analysis
```

## 執行方式

執行爬蟲並寫入資料至 MySQL（需在 `backend/` 目錄下執行，以便讀取 `.env` 與 `job_salary_*.csv`）：
```bash
cd backend
uv run python -m dragon_data_backend.database.write_to_database
```

啟動 FastAPI 伺服器：
```bash
cd backend
uv run uvicorn src.dragon_data_backend.main:app --reload
```
啟動後預設位址為 `http://127.0.0.1:8000`，CORS 預設允許 `http://localhost:5173` 與 `http://127.0.0.1:5173`。

## API 端點

| 方法 | 路徑 | 說明 | 選用查詢參數 |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | 根路由，確認 API 服務狀態 | — |
| `GET` | `/api/job/trend` | 2022～2025 年相關產業薪資與從業人數趨勢 | `year`, `industry`, `category` |
| `GET` | `/api/job/skills` | 技能需求排行與佔比 | `skill` |
| `GET` | `/api/job/skills/salary` | 各技能平均月薪下限與上限（僅計月薪職缺） | `skill` |
| `GET` | `/api/job/skills/city` | 各縣市的技能需求統計（排除海外與未標地點） | `skill` |
| `GET` | `/api/job/info` | 職缺細項列表 | `city`, `stype` |
| `GET` | `/api/job/salary` | 月薪分布區間統計（每 1 萬元一組，10 萬以上合併） | — |
| `GET` | `/api/job/city` | 各縣市職缺數量排行（排除海外與未標地點） | `city` |
