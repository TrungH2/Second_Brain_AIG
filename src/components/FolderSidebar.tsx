import { useState } from 'react';
import { Folder, FolderPlus, X, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNotesStore } from '../store/useNotesStore';

export default function FolderSidebar() {
  const notes = useNotesStore((s) => s.notes);
  const allFolders = useNotesStore((s) => s.allFolders);
  const selectedFolder = useNotesStore((s) => s.selectedFolder);
  const setSelectedFolder = useNotesStore((s) => s.setSelectedFolder);

  const [isAdding, setIsAdding] = useState(false);
  const [newFolder, setNewFolder] = useState('');

  const folders = allFolders();

  const handleAdd = () => {
    const name = newFolder.trim();
    if (!name) return;
    if (folders.includes(name)) {
      toast.error('Folder already exists');
      return;
    }
    setNewFolder('');
    setIsAdding(false);
    toast.success(`Folder "${name}" created — drag notes to organize`);
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 mb-2">
        <span className="text-xs font-mono text-text-muted uppercase tracking-wider">Folders</span>
        <button
          onClick={() => setIsAdding(true)}
          className="p-1 rounded hover:bg-surface text-text-muted hover:text-accent transition-colors"
          title="New folder"
        >
          <FolderPlus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* All Notes */}
      <button
        onClick={() => setSelectedFolder(null)}
        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
          !selectedFolder ? 'bg-accent/10 text-accent' : 'text-text-secondary hover:bg-surface hover:text-text-primary'
        }`}
      >
        <Inbox className="w-4 h-4" />
        <span className="flex-1 text-left">All Notes</span>
        <span className="text-xs text-text-muted font-mono">{notes.length}</span>
      </button>

      {/* Folders */}
      {folders.map((f) => {
        const count = notes.filter((n) => n.folder === f).length;
        return (
          <button
            key={f}
            onClick={() => setSelectedFolder(selectedFolder === f ? null : f)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
              selectedFolder === f ? 'bg-accent/10 text-accent' : 'text-text-secondary hover:bg-surface hover:text-text-primary'
            }`}
          >
            <Folder className="w-4 h-4" />
            <span className="flex-1 text-left truncate">{f}</span>
            <span className="text-xs text-text-muted font-mono">{count}</span>
          </button>
        );
      })}

      {/* Add Folder */}
      {isAdding && (
        <div className="flex items-center gap-1 px-2">
          <input
            type="text"
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') setIsAdding(false);
            }}
            placeholder="Folder name"
            maxLength={30}
            className="flex-1 px-2 py-1 bg-primary border border-surface-border rounded text-xs text-text-primary outline-none focus:border-accent"
            autoFocus
          />
          <button onClick={() => setIsAdding(false)} className="text-text-muted hover:text-text-primary">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
