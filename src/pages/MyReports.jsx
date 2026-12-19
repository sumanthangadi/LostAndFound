import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_ICONS } from '../config/config.js';
import { useApp } from '../context/AppContext.jsx';
import { useMatchMap } from '../hooks/useMatches.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate } from '../lib/utils.js';
import EmptyState from '../components/EmptyState.jsx';
import RecoverModal from '../components/RecoverModal.jsx';

export default function MyReports() {
  useDocumentTitle(
    'My Reports',
    'Manage your submitted lost and found reports, track new matches, and mark items as recovered.'
  );

  const { items, currentUser, isMatchSeen, deleteItem, markRecovered } = useApp();
  const [recoverTarget, setRecoverTarget] = useState(null);

  const myItems = useMemo(
    () =>
      items
        .filter((item) => currentUser && item.ownerName === currentUser)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    [items, currentUser]
  );

  const matchMap = useMatchMap(myItems, items);

  const activeRecoverMatches = recoverTarget ? matchMap.get(recoverTarget.id) || [] : [];

  const handleConfirmRecover = (matchedItemId) => {
    if (!recoverTarget) return;
    markRecovered(recoverTarget.id, matchedItemId);
    setRecoverTarget(null);
  };

  const handleDelete = (item) => {
    const ok = window.confirm(`Delete "${item.title}" permanently?`);
    if (ok) deleteItem(item.id);
  };

  return (
    <div className="animate-in">
      <div className="hero-bar">
        <div>
          <h1 className="page-title">My Reports</h1>
        </div>
        <Link to="/report" className="btn btn-primary">
          + New Report
        </Link>
      </div>

      {myItems.length > 0 ? (
        <section className="my-reports-list" aria-label="Your submitted reports">
          {myItems.map((item) => {
            const matches = matchMap.get(item.id) || [];
            const unseenCount = matches.filter(
              (m) => !isMatchSeen(currentUser, item.id, m.item.id)
            ).length;
            const isRecovered = item.status === 'recovered';

            return (
              <article key={item.id} className="glass-card my-report-row">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    width="112"
                    height="84"
                    loading="lazy"
                    className="my-report-thumb"
                  />
                ) : (
                  <div
                    className="my-report-thumb"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--muted)',
                    }}
                    aria-hidden="true"
                  >
                    {CATEGORY_ICONS[item.category] || 'ITEM'}
                  </div>
                )}

                <div className="my-report-info">
                  <div className="my-report-badges">
                    <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
                      {item.type === 'lost' ? 'Lost' : 'Found'}
                    </span>
                    {isRecovered ? (
                      <span className="badge badge-recovered">Recovered</span>
                    ) : (
                      <span className="badge badge-neutral">
                        {matches.length} {matches.length === 1 ? 'match' : 'matches'}
                      </span>
                    )}
                    {!isRecovered && unseenCount > 0 ? (
                      <span className="badge badge-new">
                        New ({unseenCount})
                      </span>
                    ) : null}
                  </div>

                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>
                    <Link to={`/item/${encodeURIComponent(item.id)}`}>{item.title}</Link>
                  </h2>

                  <div className="muted" style={{ fontSize: '0.84rem' }}>
                    {item.city}, {item.venue} · {formatDate(item.date)}
                  </div>
                </div>

                <div className="my-report-actions">
                  <Link
                    to={`/item/${encodeURIComponent(item.id)}`}
                    className="btn btn-secondary btn-sm"
                  >
                    {matches.length > 0 && !isRecovered ? 'Review matches' : 'View'}
                  </Link>
                  {!isRecovered ? (
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => setRecoverTarget(item)}
                    >
                      Mark recovered
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(item)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <EmptyState
          title={`No reports under "${currentUser || 'Guest'}" yet`}
          action={
            <Link to="/report" className="btn btn-primary">
              Report an item
            </Link>
          }
        />
      )}

      <RecoverModal
        open={Boolean(recoverTarget)}
        item={recoverTarget}
        matches={activeRecoverMatches}
        onConfirm={handleConfirmRecover}
        onClose={() => setRecoverTarget(null)}
      />
    </div>
  );
}
