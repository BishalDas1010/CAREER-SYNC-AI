import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Lightbulb,
  SearchCheck,
} from 'lucide-react';
import { ATSAnalysisResult } from '../../types/analysis';

interface GapAnalysisSectionProps {
  result: ATSAnalysisResult;
}

export function GapAnalysisSection({ result }: GapAnalysisSectionProps) {
  const [keywordExpanded, setKeywordExpanded] = useState(true);
  const [experienceExpanded, setExperienceExpanded] = useState(true);

  return (
    <div className="stack-lg">
      {/* Keyword Gap Analysis */}
      <div className="card">
        <button
          type="button"
          onClick={() => setKeywordExpanded((prev) => !prev)}
          aria-expanded={keywordExpanded}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            border: 'none',
            background: 'transparent',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div>
            <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SearchCheck size={18} color="var(--primary)" />
              Keyword Gap Analysis
            </h3>
            <p className="section-sub tabular-nums" style={{ marginTop: 2 }}>
              {result.keywordGap.foundKeywords.length} of{' '}
              {result.keywordGap.requiredKeywords.length} required keywords detected (
              {result.keywordGap.coveragePercentage}% coverage)
            </p>
          </div>
          {keywordExpanded ? (
            <ChevronUp size={18} color="var(--text-muted)" />
          ) : (
            <ChevronDown size={18} color="var(--text-muted)" />
          )}
        </button>

        {keywordExpanded && (
          <div className="stack-md" style={{ marginTop: 18 }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  marginBottom: 6,
                }}
              >
                <span style={{ fontWeight: 600 }}>Keyword Coverage</span>
                <span className="mono-nums" style={{ fontWeight: 600, color: 'var(--primary)' }}>
                  {result.keywordGap.coveragePercentage}%
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${result.keywordGap.coveragePercentage}%` }}
                />
              </div>
            </div>

            <div className="two-col-grid">
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Keywords Found in Resume ({result.keywordGap.foundKeywords.length})
                </div>
                <div className="skills-wrap">
                  {result.keywordGap.foundKeywords.map((kw) => (
                    <span key={kw} className="skill-badge match">
                      <CheckCircle2 size={13} />
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Missing Keywords ({result.keywordGap.missingKeywords.length})
                </div>
                <div className="skills-wrap">
                  {result.keywordGap.missingKeywords.map((kw) => (
                    <span key={kw} className="skill-badge missing">
                      <AlertCircle size={13} />
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                paddingTop: 12,
                borderTop: '1px solid var(--border-hairline)',
                fontSize: 12.5,
                color: 'var(--text-muted)',
              }}
            >
              <strong style={{ color: 'var(--text-secondary)' }}>All required JD keywords:</strong>{' '}
              {result.keywordGap.requiredKeywords.join(' · ')}
            </div>
          </div>
        )}
      </div>

      {/* Experience Gap Analysis */}
      <div className="card">
        <button
          type="button"
          onClick={() => setExperienceExpanded((prev) => !prev)}
          aria-expanded={experienceExpanded}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            border: 'none',
            background: 'transparent',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div>
            <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={18} color="var(--accent)" />
              Experience Gap Analysis
            </h3>
            <p className="section-sub tabular-nums" style={{ marginTop: 2 }}>
              Relevant experience match: {result.experienceGap.relevantMatchPercentage}%
            </p>
          </div>
          {experienceExpanded ? (
            <ChevronUp size={18} color="var(--text-muted)" />
          ) : (
            <ChevronDown size={18} color="var(--text-muted)" />
          )}
        </button>

        {experienceExpanded && (
          <div className="stack-md" style={{ marginTop: 18 }}>
            <div className="two-col-grid">
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Required Experience</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 3 }}>
                  {result.experienceGap.requiredExperience}
                </div>
              </div>
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Resume Experience</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 3 }}>
                  {result.experienceGap.resumeExperience}
                </div>
              </div>
            </div>

            <div>
              {result.experienceGap.breakdown.map((item) => (
                <div className="list-row" key={item.area} style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.area}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {item.note}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div
                      className="mono-nums"
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        color:
                          item.status === 'matched'
                            ? 'var(--success)'
                            : item.status === 'partial'
                              ? 'var(--primary)'
                              : 'var(--warning)',
                      }}
                    >
                      {item.candidateLevel} / {item.requiredLevel}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {item.status === 'matched'
                        ? 'Aligned'
                        : item.status === 'partial'
                          ? 'Partial'
                          : 'Gap'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                Areas Where Experience Is Insufficient
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 5,
                }}
              >
                {result.experienceGap.insufficientAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Strengths & Improvement Suggestions */}
      <div className="two-col-grid">
        <div className="card stack-sm">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={17} color="var(--success)" />
            Resume Strengths
          </h3>
          <ul
            style={{
              margin: '6px 0 0',
              paddingLeft: 18,
              color: 'var(--text-secondary)',
              fontSize: 13.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {result.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="card stack-sm">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lightbulb size={17} color="var(--warning)" />
            Improvement Suggestions
          </h3>
          <ul
            style={{
              margin: '6px 0 0',
              paddingLeft: 18,
              color: 'var(--text-secondary)',
              fontSize: 13.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {result.improvementSuggestions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
