import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function NameModal() {
  const { needsNameModal, currentUser, setCurrentUser, users } = useApp();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!needsNameModal) return;
    setName('');
    setError('');
    const prevFocus = document.activeElement;
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && currentUser) {
        setCurrentUser(currentUser);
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
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [needsNameModal, currentUser, setCurrentUser]);

  if (!needsNameModal) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError('Please enter your name.');
      inputRef.current?.focus();
      return;
    }
    if (cleaned.length < 2 || cleaned.length > 30) {
      setError('Name must be between 2 and 30 characters.');
      return;
    }
    setCurrentUser(cleaned);
  };

  return (
    <div
      className="entry-screen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="name-modal-title"
    >
      <div className="entry-brand">
        <span className="brand-text-accent">Lost &amp; Found</span>
      </div>
      <div ref={dialogRef} className="entry-layout">
        <div className="entry-card">
          <h1 id="name-modal-title" className="entry-title">
            Enter your name
          </h1>

          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="visitor-name-input" className="sr-only">
              Enter your name
            </label>
            <input
              ref={inputRef}
              id="visitor-name-input"
              type="text"
              className={`input ${error ? 'has-error' : ''}`}
              placeholder="Type your name"
              value={name}
              maxLength={40}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'visitor-name-error' : undefined}
            />
            {error ? (
              <span id="visitor-name-error" className="field-error" role="alert">
                {error}
              </span>
            ) : null}

            <div style={{ marginTop: 14 }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Continue
              </button>
            </div>

            <div style={{ marginTop: 22 }}>
              <span className="field-hint" style={{ marginBottom: 8 }}>
                Or continue as:
              </span>
              <div className="entry-quick-users">
                {users.slice(0, 2).map((u) => (
                  <button
                    key={u}
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setCurrentUser(u)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        <div className="entry-media entry-media-mobile" aria-hidden="true">
          <img src="./girlhalf.png" alt="" className="entry-img entry-img-girl" />
          <img src="./boyhalf.png" alt="" className="entry-img entry-img-boy" />
        </div>

        <div className="entry-media entry-media-desktop" aria-hidden="true">
          <img src="./girl.png" alt="" className="entry-img entry-img-girl" />
          <img src="./boy.png" alt="" className="entry-img entry-img-boy" />
        </div>
      </div>
    </div>
  );
}
