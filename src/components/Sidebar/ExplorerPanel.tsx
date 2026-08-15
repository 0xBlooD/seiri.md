import { useEffect, useState } from "react";
import { useExplorer, DirEntry } from "../../hooks/useExplorer";

function ExplorerNode({
  entry,
  depth,
  expandedDirs,
  toggleDir,
  fetchDirectory
}: {
  entry: DirEntry;
  depth: number;
  expandedDirs: Set<string>;
  toggleDir: (path: string) => void;
  fetchDirectory: (path: string) => Promise<DirEntry[]>;
}) {
  const isExpanded = expandedDirs.has(entry.path);
  const [children, setChildren] = useState<DirEntry[]>([]);

  useEffect(() => {
    if (isExpanded && entry.entry_type === "directory" && children.length === 0) {
      fetchDirectory(entry.path).then(setChildren);
    }
  }, [isExpanded, entry, fetchDirectory, children.length]);

  const handleClick = () => {
    if (entry.entry_type === "directory") {
      toggleDir(entry.path);
    }
  };

  return (
    <div>
      <div
        className="explorer-item"
        style={{ paddingLeft: `calc(var(--spacing-2) + ${depth * 12}px)` }}
        onClick={handleClick}
      >
        <span style={{
          display: 'inline-block',
          width: '16px',
          marginRight: 'var(--spacing-1)',
          textAlign: 'center',
          color: entry.entry_type === "directory" ? 'var(--text-secondary)' : 'transparent'
        }}>
          {entry.entry_type === "directory" ? (isExpanded ? '▼' : '▶') : '📄'}
        </span>
        <span style={{
          fontWeight: entry.entry_type === "directory" ? 'bold' : 'normal',
          color: entry.entry_type === "directory" ? 'var(--text-primary)' : 'var(--text-secondary)'
        }}>
          {entry.name}
        </span>
      </div>
      {isExpanded && children.map(child => (
        <ExplorerNode
          key={child.path}
          entry={child}
          depth={depth + 1}
          expandedDirs={expandedDirs}
          toggleDir={toggleDir}
          fetchDirectory={fetchDirectory}
        />
      ))}
    </div>
  );
}

export function ExplorerPanel({ vaultRoot }: { vaultRoot: string }) {
  const { entries, expandedDirs, toggleDir, refresh, fetchDirectory } = useExplorer(vaultRoot);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="explorer-panel">
      {entries.map(entry => (
        <ExplorerNode
          key={entry.path}
          entry={entry}
          depth={0}
          expandedDirs={expandedDirs}
          toggleDir={toggleDir}
          fetchDirectory={fetchDirectory}
        />
      ))}
    </div>
  );
}
