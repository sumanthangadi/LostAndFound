import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useMatches } from '../hooks/useMatches.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import MatchCard from '../components/MatchCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function ReportResult() {
  const { id } = useParams();
  const { items, currentUser, markMatchesSeen } = useApp();

  const item = items.find((i) => i.id === id);
  const matches = useMatches(item, items);

  useDocumentTitle('Matches', 'Matching reports.');

  useEffect(() => {
    if (item && currentUser === item.ownerName && matches.length > 0) {
      markMatchesSeen(
        currentUser,
        item.id,
        matches.map((m) => m.item.id)
      );
    }
  }, [item, currentUser, matches, markMatchesSeen]);

  if (!item) {
    return (
      <div className="result-layout">
        <EmptyState
          title="Report not found"
          action={
            <Link to="/" className="btn btn-primary">
              Back to Browse
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="result-layout">
      <h1 className="page-title" style={{ marginBottom: 4 }}>
        Matches ({matches.length})
      </h1>

      {matches.length > 0 ? (
        <section aria-label="Matches" className="matches-stack">
          {matches.map((match, idx) => (
            <MatchCard key={match.item.id} match={match} defaultBreakdownOpen={idx === 0} />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No matches yet"
          action={
            <Link to="/" className="btn btn-primary">
              Back to Browse
            </Link>
          }
        />
      )}
    </div>
  );
}
