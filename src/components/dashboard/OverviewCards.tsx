import { Award, FileCheck2, TrendingUp } from 'lucide-react';
import { HistoryAnalysisItem } from '../../types/analysis';

interface OverviewCardsProps {
  history: HistoryAnalysisItem[];
}

export function OverviewCards({ history }: OverviewCardsProps) {
  const totalAnalyzed = history.length;
  const averageScore =
    totalAnalyzed > 0
      ? Math.round(
          history.reduce((sum, item) => sum + item.atsScore, 0) / totalAnalyzed,
        )
      : 0;
  const shortlistedCount = history.filter((item) => item.verdict === 'Shortlisted').length;

  const cards = [
    {
      label: 'Total Resumes Analyzed',
      value: `${totalAnalyzed}`,
      caption: 'Saved in local workspace',
      icon: FileCheck2,
      tint: 'var(--primary-soft)',
      color: 'var(--primary)',
    },
    {
      label: 'Average ATS Match Score',
      value: `${averageScore}%`,
      caption: averageScore >= 75 ? 'Above shortlist benchmark' : 'Room to optimize',
      icon: TrendingUp,
      tint: 'var(--accent-soft)',
      color: 'var(--accent)',
    },
    {
      label: 'Shortlisted Matches',
      value: `${shortlistedCount} / ${totalAnalyzed}`,
      caption: 'Passed ATS threshold',
      icon: Award,
      tint: 'var(--success-soft)',
      color: 'var(--success)',
    },
  ];

  return (
    <div className="kpi-grid-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div className="card" key={card.label} style={{ padding: 18 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>
                {card.label}
              </span>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: card.tint,
                  color: card.color,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
                aria-hidden="true"
              >
                <Icon size={17} />
              </span>
            </div>
            <div
              className="tabular-nums"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 26,
                fontWeight: 700,
                color: 'var(--text-primary)',
                lineHeight: 1.15,
              }}
            >
              {card.value}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
              {card.caption}
            </div>
          </div>
        );
      })}
    </div>
  );
}
