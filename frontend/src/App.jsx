import { useState } from 'react';
import { useDashboard } from './hooks/useDashboard';
import Header from './components/Header';
import LiveIndicator from './components/LiveIndicator';
import StatsGrid from './components/StatsGrid';
import SummaryCards from './components/SummaryCards';
import ActivityChart from './components/ActivityChart';
import TokenChart from './components/TokenChart';
import CostChart from './components/CostChart';
import HourlyChart from './components/HourlyChart';
import ModelTable from './components/ModelTable';
import ProjectList from './components/ProjectList';
import AccountCard from './components/AccountCard';
import CacheEfficiency from './components/CacheEfficiency';
import PluginList from './components/PluginList';
import AgentList from './components/AgentList';
import SkillList from './components/SkillList';
import EnvironmentCard from './components/EnvironmentCard';
import './App.css';

const TABS = ['Overview', 'Tokens & Cost', 'Sessions & Projects', 'Extensions', 'System', 'Account'];

function App() {
  const { data, loading, error, liveStatus, lastChange } = useDashboard();
  const [activeTab, setActiveTab] = useState('Overview');

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <span style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="error-banner">
          Failed to load data: {error}. Make sure the backend is running on port 8000.
        </div>
      </div>
    );
  }

  const { overview, models, dailyActivity, dailyTokens, hourly, sessions, projects, costOverTime, plugins, agents, skills, environment, summary } = data;

  return (
    <div className="dashboard">
      <Header account={overview.account} liveStatus={liveStatus} lastChange={lastChange} />

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && (
        <>
          <SummaryCards summary={summary} />
          <StatsGrid overview={overview} />
          <div className="charts-row">
            <ActivityChart data={dailyActivity} />
            <HourlyChart data={hourly} />
          </div>
          <div className="charts-row">
            <CostChart data={costOverTime} />
            <CacheEfficiency models={models} />
          </div>
          <ModelTable models={models} />
        </>
      )}

      {activeTab === 'Tokens & Cost' && (
        <>
          <StatsGrid overview={overview} tokenFocus />
          <div className="charts-row">
            <TokenChart data={dailyTokens} />
            <CostChart data={costOverTime} />
          </div>
          <ModelTable models={models} />
        </>
      )}

      {activeTab === 'Sessions & Projects' && (
        <>
          <div className="charts-row">
            <ActivityChart data={dailyActivity} />
            <HourlyChart data={hourly} />
          </div>
          <ProjectList projects={projects} />
        </>
      )}

      {activeTab === 'Extensions' && (
        <>
          <SummaryCards summary={summary} />
          <PluginList plugins={plugins} />
          <div className="charts-row">
            <AgentList agents={agents} />
            <SkillList skills={skills} />
          </div>
        </>
      )}

      {activeTab === 'System' && (
        <EnvironmentCard environment={environment} />
      )}

      {activeTab === 'Account' && (
        <AccountCard account={overview.account} overview={overview} />
      )}
    </div>
  );
}

export default App;
