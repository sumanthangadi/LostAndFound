import { Link } from 'react-router-dom';
import { CATEGORY_ICONS } from '../config/config.js';
import { formatDate, getContactHref } from '../lib/utils.js';
import MatchRing from './MatchRing.jsx';
import ScoreBreakdown from './ScoreBreakdown.jsx';

/**
 * Match result card shown on ReportResult and ItemDetail.
 * Displays match percentage ring, label, breakdown, and reporter contact details.
 */
export default function MatchCard({
  match,
  isNew = false,
  canRecover = false,
  onRecoverPair,
  defaultBreakdownOpen = false,
}) {
  const { item, score, meta, breakdown } = match;
  const contactHref = getContactHref(item.contact);
  const contactLabel = item.type === 'found' ? 'Finder contact' : 'Owner contact';
  const locationText = [item.city, item.venue, item.spot].filter(Boolean).join(', ');

  return (
    <article className={`match-card ${meta.key === 'strong' ? 'is-strong' : ''}`}>
      <div className="match-card-top">
        <MatchRing score={score} size={64} strokeWidth={6} />

        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            width="72"
            height="72"
            loading="lazy"
            className="match-card-thumb"
          />
        ) : (
          <div
            className="match-card-thumb"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)' }}
            aria-hidden="true"
          >
            {CATEGORY_ICONS[item.category] || 'ITEM'}
          </div>
        )}

        <div className="match-card-main">
          <div className="match-card-header-row" style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 600 }}>
            <span
              style={{
                color:
                  meta.key === 'strong'
                    ? 'var(--badge-found-text)'
                    : meta.key === 'possible'
                      ? '#8A6100'
                      : 'var(--muted)',
              }}
            >
              {meta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.type === 'lost' ? 'Lost' : 'Found'}</span>
            {isNew ? (
              <>
                <span aria-hidden="true">·</span>
                <span style={{ color: '#8A6100' }}>New</span>
              </>
            ) : null}
          </div>

          <h3 className="match-card-title">
            <Link to={`/item/${encodeURIComponent(item.id)}`}>{item.title}</Link>
          </h3>

          <div className="match-card-meta">
            <span>{locationText || '-'}</span>
            <span>{formatDate(item.date)}</span>
            <span>{item.ownerName}</span>
          </div>
        </div>
      </div>

      {item.description ? (
        <p className="muted" style={{ fontSize: '0.88rem', margin: 0 }}>
          {item.description}
        </p>
      ) : null}

      <div className="match-card-contact">
        <div>
          <span className="muted" style={{ fontSize: '0.76rem', display: 'block' }}>
            {contactLabel}
          </span>
          <strong style={{ wordBreak: 'break-word' }}>{item.contact}</strong>
        </div>

        <div className="match-card-actions">
          {contactHref ? (
            <a href={contactHref} className="btn btn-primary btn-sm">
              Contact {item.ownerName}
            </a>
          ) : null}
          <Link to={`/item/${encodeURIComponent(item.id)}`} className="btn btn-secondary btn-sm">
            View details
          </Link>
          {canRecover && onRecoverPair ? (
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => onRecoverPair(item.id)}
            >
              Mark both recovered
            </button>
          ) : null}
        </div>
      </div>

      <ScoreBreakdown breakdown={breakdown} defaultOpen={defaultBreakdownOpen} />
    </article>
  );
}
