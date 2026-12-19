import { useApp } from '../context/AppContext.jsx';

export default function Footer() {
  const { resetDemoData } = useApp();

  const handleReset = () => {
    const confirmed = window.confirm('Clear all reports stored in this browser?');
    if (confirmed) {
      resetDemoData();
    }
  };

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-note">Data stored locally.</p>
        <div className="footer-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
            Clear all data
          </button>
        </div>
      </div>
    </footer>
  );
}
