import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext.jsx';

const AUTO_DISMISS_MS = 3500;
const EXIT_ANIMATION_MS = 200;
const MAX_VISIBLE_TOASTS = 3;

function ToastItem({ toast, onRemove }) {
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(AUTO_DISMISS_MS);
  const startedAtRef = useRef(Date.now());
  const exitTimerRef = useRef(null);

  const triggerDismiss = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    exitTimerRef.current = setTimeout(() => {
      onRemove(toast.id);
    }, EXIT_ANIMATION_MS);
  }, [exiting, onRemove, toast.id]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (paused || exiting) return;
    startedAtRef.current = Date.now();
    const timer = setTimeout(triggerDismiss, remainingRef.current);
    return () => {
      clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [paused, exiting, triggerDismiss]);

  return (
    <div
      className={`toast toast-${toast.tone || 'info'} ${exiting ? 'is-exiting' : ''}`}
      role={toast.tone === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="toast-body">
        {toast.tone !== 'error' ? (
          <span
            className={`toast-icon ${
              toast.tone === 'warning' ? 'toast-icon-warning' : 'toast-icon-success'
            }`}
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.14" />
              <path
                d="M7.5 12.5L10.5 15.5L16.5 9"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
        <span className="toast-message">{toast.message}</span>
      </div>
      <button
        type="button"
        className="toast-close"
        onClick={triggerDismiss}
        aria-label="Dismiss notification"
      >
        &times;
      </button>
    </div>
  );
}

export default function Toast() {
  const { toasts, removeToast } = useApp();
  const visibleToasts = toasts.slice(0, MAX_VISIBLE_TOASTS);

  return (
    <div className="toast-container" role="region" aria-label="Notifications" aria-live="polite">
      {visibleToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
}
