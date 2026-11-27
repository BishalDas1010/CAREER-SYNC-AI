import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileSearch,
  MessageSquareText,
} from 'lucide-react';
import { CircularProgress } from '../components/common/CircularProgress';
import { GapAnalysisSection } from '../components/results/GapAnalysisSection';
import { RecommendationCard } from '../components/results/RecommendationCard';
import { ATSAnalysisResult } from '../types/analysis';
import { NavScreen } from '../types/navigation';

interface ResultsPageProps {
  result: ATSAnalysisResult;
  onNavigate: (screen: NavScreen) => void;
}

export function ResultsPage({ result, onNavigate }: ResultsPageProps) {
  const metricCards = [
    {
      label: 'ATS Match Score',
      value: `${result.metrics.atsMatchScore}%`,
      tone: result.metrics.atsMatchScore >= 75 ? 'var(--success)' : 'var(--warning)',
    },
    {
      label: 'Matching Skills',
      value: `${result.metrics.matchingSkillsCount}`,
      tone: 'var(--success)',
    },
    {
      label: 'Missing Skills',
      value: `${result.metrics.missingSkillsCount}`,
      tone: 'var(--warning)',
    },
    {
      label: 'Keyword Coverage',
      value: `${result.metrics.keywordCoverage}%`,
      tone: 'var(--primary)',
    },
    {
      label: 'Experience Match',
      value: `${result.metrics.experienceMatch}%`,
      tone: 'var(--accent)',
    },
    {
      label: 'Resume Quality',
      value: `${result.metrics.resumeQuality}%`,
      tone: 'var(--success)',
    },
  ];

  return (
    <div className="stack-lg">
      {/* Header & Contextual Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            style={{
              border: 'none',
              background: 'transparent',
              padding: 0,
              color: 'var(--text-muted)',
              fontSize: 13,
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              cursor: 'pointer',
              marginBottom: 6,
            }}
          >
            <ArrowLeft size={14} />
            Back to History
          </button>
          <h1 style={{ fontSize: 'clamp(1.3rem, 2.2vw, 1.65rem)', fontWeight: 700 }}>
            {result.jobTitle}
          </h1>
          <div
            className="tabular-nums"
            style={{
              fontSize: 13,
              color: 'var(--text-muted)',
              marginTop: 3,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span>{result.companyName}</span>
            <span aria-hidden="true">·</span>
            <span>{result.resumeFileName}</span>
            <span aria-hidden="true">·</span>
            <span>{result.analyzedAt}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('analyzer')}
          >
            <FileSearch size={16} />
            New Scan
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('chat')}
          >
            <MessageSquareText size={16} />
            Ask AI Assistant
          </button>
        </div>
      </div>

      {/* ATS Match Score Hero Summary */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <CircularProgress value={result.metrics.atsMatchScore} size={138} strokeWidth={11} />
          <div style={{ flex: 1, minWidth: 230 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
              ATS Compatibility Score
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>
              {result.matchLabel}
            </h2>
            <p
              style={{
                fontSize: 14,
                color: 'var(--text-secondary)',
                marginTop: 6,
                maxWidth: '62ch',
              }}
            >
              {result.matchSummary}
            </p>
          </div>
        </div>
      </section>

      {/* 6 Analysis Metrics */}
      <section className="metrics-grid-6" aria-label="ATS analysis metrics">
        {metricCards.map((metric) => (
          <div className="card" key={metric.label} style={{ padding: 16 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 500 }}>
              {metric.label}
            </div>
            <div
              className="tabular-nums"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 24,
                fontWeight: 700,
                color: metric.tone,
                marginTop: 6,
              }}
            >
              {metric.value}
            </div>
          </div>
        ))}
      </section>

      {/* Matching & Missing Skills */}
      <section className="two-col-grid">
        <div className="card stack-md">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="section-title">Matching Skills</h3>
              <p className="section-sub">Skills verified in your resume</p>
            </div>
            <span className="mono-nums" style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>
              {result.matchingSkills.length} found
            </span>
          </div>

          <div className="skills-wrap">
            {result.matchingSkills.map((skill) => (
              <span key={skill} className="skill-badge match">
                <CheckCircle2 size={14} />
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="card stack-md">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="section-title">Missing Skills</h3>
              <p className="section-sub">Underrepresented or absent from resume</p>
            </div>
            <span className="mono-nums" style={{ fontSize: 13, fontWeight: 600, color: 'var(--warning)' }}>
              {result.missingSkills.length} gaps
            </span>
          </div>

          <div className="skills-wrap">
            {result.missingSkills.map((skill) => (
              <span key={skill} className="skill-badge missing">
                <AlertTriangle size={14} />
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Keyword & Experience Gap Analysis + Strengths & Suggestions */}
      <GapAnalysisSection result={result} />

      {/* Final AI Recommendation, Upskill Plan & Alternative Roles */}
      <RecommendationCard
        recommendation={result.recommendation}
        onOpenChat={() => onNavigate('chat')}
      />
    </div>
  );
}
