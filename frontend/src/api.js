const BASE = '/api';

async function fetchJson(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  overview: () => fetchJson('/overview'),
  account: () => fetchJson('/account'),
  models: () => fetchJson('/models'),
  dailyActivity: () => fetchJson('/daily-activity'),
  dailyTokens: () => fetchJson('/daily-tokens'),
  hourlyDistribution: () => fetchJson('/hourly-distribution'),
  sessions: () => fetchJson('/sessions'),
  projects: () => fetchJson('/projects'),
  history: (limit = 100) => fetchJson(`/history?limit=${limit}`),
  settings: () => fetchJson('/settings'),
  costOverTime: () => fetchJson('/cost-over-time'),
  plugins: () => fetchJson('/plugins'),
  agents: () => fetchJson('/agents'),
  skills: () => fetchJson('/skills'),
  environment: () => fetchJson('/environment'),
  summary: () => fetchJson('/summary'),
};
