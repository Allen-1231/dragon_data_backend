import pandas as pd

from dragon_data_backend.crawlers import crawler_yourator
from dragon_data_backend.crawlers import crawler_ipas
from dragon_data_backend.crawlers import crawler_trend

def main():
    y_jobs, y_skills = crawler_yourator.main()
    i_jobs, i_skills = crawler_ipas.main()
    trend = crawler_trend.main()
    jobs = pd.concat([y_jobs, i_jobs], ignore_index=True)
    skills = pd.concat([y_skills, i_skills], ignore_index=True)
    skills = skills[["job_id", "skill_demand"]]   # 只留下要匯入資料庫 skills 表的欄位

    return jobs, skills, trend

if __name__ == "__main__":
    main()

