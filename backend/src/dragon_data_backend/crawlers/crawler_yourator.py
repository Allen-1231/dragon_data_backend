import requests as req
import pandas as pd
import re
import time

# 從 API 返回的 JSON 數據中的提取所需的職缺資訊 (根據 payload 中的游標與頁數換頁，抓全部的頁)，並將其存儲在一個 list of dict 中
def get_job_data(url, keyword):
    params = {
        "pagination": "cursor",
        "sort": "most_related",
        "term[]": keyword,
    }
    response = req.get(url, params=params, timeout=10)
        
    if response.status_code != 200:
        print(f"請求失敗，狀態碼為：{response.status_code}")
        return
        
    data = response.json()
    payload = data["payload"]
    
    all_data = []
    for i in range(len(payload["jobs"])):
        job_id = payload["jobs"][i]["id"]
        job_title = payload["jobs"][i]["name"]
        salary = payload["jobs"][i]["salary"]
        skill_demand = payload["jobs"][i]["tags"]
        city = payload["jobs"][i]["location"]
        first_page = dict(job_id=job_id, job_title=job_title, salary=salary, skill_demand=skill_demand, city=city)
        all_data.append(first_page)   # 先把第一頁要抓的存進 all_data

    page_num = 1
    while True:
        print(f"關鍵字 {keyword} 的第 {page_num} 頁已抓取完成")           # 給點訊息，讓使用者可以在程式執行中知道跑到哪了
        page_num += 1
        if not payload["hasMore"]:
            break 
        params["cursor"] = payload["nextCursor"]      # 把游標放進參數
        time.sleep(3)                                 # 隔 3 秒再發送下一次請求
        
        response = req.get(url, params=params, timeout=10)
        data = response.json()
        payload = data["payload"]

        for i in range(len(payload["jobs"])):
            job_id = payload["jobs"][i]["id"]
            job_title = payload["jobs"][i]["name"]
            salary = payload["jobs"][i]["salary"]
            skill_demand = payload["jobs"][i]["tags"]
            city = payload["jobs"][i]["location"]              
            one_page = dict(job_id=job_id, job_title=job_title, salary=salary, skill_demand=skill_demand, city=city)
            all_data.append(one_page)

    return all_data

# 處理薪資欄位，並返回最小值和最大值
def salary_handling(salary):
    text = "".join((salary or "").split()).replace(",", "")    # 將千分逗號去掉，並將空值轉為空字串
    if text.startswith("面議"):      # 若薪資文字以面議開頭，回傳 (type, min, max) = ("面議", None, None)
        return "面議", None, None

    salary_type = None
    for word in ["月薪", "年薪", "時薪"]:
        if word in text:
            salary_type = word

    numbers = [int(n) for n in re.findall(r"\d+", text)]
    if salary_type is None or not numbers:
        return salary_type, None, None

    salary_min = numbers[0]
    salary_max = numbers[1] if len(numbers) > 1 else salary_min   # 這裡將若薪資為固定數字時，最大值等於最小值
    return salary_type, salary_min, salary_max

# 去掉多餘空白，空值轉 None
def clean_text(value):
    text = " ".join((value or "").split())
    return text or None

def main():
    url = "https://www.yourator.co/api/v4/jobs"
    keywords = ["Python", "Linux", "Cloud", "SQL", "API", "AI"]

    all_data = []
    for keyword in keywords:
        all_data_for_one_skill = get_job_data(url, keyword)
        all_data.extend(all_data_for_one_skill)       # 將每個技能的職缺資料 (list) 用 extend 合併到 all_data 中
        time.sleep(3)                                 # 各技能關鍵字請求間也隔 3 秒

    for job in all_data:
        job["salary_type"], job["salary_min"], job["salary_max"] = salary_handling(job["salary"])
        job["job_title"] = clean_text(job["job_title"])
        job["city"] = clean_text(job["city"])
    
    df = pd.DataFrame(all_data)
    # 選這兩個欄位轉換 (.astype) 為 Int64 型別，再回傳給原本的 DataFrame
    df[["salary_min", "salary_max"]] = df[["salary_min", "salary_max"]].astype("Int64")

    final_df = df.drop_duplicates(subset=["job_id"]).drop(columns=["salary"])

    # 給 job_id 加上前綴字串 "yourator"，以避免與其他來源的職缺 ID 重複
    # astype(str) 確保 job_id 為字串型別
    final_df["job_id"] = "yourator_" + final_df["job_id"].astype(str)

    # pandas 的 explode 會把「欄位裡的 list」拆解成多 row，其他欄位會跟著複製
    list_exploded = final_df.explode("skill_demand")
    skill_df = list_exploded[list_exploded["skill_demand"].isin(keywords)]

    jobs_df = final_df.drop(columns=["skill_demand"])
    return jobs_df, skill_df     # jobs_df 用以做 job 表, skill_df 用以做 skill 表 (skill_demand 拆解後)

if __name__ == "__main__":
    main()