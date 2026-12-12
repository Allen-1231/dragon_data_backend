import pandas as pd

# 用來將已轉為 str 的數字去除千分逗號，並轉為浮點數
def to_number(text):
    return float(text.replace(",", ""))

# pd.read_csv 的參數：header 決定哪一 row 是欄位名稱, skiprows 指定跳過哪幾 row (索引為從 0 開始)
# header=0: 第 1 row 為欄位名稱, header=None: 指定沒有欄位名稱, 欄位名稱自動變為 0, 1, 2...
def main():
    result = []
    for file_year in [111, 112, 113, 114]:
        raw = pd.read_csv(f"job_salary_{file_year}.csv", header=None, skiprows=3).astype(str)
        raw = raw.dropna(how="all")

        for col in [2, 3]:                      # 兩個行業
            industry = ["電腦程式設計、諮詢及相關服務業", "資訊服務業"][col - 2]

            for j in [0, 1]:                    # 兩種職業
                result.append({
                    "year": file_year + 1911,
                    "industry": industry,
                    "job_cate": raw.iloc[j, 1],
                    "people": to_number(raw.iloc[j, col]),
                    "salary_month": to_number(raw.iloc[2 + j, col]),
                    "salary_year": to_number(raw.iloc[4 + j, col]) * 10000
                })

    df = pd.DataFrame(result)

    # 修改兩種職業的文字
    df["job_cate"] = df["job_cate"].replace({
        "(250000) 資訊及通訊專業人員(含系統分析、程式設計、資料庫及網路專業人員)": "資訊專業人員",
        "(351090) 資訊管理及維護技術員": "資訊管理維護技術員"
    })

    # 配合資料庫資料格式，修改為 INT
    df["people"] = df["people"].astype(int)
    df["salary_month"] = df["salary_month"].astype(int)
    df["salary_year"] = df["salary_year"].astype(int)
    return df

if __name__ == "__main__":
    main()