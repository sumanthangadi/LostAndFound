import { useState, useMemo, useEffect } from 'react';
import { CATEGORIES } from '../config/config.js';

const EMPTY_PANEL_FILTERS = {
  type: 'all',
  category: '',
  city: '',
  venue: '',
  status: 'all',
  dateFrom: '',
  dateTo: '',
  sort: 'newest',
};

export default function FilterBar({
  filters,
  onChange,
  onReset,
  cities,
  venuesByCity,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState({
    type: filters.type,
    category: filters.category,
    city: filters.city,
    venue: filters.venue,
    status: filters.status,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    sort: filters.sort,
  });

  // Sync draft when drawer opens or filters reset externally
  useEffect(() => {
    if (drawerOpen) {
      setDraft({
        type: filters.type,
        category: filters.category,
        city: filters.city,
        venue: filters.venue,
        status: filters.status,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        sort: filters.sort,
      });
    }
  }, [drawerOpen, filters]);

  const draftVenuesForCity = useMemo(() => {
    const key = (draft.city || '').trim().toLowerCase();
    return key ? venuesByCity[key] || [] : [];
  }, [draft.city, venuesByCity]);

  const activeFilterCount = [
    filters.type !== 'all',
    Boolean(filters.category),
    Boolean(filters.city),
    Boolean(filters.venue),
    filters.status !== 'all',
    Boolean(filters.dateFrom),
    Boolean(filters.dateTo),
    filters.sort !== 'newest',
  ].filter(Boolean).length;

  const updateDraft = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleApply = () => {
    onChange({ ...filters, ...draft });
    setDrawerOpen(false);
  };

  const handleClearPanel = () => {
    setDraft(EMPTY_PANEL_FILTERS);
    onReset();
    setDrawerOpen(false);
  };

  return (
    <section className="filter-shell" aria-label="Search and filter items">
      <div className="filter-top-row">
        <div className="search-box">
          <svg
            className="search-box-icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <label htmlFor="browse-search" className="sr-only">
            Search items by keyword, city, area, or spot
          </label>
          <input
            id="browse-search"
            type="search"
            className="input search-input"
            placeholder="Search title, description, city, area, or spot"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
          />
        </div>

        <button
          type="button"
          className={`btn btn-secondary filter-icon-btn ${activeFilterCount > 0 ? 'has-active' : ''}`}
          aria-expanded={drawerOpen}
          aria-controls="filter-drawer"
          aria-label={activeFilterCount > 0 ? `Filters (${activeFilterCount} active)` : 'Open filters'}
          title="Filters"
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="7" y1="12" x2="17" y2="12" />
            <line x1="10" y1="18" x2="14" y2="18" />
          </svg>
          {activeFilterCount > 0 ? (
            <span className="filter-active-badge" aria-hidden="true">
              {activeFilterCount}
            </span>
          ) : null}
        </button>
      </div>

      {drawerOpen ? (
        <div id="filter-drawer" className="glass-card filter-drawer open">
          <div className="filter-grid">
            {/* Type segmented toggle */}
            <div>
              <span className="field-label" id="filter-type-label">
                Type
              </span>
              <div className="type-segmented" role="group" aria-labelledby="filter-type-label">
                {[
                  { value: 'all', label: 'All' },
                  { value: 'lost', label: 'Lost' },
                  { value: 'found', label: 'Found' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`type-seg-btn ${draft.type === opt.value ? 'active' : ''}`}
                    aria-pressed={draft.type === opt.value}
                    onClick={() => updateDraft({ type: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="filter-category" className="field-label">
                Category
              </label>
              <select
                id="filter-category"
                className="select"
                value={draft.category}
                onChange={(e) => updateDraft({ category: e.target.value })}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* City */}
            <div>
              <label htmlFor="filter-city" className="field-label">
                City
              </label>
              <select
                id="filter-city"
                className="select"
                value={draft.city}
                onChange={(e) => updateDraft({ city: e.target.value, venue: '' })}
              >
                <option value="">All cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Area (scoped to selected draft city) */}
            <div>
              <label htmlFor="filter-venue" className="field-label">
                Area
              </label>
              <select
                id="filter-venue"
                className="select"
                value={draft.venue}
                disabled={!draft.city}
                onChange={(e) => updateDraft({ venue: e.target.value })}
              >
                <option value="">
                  {draft.city ? 'All areas in city' : 'Select a city first'}
                </option>
                {draftVenuesForCity.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="filter-status" className="field-label">
                Status
              </label>
              <select
                id="filter-status"
                className="select"
                value={draft.status}
                onChange={(e) => updateDraft({ status: e.target.value })}
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="recovered">Recovered</option>
              </select>
            </div>

            {/* Date from */}
            <div>
              <label htmlFor="filter-date-from" className="field-label">
                Date from
              </label>
              <input
                id="filter-date-from"
                type="date"
                className="input"
                value={draft.dateFrom}
                onChange={(e) => updateDraft({ dateFrom: e.target.value })}
              />
            </div>

            {/* Date to */}
            <div>
              <label htmlFor="filter-date-to" className="field-label">
                Date to
              </label>
              <input
                id="filter-date-to"
                type="date"
                className="input"
                value={draft.dateTo}
                onChange={(e) => updateDraft({ dateTo: e.target.value })}
              />
            </div>

            {/* Sort */}
            <div>
              <label htmlFor="filter-sort" className="field-label">
                Sort by
              </label>
              <select
                id="filter-sort"
                className="select"
                value={draft.sort}
                onChange={(e) => updateDraft({ sort: e.target.value })}
              >
                <option value="newest">Newest first</option>
                <option value="best-match">Best match potential</option>
              </select>
            </div>
          </div>

          <div className="filter-actions-row">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearPanel}>
              Clear
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleApply}>
              Apply
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
