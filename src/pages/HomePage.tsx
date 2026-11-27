import {
  Activity,
  ArrowRight,
  ChevronRight,
  FileSearch,
  Lightbulb,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { OverviewCards } from '../components/dashboard/OverviewCards';
import { HistoryAnalysisItem } from '../types/analysis';
import { NavScreen, UserProfileSettings } from '../types/navigation';

interface HomePageProps {
  profile: UserProfileSettings;
  history: HistoryAnalysisItem[];
  onNavigate: (screen: NavScreen) => void;
  onSelectHistoryItem: (item: HistoryAnalysisItem) => void;
}

export function HomePage({
  profile,
  history,
  onNavigate,
  onSelectHistoryItem,
}: HomePageProps) {
  const firstName = profile.name.split(' ')[0] || 'there';

  const recentActivity = [
    {
      id: 'act-1',
      title: 'ATS scan completed for LinearLabs Cloud',
      detail: '78% Good Match · 9 skills aligned',
      time: 'Today, 9:42 AM',
    },
    {
      id: 'act-2',
      title: 'Upskill roadmap generated',
      detail: 'Docker, AWS & CI/CD prioritized',
      time: 'Yesterday, 6:10 PM',
    },
    {
      id: 'act-3',
      title: 'Resume PDF parsed cleanly',
      detail: 'Elena_Chen_Resume_2026.pdf · 88% quality',
      time: 'Nov 24, 2026',
    },
  ];

  const careerInsights = [
    {
      title: 'Close 3 high-impact cloud gaps',
      description:
        'Adding containerization (Docker) and AWS deployment metrics can lift your Full-Stack ATS match from 78% into the 88%+ range.',
      actionLabel: 'Ask AI how to phrase it',
      target: 'chat' as NavScreen,
    },
    {
      title: 'Quantify API latency & impact',
      description:
        'Resumes with measurable outcomes in at least 60% of experience bullets receive significantly higher recruiter shortlist rates.',
      actionLabel: 'Run a new check',
      target: 'analyzer' as NavScreen,
    },
  ];

  return (
    <div className="stack-lg">
      {/* Greeting Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
              fontWeight: 600,
              color: 'var(--primary)',
              marginBottom: 4,
            }}
          >
            <Sparkles size={14} />
            Career-Sync-AI Workspace
          </div>
          <h1 style={{ fontSize: 'clamp(1.35rem, 2.4vw, 1.75rem)', fontWeight: 700 }}>
            Welcome back, {firstName}
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 2 }}>
            Track ATS compatibility, skill gaps, and role readiness in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          aria-label="Open profile settings"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            border: '1px solid var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: 12,
            padding: '6px 10px 6px 6px',
            cursor: 'pointer',
          }}
        >
          <Avatar name={profile.name} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
              {profile.name}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {profile.targetSeniority}
            </div>
          </div>
        </button>
      </div>

      {/* Prominent Hero Card */}
      <section className="hero-card" aria-label="Primary resume action">
        <div>
          <h2 className="hero-title">Your next career opportunity starts here.</h2>
          <p className="hero-subtitle">
            Analyze your resume, discover skill gaps, and improve your chances of getting
            shortlisted.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('analyzer')}
          >
            <FileSearch size={17} />
            Analyze My Resume
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('chat')}
          >
            AI Assistant
          </button>
        </div>
      </section>

      {/* Resume Analysis Overview */}
      <OverviewCards history={history} />

      {/* Recent Analyses + Activity & Insights */}
      <div className="split-dashboard">
        <div className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Recent Resume Analyses</h3>
              <p className="section-sub">Select an analysis to view full ATS breakdown</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('history')}
              style={{ minHeight: 36, padding: '6px 10px', fontSize: 13 }}
            >
              View all
              <ChevronRight size={15} />
            </button>
          </div>

          {history.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center' }}>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12 }}>
                No resume analyses yet. Upload your PDF resume and a job description to begin.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('analyzer')}
              >
                Analyze My Resume
              </button>
            </div>
          ) : (
            <div>
              {history.slice(0, 4).map((item) => {
                const isShortlisted = item.verdict === 'Shortlisted';
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="list-row-btn"
                    onClick={() => onSelectHistoryItem(item)}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 14,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.jobTitle}
                      </div>
                      <div
                        className="tabular-nums"
                        style={{
                          fontSize: 12.5,
                          color: 'var(--text-muted)',
                          marginTop: 2,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span>{item.companyName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.analyzedDate}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          style={{
                            color: isShortlisted ? 'var(--success)' : 'var(--error)',
                            fontWeight: 600,
                          }}
                        >
                          {item.verdict}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <span
                        className="mono-nums"
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color:
                            item.atsScore >= 80
                              ? 'var(--success)'
                              : item.atsScore >= 70
                                ? 'var(--primary)'
                                : 'var(--warning)',
                        }}
                      >
                        {item.atsScore}%
                      </span>
                      <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="stack-lg">
          {/* Career Improvement Insights */}
          <div className="card stack-md">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lightbulb size={17} color="var(--warning)" />
                Career Improvement Insights
              </h3>
            </div>

            <div className="stack-sm">
              {careerInsights.map((insight) => (
                <div
                  key={insight.title}
                  style={{
                    padding: 13,
                    borderRadius: 12,
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{insight.title}</div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {insight.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(insight.target)}
                    style={{
                      marginTop: 8,
                      padding: 0,
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--primary)',
                      fontSize: 12.5,
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                    }}
                  >
                    {insight.actionLabel}
                    <ArrowRight size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card">
            <div className="section-header">
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={17} color="var(--primary)" />
                Recent Activity
              </h3>
              <TrendingUp size={15} color="var(--text-muted)" />
            </div>

            <div>
              {recentActivity.map((act) => (
                <div className="list-row" key={act.id}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{act.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      {act.detail}
                    </div>
                  </div>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: 11.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}
                  >
                    {act.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
