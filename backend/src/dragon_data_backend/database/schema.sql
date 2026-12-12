-- 建立資料庫
CREATE DATABASE IF NOT EXISTS job_analysis
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 進入資料庫
USE job_analysis;
CREATE TABLE IF NOT EXISTS jobs (
    job_id VARCHAR(100) PRIMARY KEY,
    job_title VARCHAR(255),
    city VARCHAR(10),
    salary_type VARCHAR(10),
    salary_min INT,
    salary_max INT
);
CREATE TABLE IF NOT EXISTS skills (
    job_id VARCHAR(100),
    skill_demand VARCHAR(30),
    PRIMARY KEY (job_id, skill_demand),
    FOREIGN KEY (job_id) REFERENCES jobs (job_id)
);
CREATE TABLE IF NOT EXISTS trend (
    year INT,
    industry VARCHAR(50),
    job_cate VARCHAR(50),
    people INT,
    salary_month INT,
    salary_year INT,
    PRIMARY KEY (year, industry, job_cate)
);