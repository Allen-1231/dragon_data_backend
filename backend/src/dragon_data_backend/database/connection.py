from dotenv import dotenv_values
import mysql.connector

config = dotenv_values(".env")

# 爬蟲寫入資料庫用
def get_write_connection():
    con = mysql.connector.connect(
        host=config["CONNECT_HOST"],
        port=int(config["CONNECT_PORT"]),
        user=config["CONNECT_USER"],
        password=config["CONNECT_PWD"],
        database=config["CONNECT_DATABASE"]
    )

    return con

# API 連線用
def get_api_connection():
    con = mysql.connector.connect(
        host=config["DB_HOST"],
        port=int(config["DB_PORT"]),
        user=config["DB_USER"],
        password=config["DB_PWD"],
        database=config["DB_DATABASE"]
    )

    return con