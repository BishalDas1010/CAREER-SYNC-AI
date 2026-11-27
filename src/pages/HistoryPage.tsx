import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileSearch,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { HistoryAnalysisItem, VerdictStatus } from '../types/analysis';
import { NavScreen } from '../types/navigation';

interface HistoryPageProps {
  history: HistoryAnalysisItem[];
  onViewResults: (item: HistoryAnalysisItem) => void;
  onDeleteItem: (id: string) => void;
  onNavigate: (screen: NavScreen) => void;
}

type VerdictFilter = 'All' | VerdictStatus;
type SortOrder = 'newest' | 'score-desc';

export function HistoryPage({
  history,
  onViewResults,
  onDeleteItem,
  onNavigate,
}: HistoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [pendingDelete, setPendingDelete] = useState<HistoryAnalysisItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = history.filter((item) => {
      const matchesFilter = verdictFilter === 'All' || item.verdict === verdictFilter;
      const matchesQuery =
        !q ||
        item.jobTitle.toLowerCase().includes(q) ||
        item.companyName.toLowerCase().includes(q) ||
        item.resumeFileName.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });

    if (sortOrder === 'score-desc') {
      return [...list].sort((a, b) => b.atsScore - a.atsScore);
    }
    return list;
  }, [history, searchQuery, verdictFilter, sortOrder]);

  return (
    <div className="stack-lg">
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
          <h1 style={{ fontSize: 'clamp(1.35rem, 2.3vw, 1.7rem)', fontWeight: 700 }}>
            Resume Analysis History
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 3 }}>
            Review past ATS reports, compare scores, or revisit recommendations.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('analyzer')}
        >
          <FileSearch size={16} />
          Analyze New Resume
        </button>
      </div>

      {/* Search & Filtering Controls */}
      <div
        className="card"
        style={{
          padding: 16,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 200 }}>
          <Search
            size={16}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="search"
            className="input-control"
            placeholder="Search job title, company, or PDF..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 38 }}
            aria-label="Search resume analyses"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="segmented-control" role="tablist" aria-label="Filter by verdict">
            {(['All', 'Shortlisted', 'Not Shortlisted'] as VerdictFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={verdictFilter === tab}
                className={`segmented-btn${verdictFilter === tab ? ' active' : ''}`}
                onClick={() => setVerdictFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <select
            aria-label="Sort analyses"
            className="input-control"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            style={{ width: 'auto', minHeight: 40, padding: '6px 12px' }}
          >
            <option value="newest">Most Recent</option>
            <option value="score-desc">Highest ATS Score</option>
          </select>
        </div>
      </div>

      {/* Results List or Empty State */}
      {filteredItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>
            {history.length === 0 ? 'No saved analyses yet' : 'No matching analyses found'}
          </h3>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 6, marginBottom: 18 }}>
            {history.length === 0
              ? 'Run your first ATS resume check to track scores and skill gaps here.'
              : 'Try clearing your search term or switching the verdict filter.'}
          </p>
          {history.length === 0 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('analyzer')}
            >
              Analyze My Resume
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setVerdictFilter('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="stack-md">
          {filteredItems.map((item) => {
            const isShortlisted = item.verdict === 'Shortlisted';
            return (
              <div
                key={item.id}
                className="card"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div style={{ minWidth: 220, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: 15.5, fontWeight: 700 }}>{item.jobTitle}</h3>
                    <span
                      className={`verdict-tag ${
                        isShortlisted ? 'shortlisted' : 'not-shortlisted'
                      }`}
                    >
                      {isShortlisted ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                      {item.verdict}
                    </span>
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: 13,
                      color: 'var(--text-muted)',
                      marginTop: 5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {item.companyName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.resumeFileName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.analyzedDate}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right', paddingRight: 6 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>ATS Score</div>
                    <div
                      className="mono-nums"
                      style={{
                        fontSize: 18,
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
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onViewResults(item)}
                  >
                    <Eye size={15} />
                    View Results
                  </button>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setPendingDelete(item)}
                    aria-label={`Delete analysis for ${item.jobTitle}`}
                    title="Delete analysis"
                    style={{ color: 'var(--error)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(pendingDelete)}
        title="Delete Resume Analysis?"
        onClose={() => setPendingDelete(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPendingDelete(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ backgroundColor: 'var(--error)' }}
              onClick={() => {
                if (pendingDelete) {
                  onDeleteItem(pendingDelete.id);
                  setPendingDelete(null);
                }
              }}
            >
              Delete Analysis
            </button>
          </>
        }
      >
        <p>
          Remove the ATS report for <strong>{pendingDelete?.jobTitle}</strong> at{' '}
          <strong>{pendingDelete?.companyName}</strong>? This action removes it from your
          local workspace history.
        </p>
      </Modal>
    </div>
  );
}
