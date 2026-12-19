import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFound() {
  useDocumentTitle('Page Not Found', 'The page you are looking for could not be found.');

  return (
    <div className="animate-in" style={{ maxWidth: 640, margin: '36px auto' }}>
      <h1 className="sr-only">Page not found</h1>
      <EmptyState
        title="404 — Page not found"
        description="The page you requested does not exist."
        action={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            <Link to="/" className="btn btn-primary">
              Go to Browse
            </Link>
            <Link to="/report" className="btn btn-secondary">
              Report an item
            </Link>
          </div>
        }
      />
    </div>
  );
}
