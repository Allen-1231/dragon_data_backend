from fastapi import FastAPI
from dragon_data_backend.database.connection import get_api_connection

app = FastAPI(
    title="台灣 Python / AI 工程師職缺與技能需求與產業趨勢",
    version="0.1.0"
)

@app.get("/")
def get_root():
    return {
        "message": "歡迎來到台灣工程師職缺技能 API",
        "status": "OK",
    }

@app.get("/api/job/trend")
def get_trend():
    sql = """
        SELECT * FROM trend
    """
    
    con = get_api_connection()
    cur = con.cursor(dictionary=True)

    cur.execute(sql)
    rows = cur.fetchall()

    con.close()

    return {
        "status": "OK",
        "count": len(rows),
        "data": rows
    }

@app.get("/api/job/skills")
def get_skills():
    sql = """
        SELECT skill_demand, COUNT(*) AS amount
        FROM skills
        GROUP BY skill_demand
        ORDER BY amount DESC
    """

    con = get_api_connection()
    cur = con.cursor(dictionary=True)
    cur.execute(sql)
    rows = cur.fetchall()
    con.close()

    return {
        "status": "OK",
        "count": len(rows),
        "data": rows
    }