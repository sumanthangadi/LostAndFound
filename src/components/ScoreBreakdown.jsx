import { useState, useId } from 'react';

const ROWS = [
  { key: 'category', label: 'Category' },
  { key: 'keywords', label: 'Keywords' },
  { key: 'color', label: 'Color' },
  { key: 'brand', label: 'Brand' },
  { key: 'location', label: 'Location' },
  { key: 'date', label: 'Date' },
];

export default function ScoreBreakdown({ breakdown, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  if (!breakdown) return null;

  return (
    <div className="breakdown-wrap">
      <button
        type="button"
        className="breakdown-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>
        <span>Why this matched</span>
      </button>

      {open ? (
        <div id={panelId} className="breakdown-panel">
          {ROWS.map(({ key, label }) => {
            const entry = breakdown[key];
            if (!entry) return null;
            const isExcluded = entry.max === 0;
            const pct = entry.max > 0 ? Math.min(100, (entry.earned / entry.max) * 100) : 0;
            return (
              <div key={key} className="breakdown-row">
                <div className="breakdown-row-head">
                  <span>{label}</span>
                  <span>
                    {isExcluded ? 'Not provided, not counted' : `${entry.earned} / ${entry.max}`}
                  </span>
                </div>
                <div className="breakdown-bar" aria-hidden="true">
                  <div className="breakdown-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="breakdown-note">{entry.note}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
