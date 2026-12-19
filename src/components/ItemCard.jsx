import { Link } from 'react-router-dom';
import { formatDate } from '../lib/utils.js';

/**
 * Public item card. Intentionally hides contact details (shown only on ItemDetail & matches).
 */
export default function ItemCard({ item, matchCount = 0 }) {
  const isRecovered = item.status === 'recovered';
  const locationText = [item.city, item.venue].filter(Boolean).join(', ') || item.city || '-';

  return (
    <Link
      to={`/item/${encodeURIComponent(item.id)}`}
      className={`item-card ${isRecovered ? 'is-recovered' : ''}`}
      aria-label={`${item.type === 'lost' ? 'Lost' : 'Found'}: ${item.title} in ${locationText}`}
    >
      <div className="item-card-media">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            width="480"
            height="320"
            loading="lazy"
            className="item-card-img"
          />
        ) : (
          <div className="item-card-placeholder" aria-hidden="true">
            <span>{item.category}</span>
          </div>
        )}

        <div className="item-card-badges">
          <span className={`badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}`}>
            {item.type === 'lost' ? 'Lost' : 'Found'}
          </span>
          {isRecovered ? (
            <span className="badge badge-recovered">Recovered</span>
          ) : matchCount > 0 ? (
            <span className="badge badge-accent">
              {matchCount} {matchCount === 1 ? 'match' : 'matches'}
            </span>
          ) : null}
        </div>
      </div>

      <div className="item-card-body">
        <h3 className="item-card-title">{item.title}</h3>

        <div className="item-card-meta">
          <div className="item-card-location">
            <span>{locationText}</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <span className="badge badge-neutral">{item.category}</span>
            {item.color ? <span className="badge badge-neutral">{item.color}</span> : null}
          </div>
        </div>

        <div className="item-card-footer">
          <span>{formatDate(item.date)}</span>
          <span>By {item.ownerName}</span>
        </div>
      </div>
    </Link>
  );
}
