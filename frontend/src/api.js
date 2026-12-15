import { useEffect, useState } from 'react';

// 後端 FastAPI 位址；可在 frontend/.env.local 設定 VITE_API_BASE 覆寫
export const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://127.0.0.1:8000';

// 呼叫後端 API，回傳 body.data（所有 /api/job/* 路由都是 { status, count, data } 格式）
export async function fetchData(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const body = await res.json();
  return body.data;
}

// 依 path 取資料。path 改變時自動重抓；重抓期間保留上一份資料，避免畫面閃爍
export function useApi(path) {
  const [result, setResult] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    let alive = true;
    fetchData(path)
      .then((data) => alive && setResult({ path, data, error: null }))
      .catch((error) => alive && setResult({ path, data: null, error }));
    return () => {
      alive = false;
    };
  }, [path]);

  return {
    data: result.data,
    error: result.error,
    loading: result.path !== path,
  };
}

// 依前端篩選條件判斷單筆職缺是否符合（縣市、薪資類型、來源）
export function matchesJobFilters(job, filters = {}) {
  return (
    (!filters.city || job.city === filters.city) &&
    (!filters.stype || job.salary_type === filters.stype) &&
    (!filters.source || job.job_id?.startsWith(`${filters.source}_`))
  );
}