export function IconToolbar() {
  return (
    <div style={{ display: 'flex', gap: 'var(--spacing-2)', padding: 'var(--spacing-2)' }}>
      <button style={{ background: 'var(--bg-elevated)', border: 'none', color: 'var(--text-primary)', padding: 'var(--spacing-1) var(--spacing-2)', borderRadius: '4px', cursor: 'pointer' }}>
        Explorer
      </button>
      <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', padding: 'var(--spacing-1) var(--spacing-2)', borderRadius: '4px', cursor: 'pointer' }}>
        Search
      </button>
    </div>
  );
}
