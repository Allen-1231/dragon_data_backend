from dragon_data_backend.database.connection import get_write_connection
from dragon_data_backend.crawlers.run_all_crawler import main

# 三個資料清洗完後的 DataFrame
jobs, skills, trend = main()

# 將 jobs 的每一列的空值 <NA> 都設為 None, 才能順利寫入資料庫變成 NULL
jobs = jobs.astype(object).where(jobs.notna(), None)

# 將 trend 的這三個欄位的浮點數型態皆轉為整數
trend["people"] = trend["people"].astype(int)
trend["salary_month"] = trend["salary_month"].astype(int)
trend["salary_year"] = trend["salary_year"].astype(int)

con = get_write_connection()
cur = con.cursor()

# 需加上 ON DUPLICATE KEY UPDATE, job_id 是主鍵, 重複時會更新, 就不會因為撞到而報錯
# 並且 UPDATE 區域只放可更新的欄位 (不是 PK 的欄位)
sql_jobs = """
    INSERT INTO jobs (job_id, job_title, city, salary_type, salary_min, salary_max)
    VALUES(%s, %s, %s, %s, %s, %s)
    ON DUPLICATE KEY UPDATE 
        job_title = VALUES(job_title),
        city = VALUES(city),
        salary_type = VALUES(salary_type),
        salary_min = VALUES(salary_min),
        salary_max = VALUES(salary_max)
"""

# cur.executemany(sql, rows), 第二個參數 rows 要放一個 list, 裡面每一項為一列的值
cur.executemany(sql_jobs, jobs.values.tolist())
con.commit()

sql_trend = """
    INSERT INTO trend (year, industry, job_cate, people, salary_month, salary_year)
    VALUES(%s, %s, %s, %s, %s, %s)
    ON DUPLICATE KEY UPDATE 
        people = VALUES(people),
        salary_month = VALUES(salary_month),
        salary_year = VALUES(salary_year)
"""

cur.executemany(sql_trend, trend.values.tolist())
con.commit()

# 重複時跳過，不更新，因為 skills 表兩個欄位都是 PK, 沒有可更新的欄位, 所以使用 INSERT IGNORE
sql_skills = """
    INSERT IGNORE INTO skills (job_id, skill_demand)
    VALUES(%s, %s)
"""

cur.executemany(sql_skills, skills.values.tolist())
con.commit()

con.close()