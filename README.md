# 台灣 Python／AI 工程師職缺與技能需求分析系統

## 專案結構

```
dragon_data_backend
        |
     backend/
        |
        |_ 
        |
    frontend/
```

## 執行方式

```bash=
git clone https://github.com/Allen-1231/dragon_data_backend
cd dragon_data_backend
uv sync
```

後端 FastAPI：
```bash=
cd backend
uv run uvicorn src.dragon_data_backend.main:app --reload
```

前端 Dashboard：
```bash=

```