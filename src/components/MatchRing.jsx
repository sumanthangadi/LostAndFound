import { MATCH_THRESHOLDS } from '../config/config.js';

export default function MatchRing({ score, size = 64, strokeWidth = 6 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const tone =
    clamped >= MATCH_THRESHOLDS.strong
      ? 'strong'
      : clamped >= MATCH_THRESHOLDS.possible
        ? 'possible'
        : 'weak';

  return (
    <div
      className="match-ring"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${clamped}% match score`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="match-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className={`match-ring-progress tone-${tone}`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="match-ring-text" style={{ fontSize: size >= 60 ? '0.92rem' : '0.78rem' }}>
        {clamped}%
      </span>
    </div>
  );
}
