export function SidebarFooter({ vaultName, onOpenSettings }: { vaultName: string, onOpenSettings: () => void }) {
  return (
    <div style={{ padding: 'var(--spacing-2)' }}>
      <button
        onClick={onOpenSettings}
        style={{
          width: '100%',
          background: 'transparent',
          border: 'none',
          color: 'var(--text-secondary)',
          padding: 'var(--spacing-2)',
          textAlign: 'left',
          cursor: 'pointer',
          borderRadius: '4px'
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-elevated)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
      >
        {vaultName}
      </button>
    </div>
  );
}
