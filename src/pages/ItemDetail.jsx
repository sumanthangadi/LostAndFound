import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CATEGORY_ICONS } from '../config/config.js';
import { useApp } from '../context/AppContext.jsx';
import { useMatches } from '../hooks/useMatches.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate, getContactHref } from '../lib/utils.js';
import MatchCard from '../components/MatchCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import RecoverModal from '../components/RecoverModal.jsx';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, currentUser, isMatchSeen, markMatchesSeen, deleteItem, markRecovered } = useApp();
  const [recoverOpen, setRecoverOpen] = useState(false);

  const item = items.find((i) => i.id === id);
  const matches = useMatches(item, items);
  const linkedItem = item?.linkedItemId
    ? items.find((i) => i.id === item.linkedItemId)
    : null;

  const isOwner = Boolean(item && currentUser && item.ownerName === currentUser);
  const isRecovered = item?.status === 'recovered';

  useDocumentTitle(
    item ? `${item.type === 'lost' ? 'Lost' : 'Found'}: ${item.title}` : 'Item Details',
    item ? item.description : 'Inspect item details, contact info, and ranked potential matches.'
  );

  // Snapshot unseen match IDs on open, then mark them seen so the user can see which are new
  const [unseenIdsOnOpen, setUnseenIdsOnOpen] = useState(() => new Set());

  useEffect(() => {
    if (!item || !isOwner || matches.length === 0) return;
    const newlySeen = matches
      .filter((m) => !isMatchSeen(currentUser, item.id, m.item.id))
      .map((m) => m.item.id);
    if (newlySeen.length > 0) {
      setUnseenIdsOnOpen((prev) => new Set([...prev, ...newlySeen]));
      markMatchesSeen(currentUser, item.id, newlySeen);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id, isOwner, currentUser, matches.length]);

  if (!item) {
    return (
      <div className="animate-in">
        <EmptyState
          title="Item not found"
          description="This report does not exist or may have been deleted."
          action={
            <Link to="/" className="btn btn-primary">
              Back to Browse
            </Link>
          }
        />
      </div>
    );
  }

  const contactHref = getContactHref(item.contact);

  const handleDelete = () => {
    const confirmed = window.confirm(`Delete "${item.title}" permanently?`);
    if (!confirmed) return;
    deleteItem(item.id);
    navigate('/my-reports');
  };

  const handleRecoverConfirm = (matchedItemId) => {
    markRecovered(item.id, matchedItemId);
    setRecoverOpen(false);
  };

  return (
    <div className="animate-in">
      <Link to="/" className="detail-back">
        ← Back to Browse
      </Link>

      <div className="detail-grid">
        <div className="detail-media-card">
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              width="640"
              height="480"
              className="detail-img"
            />
          ) : (
            <div className="item-card-placeholder" style={{ fontSize: '0.95rem' }} aria-hidden="true">
              <span>{CATEGORY_ICONS[item.category] || 'ITEM'}</span>
              <span>No photo provided</span>
            </div>
          )}
        </div>

        <section className="glass-card detail-info-card" aria-label="Item information">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
              {item.type === 'lost' ? 'Lost' : 'Found'}
            </span>
            <span className={`badge ${isRecovered ? 'badge-recovered' : 'badge-accent'}`}>
              {isRecovered ? 'Recovered' : 'Active'}
            </span>
          </div>

          <div>
            <h1 className="page-title" style={{ marginBottom: 8 }}>
              {item.title}
            </h1>
            <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.6 }}>
              {item.description || 'No additional description provided.'}
            </p>
          </div>

          <div className="detail-meta-grid">
            <div className="detail-meta-box">
              <div className="detail-meta-label">Category</div>
              <div className="detail-meta-value">{item.category}</div>
            </div>
            <div className="detail-meta-box">
              <div className="detail-meta-label">Color</div>
              <div className="detail-meta-value">{item.color || 'Not specified'}</div>
            </div>
            <div className="detail-meta-box">
              <div className="detail-meta-label">Brand</div>
              <div className="detail-meta-value">{item.brand || 'Not specified'}</div>
            </div>
            <div className="detail-meta-box">
              <div className="detail-meta-label">Date {item.type === 'lost' ? 'lost' : 'found'}</div>
              <div className="detail-meta-value">{formatDate(item.date)}</div>
            </div>
            <div className="detail-meta-box">
              <div className="detail-meta-label">City</div>
              <div className="detail-meta-value">{item.city}</div>
            </div>
            <div className="detail-meta-box">
              <div className="detail-meta-label">Area</div>
              <div className="detail-meta-value">{item.venue}</div>
            </div>
            <div className="detail-meta-box" style={{ gridColumn: 'span 2' }}>
              <div className="detail-meta-label">Exact spot</div>
              <div className="detail-meta-value">{item.spot || 'Not specified'}</div>
            </div>
          </div>

          <div className="detail-contact-panel">
            <div className="detail-meta-label">
              Reported by {item.ownerName}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <strong style={{ wordBreak: 'break-word' }}>{item.contact}</strong>
              {contactHref ? (
                <a href={contactHref} className="btn btn-primary btn-sm">
                  Contact {item.ownerName}
                </a>
              ) : null}
            </div>
          </div>

          {isRecovered && linkedItem ? (
            <div className="detail-meta-box" style={{ borderColor: 'var(--recovered-border)' }}>
              <div className="detail-meta-label" style={{ color: 'var(--recovered-text)' }}>
                Linked recovered item
              </div>
              <div className="detail-meta-value">
                <Link to={`/item/${encodeURIComponent(linkedItem.id)}`} style={{ textDecoration: 'underline' }}>
                  {linkedItem.title}
                </Link>{' '}
                <span className="muted" style={{ fontWeight: 400 }}>
                  ({linkedItem.ownerName})
                </span>
              </div>
            </div>
          ) : null}

          {isOwner ? (
            <div className="detail-owner-actions">
              {!isRecovered ? (
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => setRecoverOpen(true)}
                >
                  Mark as recovered
                </button>
              ) : null}
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                Delete report
              </button>
            </div>
          ) : null}
        </section>
      </div>

      {/* Suggested Matches */}
      {!isRecovered ? (
        <section aria-label="Suggested matches">
          <h2 className="section-heading">
            Suggested matches
            <span className="badge badge-accent">{matches.length}</span>
          </h2>

          {matches.length > 0 ? (
            <div className="matches-stack">
              {matches.map((match) => (
                <MatchCard
                  key={match.item.id}
                  match={match}
                  isNew={unseenIdsOnOpen.has(match.item.id)}
                  canRecover={isOwner}
                  onRecoverPair={(matchedId) => markRecovered(item.id, matchedId)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching reports yet"
              description={`Matches compare active opposite-type items in ${item.city} scoring 40% or higher.`}
            />
          )}
        </section>
      ) : null}

      <RecoverModal
        open={recoverOpen}
        item={item}
        matches={matches}
        onConfirm={handleRecoverConfirm}
        onClose={() => setRecoverOpen(false)}
      />
    </div>
  );
}
