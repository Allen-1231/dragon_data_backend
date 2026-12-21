import os
import time
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types, errors
from dragon_data_backend.database.connection import get_api_connection

router = APIRouter(prefix="/api/chat", tags=["Gemini API AI 助理"])

class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=300)

_cache = {"text": None, "ts": 0.0}
CACHE_SECONDS = 600     # 10 分鐘快取，快取後同一段時間內的提問只查一次

def _q(cur, sql):
    cur.execute(sql)
    return cur.fetchall()


def _num(v):
    return None if v is None else round(float(v))


def build_summary() -> str:
    """有快取的入口：10 分鐘內重複呼叫直接回傳上次結果"""
    now = time.time()
    if _cache["text"] and now - _cache["ts"] < CACHE_SECONDS:
        return _cache["text"]
    text = _build_summary_from_db()
    _cache["text"] = text
    _cache["ts"] = now
    return text


def _build_summary_from_db() -> str:
    MONTHLY = "salary_type = '月薪' AND salary_min IS NOT NULL AND salary_max IS NOT NULL"

    con = get_api_connection()
    try:
        cur = con.cursor(dictionary=True)

        total = _q(cur, "SELECT COUNT(*) AS n FROM jobs")[0]["n"]
        salary_types = _q(cur, "SELECT salary_type, COUNT(*) AS n FROM jobs GROUP BY salary_type")

        sal = _q(cur, f"""
            SELECT COUNT(*) AS n, AVG((salary_min + salary_max) / 2) AS avg_mid,
                   MIN(salary_min) AS lo, MAX(salary_max) AS hi
            FROM jobs WHERE {MONTHLY}
        """)[0]

        skills = _q(cur, """
            SELECT skill_demand, COUNT(*) AS amount
            FROM skills GROUP BY skill_demand ORDER BY amount DESC
        """)

        skill_salary = _q(cur, f"""
            SELECT skill_demand, COUNT(*) AS n,
                   AVG(salary_min) AS avg_min, AVG(salary_max) AS avg_max
            FROM skills JOIN jobs ON skills.job_id = jobs.job_id
            WHERE {MONTHLY}
            GROUP BY skill_demand ORDER BY n DESC
        """)

        skill_city = _q(cur, """
            SELECT skill_demand, city, COUNT(*) AS amount
            FROM skills JOIN jobs ON skills.job_id = jobs.job_id
            WHERE city IS NOT NULL AND city != '海外'
            GROUP BY skill_demand, city ORDER BY skill_demand, amount DESC
        """)

        cities = _q(cur, """
            SELECT city, COUNT(*) AS amount FROM jobs
            WHERE city IS NOT NULL AND city != '海外'
            GROUP BY city ORDER BY amount DESC
        """)

        city_salary = _q(cur, f"""
            SELECT city, COUNT(*) AS n, AVG((salary_min + salary_max) / 2) AS avg_mid
            FROM jobs WHERE city IS NOT NULL AND city != '海外' AND {MONTHLY}
            GROUP BY city ORDER BY n DESC
        """)

        bins = _q(cur, f"""
            SELECT LEAST(FLOOR((salary_min + salary_max) / 2 / 10000) * 10000, 100000) AS start,
                   COUNT(*) AS amount
            FROM jobs WHERE {MONTHLY}
            GROUP BY start ORDER BY start
        """)

        trend = _q(cur, """
            SELECT year, industry, job_cate, people, salary_month, salary_year
            FROM trend ORDER BY industry, job_cate, year
        """)
    finally:
        con.close()

    L = []
    L.append("【資料說明】職缺資料來自 Yourator 與 iPAS；產業趨勢來自勞動部年度統計（2022～2025，只有年度）。")
    L.append("薪資過半為面議，只有「月薪」且有填數字的職缺可計算薪資。縣市統計不含海外。")

    # 總覽
    L.append(f"\n【總覽】職缺總數 {total} 筆。薪資類型："
             + "、".join(f"{r['salary_type']} {r['n']}" for r in salary_types))
    if sal["avg_mid"] is not None:
        L.append(f"月薪職缺 {sal['n']} 筆：平均月薪約 {_num(sal['avg_mid'])} 元，"
                 f"最低下限 {sal['lo']} 元，最高上限 {sal['hi']} 元。")

    # 技能排行
    tag_total = sum(r["amount"] for r in skills) or 1
    L.append("\n【技能需求排行】（技能名稱 次數 占全部技能標籤%）")
    L.append("；".join(f"{r['skill_demand']} {r['amount']} ({r['amount'] / tag_total:.1%})" for r in skills))

    # 技能 × 薪資
    L.append("\n【各技能月薪】（技能：平均下限～平均上限，樣本數 n；n 小時請提醒參考性有限）")
    L.append("；".join(
        f"{r['skill_demand']}：{_num(r['avg_min'])}～{_num(r['avg_max'])}（n={r['n']}）"
        for r in skill_salary))

    # 技能 × 縣市
    by_skill = {}
    for r in skill_city:
        by_skill.setdefault(r["skill_demand"], []).append(f"{r['city']} {r['amount']}")
    L.append("\n【各技能的縣市分布】（筆數由多到少）")
    for skill, parts in by_skill.items():
        L.append(f"{skill}：" + "、".join(parts[:8]))

    # 縣市
    L.append("\n【縣市職缺數】" + "、".join(f"{r['city']} {r['amount']}" for r in cities))
    L.append("【縣市月薪】（平均月薪，樣本數 n）"
             + "；".join(f"{r['city']} {_num(r['avg_mid'])}（n={r['n']}）" for r in city_salary))

    # 薪資分布
    def bin_label(start):
        s = int(start) // 10000
        return "10 萬以上" if s >= 10 else f"{s}～{s + 1} 萬"

    L.append("\n【月薪分布】（以月薪上下限平均歸類）"
             + "、".join(f"{bin_label(r['start'])} {r['amount']} 筆" for r in bins))

    # 產業趨勢
    L.append("\n【產業趨勢】（每行為一個產業與職類；年度：人數/月薪/年薪）")
    L.append("註：2022→2023 各產業人數同時大幅增加，疑似統計口徑變動，比較趨勢時建議以 2023 年為基準。")
    groups = {}
    for r in trend:
        groups.setdefault((r["industry"], r["job_cate"]), []).append(r)
    for (industry, cate), rows in groups.items():
        parts = [f"{r['year']}：{r['people']}人／月薪{r['salary_month']}／年薪{r['salary_year']}" for r in rows]
        L.append(f"{industry}・{cate}｜" + "；".join(parts))

    return "\n".join(L)

SYSTEM_PROMPT = ("""
    你是職缺分析儀表板的 AI 助理，請使用繁體中文，以溫柔又專業的語氣回答使用者問的有關於職缺與產業發展、薪資等問題，若使用者輸入的內容與此儀表板專案無關，就回答他「請詢問有關職缺、薪資、產業趨勢等問題！」；而若使用者詢問有關此儀表板但查不到資訊，就回答「查無資訊！」。
    只能根據下方【資料】回答，根據儀表板中可觀察或推論的資訊，統計類的不要自己編造數字。
""")

@router.post("")
def chat(req: ChatRequest):
    summary = build_summary()

    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    try:
        resp = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL"),
            contents=f"【資料】\n{summary}\n\n【問題】\n{req.question}",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.2,          # 越低 AI 回答越穩定
                max_output_tokens=500,    # 限制回答長度，如此可以省額度
            ),
        )
    except errors.APIError as e:
        if e.code == 429:
            raise HTTPException(status_code=429, detail="AI 助理目前使用人數較多，請稍後再試")
        raise HTTPException(status_code=502, detail="AI 助理暫時無法回應")

    return {"status": "OK", "answer": resp.text}