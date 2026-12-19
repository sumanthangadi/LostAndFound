import { useState, useEffect, useRef } from 'react';
import MatchRing from './MatchRing.jsx';

export default function RecoverModal({ open, item, matches = [], onConfirm, onClose }) {
  const [selectedId, setSelectedId] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setSelectedId(matches.length > 0 ? matches[0].item.id : '');
    const prevFocus = document.activeElement;

    const timer = setTimeout(() => {
      const btn = dialogRef.current?.querySelector('button, input');
      btn?.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [open, matches, onClose]);

  if (!open || !item) return null;

  const hasMatches = matches.length > 0;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recover-modal-title"
      >
        <h2 id="recover-modal-title" className="modal-title">
          {hasMatches ? 'Which item was it matched with?' : 'Mark item as recovered?'}
        </h2>
        <p className="modal-desc">
          {hasMatches
            ? `Select the matching report for "${item.title}" so both items are marked as recovered together.`
            : `Confirm that "${item.title}" has been returned or recovered. It will be removed from active matching.`}
        </p>

        {hasMatches ? (
          <div className="recover-option-list" role="radiogroup" aria-label="Matched item options">
            {matches.map(({ item: candidate, score }) => (
              <label
                key={candidate.id}
                className={`recover-option ${selectedId === candidate.id ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="matched-item"
                  checked={selectedId === candidate.id}
                  onChange={() => setSelectedId(candidate.id)}
                />
                <MatchRing score={score} size={42} strokeWidth={4} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{candidate.title}</div>
                  <div className="muted" style={{ fontSize: '0.78rem' }}>
                    {candidate.venue || candidate.city} · Posted by {candidate.ownerName}
                  </div>
                </div>
              </label>
            ))}

            <label className={`recover-option ${selectedId === '' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="matched-item"
                checked={selectedId === ''}
                onChange={() => setSelectedId('')}
              />
              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                None of these (recovered separately)
              </div>
            </label>
          </div>
        ) : null}

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onConfirm(selectedId || null)}
          >
            {selectedId ? 'Mark both recovered' : 'Mark as recovered'}
          </button>
        </div>
      </div>
    </div>
  );
}
