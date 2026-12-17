import os
from dotenv import load_dotenv
import mysql.connector

load_dotenv()   # 本機有 .env 就載入；Render 沒有 .env 也不會報錯

# 爬蟲寫入資料庫用
def get_write_connection():
    con = mysql.connector.connect(
        host=os.getenv("CONNECT_HOST"),
        port=int(os.getenv("CONNECT_PORT", "3306")),
        user=os.getenv("CONNECT_USER"),
        password=os.getenv("CONNECT_PWD"),
        database=os.getenv("CONNECT_DATABASE")
    )

    return con

# API 連線用
def get_api_connection():
    con = mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PWD"),
        database=os.getenv("DB_DATABASE")
    )

    return con