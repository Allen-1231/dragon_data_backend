import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types, errors
from dragon_data_backend.database.connection import get_api_connection

router = APIRouter(prefix="/api/chat", tags=["AI 助理"])


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=300)


def build_summary() -> str:
    """查資料庫，整理成一小段文字，給 Gemini 當依據（只放彙總，不放整張表）"""
    con = get_api_connection()
    try:
        cur = con.cursor(dictionary=True)

        cur.execute("SELECT COUNT(*) AS n FROM jobs")
        total = cur.fetchone()["n"]

        cur.execute("SELECT salary_type, COUNT(*) AS n FROM jobs GROUP BY salary_type")
        types_rows = cur.fetchall()

        cur.execute("""
            SELECT AVG((salary_min + salary_max) / 2) AS avg_mid, COUNT(*) AS n
            FROM jobs
            WHERE salary_type = '月薪' AND salary_min IS NOT NULL AND salary_max IS NOT NULL
        """)
        sal = cur.fetchone()

        cur.execute("""
            SELECT skill_demand, COUNT(*) AS amount
            FROM skills GROUP BY skill_demand ORDER BY amount DESC LIMIT 10
        """)
        skills = cur.fetchall()

        cur.execute("""
            SELECT city, COUNT(*) AS amount
            FROM jobs WHERE city IS NOT NULL AND city != '海外'
            GROUP BY city ORDER BY amount DESC LIMIT 8
        """)
        cities = cur.fetchall()
    finally:
        con.close()

    lines = [f"職缺總數：{total}"]
    lines.append("薪資類型分布：" + "、".join(f"{r['salary_type']} {r['n']} 筆" for r in types_rows))
    if sal["avg_mid"] is not None:
        lines.append(f"月薪職缺（{sal['n']} 筆）的平均月薪約 {round(float(sal['avg_mid']))} 元")
    lines.append("熱門技能前 10（出現次數）：" + "、".join(f"{r['skill_demand']} {r['amount']}" for r in skills))
    lines.append("職缺最多的縣市（筆數）：" + "、".join(f"{r['city']} {r['amount']}" for r in cities))
    return "\n".join(lines)


SYSTEM_PROMPT = (
    "你是「Dragon Data」職缺分析儀表板的 AI 助理，使用繁體中文，回答簡短具體。"
    "只能根據下方【資料】回答；資料沒有的內容，請直接說「目前資料沒有這項資訊」，不要自己編造數字。"
    "只回答台灣 Python／AI 工程師職缺、技能與薪資相關問題，其他話題請禮貌婉拒。"
)


@router.post("")
def chat(req: ChatRequest):
    summary = build_summary()

    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    try:
        resp = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL"),
            contents=f"【資料】\n{summary}\n\n【問題】\n{req.question}",
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
        )
    except errors.APIError as e:
        if e.code == 429:
            raise HTTPException(status_code=429, detail="AI 助理目前使用人數較多，請稍後再試")
        raise HTTPException(status_code=502, detail="AI 助理暫時無法回應")

    return {"status": "OK", "answer": resp.text}