import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useLiveUpdates } from './useLiveUpdates';

// Maps backend topic names to our state keys
const TOPIC_TO_KEY = {
  overview: 'overview',
  models: 'models',
  daily_activity: 'dailyActivity',
  daily_tokens: 'dailyTokens',
  hourly: 'hourly',
  cost_over_time: 'costOverTime',
  sessions: 'sessions',
  projects: 'projects',
  account: 'overview',
  plugins: 'plugins',
  agents: 'agents',
  skills: 'skills',
  environment: 'environment',
  summary: 'summary',
  history: null,
};

export function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLiveUpdate = useCallback((topics, freshData) => {
    setData((prev) => {
      if (!prev) return prev;
      const updated = { ...prev };
      for (const topic of topics) {
        const key = TOPIC_TO_KEY[topic];
        if (key && freshData[topic] !== undefined) {
          updated[key] = freshData[topic];
        }
      }
      return updated;
    });
  }, []);

  const { status: liveStatus, lastChange } = useLiveUpdates(handleLiveUpdate);

  useEffect(() => {
    async function load() {
      try {
        const [overview, models, dailyActivity, dailyTokens, hourly, sessions, projects, costOverTime, plugins, agents, skills, environment, summary] =
          await Promise.all([
            api.overview(),
            api.models(),
            api.dailyActivity(),
            api.dailyTokens(),
            api.hourlyDistribution(),
            api.sessions(),
            api.projects(),
            api.costOverTime(),
            api.plugins(),
            api.agents(),
            api.skills(),
            api.environment(),
            api.summary(),
          ]);
        setData({ overview, models, dailyActivity, dailyTokens, hourly, sessions, projects, costOverTime, plugins, agents, skills, environment, summary });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { data, loading, error, liveStatus, lastChange };
}
