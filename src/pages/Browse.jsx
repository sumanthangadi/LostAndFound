import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { useMatchMap } from '../hooks/useMatches.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import FilterBar from '../components/FilterBar.jsx';
import ItemCard from '../components/ItemCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const INITIAL_FILTERS = {
  query: '',
  type: 'all',
  category: '',
  city: '',
  venue: '',
  status: 'all',
  dateFrom: '',
  dateTo: '',
  sort: 'newest',
};

export default function Browse() {
  useDocumentTitle(
    'Browse',
    'Search and filter reported lost and found items.'
  );

  const { items, knownCities, venuesByCity } = useApp();
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const matchMap = useMatchMap(items, items);

  const filteredItems = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const list = items.filter((item) => {
      if (filters.type !== 'all' && item.type !== filters.type) return false;
      if (filters.category && item.category !== filters.category) return false;
      if (filters.status !== 'all' && item.status !== filters.status) return false;
      if (filters.city && (item.city || '').toLowerCase() !== filters.city.toLowerCase()) {
        return false;
      }
      if (filters.venue && (item.venue || '').toLowerCase() !== filters.venue.toLowerCase()) {
        return false;
      }
      if (filters.dateFrom && (item.date || '') < filters.dateFrom) return false;
      if (filters.dateTo && (item.date || '') > filters.dateTo) return false;

      if (q) {
        const haystack = [item.title, item.description, item.city, item.venue, item.spot, item.brand, item.color]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (filters.sort === 'best-match') {
      sorted.sort((a, b) => {
        const topA = matchMap.get(a.id)?.[0]?.score || 0;
        const topB = matchMap.get(b.id)?.[0]?.score || 0;
        if (topB !== topA) return topB - topA;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
    } else {
      sorted.sort(
        (a, b) =>
          (b.createdAt || '').localeCompare(a.createdAt || '') ||
          (b.date || '').localeCompare(a.date || '')
      );
    }

    return sorted;
  }, [items, filters, matchMap]);

  return (
    <div>
      <h1 className="sr-only">Browse Lost and Found Reports</h1>

      <div className="hero-actions" style={{ justifyContent: 'flex-end', marginBottom: 16 }}>
        <Link to="/report" state={{ defaultType: 'lost' }} className="btn btn-primary">
          + Report Lost
        </Link>
        <Link to="/report" state={{ defaultType: 'found' }} className="btn btn-secondary">
          + Report Found
        </Link>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        cities={knownCities}
        venuesByCity={venuesByCity}
      />

      {filteredItems.length > 0 ? (
        <section aria-label="Reported items" className="items-grid">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              matchCount={matchMap.get(item.id)?.length || 0}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          title={items.length === 0 ? 'No reports yet' : 'No matching reports found'}
          description={
            items.length === 0 ? '' : 'Try adjusting your search or clearing filters.'
          }
          action={
            items.length === 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                <Link to="/report" state={{ defaultType: 'lost' }} className="btn btn-primary">
                  Report Lost
                </Link>
                <Link to="/report" state={{ defaultType: 'found' }} className="btn btn-secondary">
                  Report Found
                </Link>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setFilters(INITIAL_FILTERS)}
              >
                Clear filters
              </button>
            )
          }
        />
      )}
    </div>
  );
}
