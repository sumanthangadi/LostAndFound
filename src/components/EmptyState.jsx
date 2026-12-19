export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h2 className="empty-state-title">{title}</h2>
      {description ? <p className="empty-state-desc">{description}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}
