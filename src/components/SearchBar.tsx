import { Search, Sparkles, ArrowDown, ArrowUp } from 'lucide-react';
import { useNotesStore } from '../store/useNotesStore';

interface SearchBarProps {
  onAskChat: (query: string) => void;
}

export default function SearchBar({ onAskChat }: SearchBarProps) {
  const searchQuery = useNotesStore((s) => s.searchQuery);
  const setSearchQuery = useNotesStore((s) => s.setSearchQuery);
  const sortBy = useNotesStore((s) => s.sortBy);
  const setSortBy = useNotesStore((s) => s.setSortBy);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      onAskChat(searchQuery);
    }
  };

  return (
    <div className="flex gap-2">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          id="search-notes"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search notes or press Enter to ask assistant..."
          className="w-full pl-10 pr-4 py-2.5 bg-surface border border-surface-border rounded-lg text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors outline-none"
        />
      </div>

      {searchQuery.trim() && (
        <button
          id="btn-ask-ai"
          onClick={() => onAskChat(searchQuery)}
          className="flex items-center gap-1.5 px-3 py-2 bg-accent/10 text-accent border border-accent/20 rounded-lg text-sm font-medium hover:bg-accent/20 transition-all shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Ask
        </button>
      )}

      <button
        id="btn-sort-notes"
        onClick={() => setSortBy(sortBy === 'newest' ? 'oldest' : 'newest')}
        className="flex items-center gap-1 px-3 py-2 bg-surface border border-surface-border rounded-lg text-text-secondary text-xs font-mono hover:text-text-primary hover:border-text-muted transition-all shrink-0"
        title={`Sort: ${sortBy === 'newest' ? 'Newest first' : 'Oldest first'}`}
      >
        {sortBy === 'newest' ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowUp className="w-3.5 h-3.5" />}
        {sortBy === 'newest' ? 'New' : 'Old'}
      </button>
    </div>
  );
}
