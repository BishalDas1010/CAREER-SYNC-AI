import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { FinalAIRecommendation } from '../../types/analysis';

interface RecommendationCardProps {
  recommendation: FinalAIRecommendation;
  onOpenChat: () => void;
}

export function RecommendationCard({
  recommendation,
  onOpenChat,
}: RecommendationCardProps) {
  const isShortlisted = recommendation.verdict === 'Shortlisted';

  return (
    <div className="stack-lg">
      {/* Dedicated Verdict & Reasons Card */}
      <div className="card stack-md">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingBottom: 14,
            borderBottom: '1px solid var(--border-hairline)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: isShortlisted ? 'var(--success-soft)' : 'var(--error-soft)',
                color: isShortlisted ? 'var(--success)' : 'var(--error)',
                border: `1px solid ${
                  isShortlisted ? 'var(--success-border)' : 'var(--error-border)'
                }`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              {isShortlisted ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
            </div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                Final AI Recommendation
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
                <span
                  className={`verdict-tag ${
                    isShortlisted ? 'shortlisted' : 'not-shortlisted'
                  }`}
                >
                  {isShortlisted ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                  {recommendation.verdict}
                </span>
                <span
                  className="tabular-nums"
                  style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}
                >
                  Score: {recommendation.recommendationScore}%
                </span>
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-secondary" onClick={onOpenChat}>
            <Sparkles size={15} />
            Ask AI Follow-Up
          </button>
        </div>

        <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {recommendation.summary}
        </p>

        <div>
          <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
            Reasons Behind This Recommendation
          </h4>
          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              color: 'var(--text-secondary)',
              fontSize: 13.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {recommendation.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>

        <div className="two-col-grid" style={{ paddingTop: 4 }}>
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13.5,
                fontWeight: 700,
                color: 'var(--success)',
                marginBottom: 8,
              }}
            >
              <CheckCircle2 size={15} />
              Candidate Strengths
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                fontSize: 13,
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {recommendation.candidateStrengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13.5,
                fontWeight: 700,
                color: 'var(--warning)',
                marginBottom: 8,
              }}
            >
              <AlertTriangle size={15} />
              Areas Requiring Improvement
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                fontSize: 13,
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {recommendation.areasRequiringImprovement.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Upskill Plan & Alternative Roles */}
      <div className="two-col-grid">
        <div className="card stack-md">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={17} color="var(--primary)" />
                Upskill Plan
              </h3>
              <p className="section-sub">Prioritized learning roadmap to close ATS gaps</p>
            </div>
          </div>

          <div>
            {recommendation.upskillPlan.map((plan) => (
              <div className="list-row" key={plan.id} style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{plan.skill}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>·</span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color:
                          plan.priority === 'High'
                            ? 'var(--warning)'
                            : plan.priority === 'Medium'
                              ? 'var(--primary)'
                              : 'var(--text-muted)',
                      }}
                    >
                      {plan.priority} priority
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {plan.recommendedAction}
                  </p>
                  <div
                    className="tabular-nums"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      color: 'var(--text-muted)',
                      marginTop: 6,
                    }}
                  >
                    <Clock size={12} />
                    Est. {plan.estimatedDuration}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card stack-md">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Briefcase size={17} color="var(--accent)" />
                Alternative Role Suggestions
              </h3>
              <p className="section-sub">Roles aligned with your existing skills</p>
            </div>
          </div>

          <div>
            {recommendation.alternativeRoles.map((role) => (
              <div className="list-row" key={role.id} style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{role.title}</span>
                    <span
                      className="mono-nums"
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--success)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {role.matchPercentage}% match
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {role.reason}
                  </p>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                    Matching: {role.overlappingSkills.join(' · ')}
                  </div>
                </div>
                <ArrowUpRight size={16} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
