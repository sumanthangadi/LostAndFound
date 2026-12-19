import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function UserSwitcher() {
  const { users, currentUser, setCurrentUser, addUser } = useApp();
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleAddUser = (e) => {
    e.preventDefault();
    const cleaned = newName.trim();
    if (cleaned.length < 2 || cleaned.length > 30) {
      setError('Name must be between 2 and 30 characters.');
      return;
    }
    const isDuplicate = users.some((u) => u.toLowerCase() === cleaned.toLowerCase());
    if (isDuplicate) {
      setError('This user already exists.');
      return;
    }
    addUser(cleaned);
    setNewName('');
    setError('');
    setOpen(false);
  };

  return (
    <div className="user-switcher" ref={wrapRef}>
      <button
        type="button"
        className="user-switcher-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Viewing as ${currentUser || 'Guest'}. Switch user`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="user-switcher-label">Viewing as:</span>
        <span className="user-switcher-name">{currentUser || 'Guest'}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          style={{ opacity: 0.7, flexShrink: 0 }}
        >
          <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <div className="user-dropdown" role="menu" aria-label="Switch active user">
          <div className="user-dropdown-header">Switch user</div>
          {users.map((user) => {
            const active = user === currentUser;
            return (
              <button
                key={user}
                type="button"
                role="menuitem"
                className={`user-option ${active ? 'active' : ''}`}
                onClick={() => {
                  setCurrentUser(user);
                  setOpen(false);
                }}
              >
                <span>{user}</span>
                {active ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
              </button>
            );
          })}

          <div className="user-dropdown-divider" />

          <form className="add-user-form" onSubmit={handleAddUser} noValidate>
            <label htmlFor="add-user-input" className="field-label" style={{ fontSize: '0.78rem', margin: 0 }}>
              Add new user
            </label>
            <input
              id="add-user-input"
              type="text"
              className="input"
              style={{ minHeight: 38, fontSize: '0.86rem' }}
              placeholder="Type a name"
              maxLength={30}
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (error) setError('');
              }}
            />
            {error ? (
              <span className="field-error" style={{ marginTop: 0 }}>
                {error}
              </span>
            ) : null}
            <button type="submit" className="btn btn-primary btn-sm">
              Add and switch
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
