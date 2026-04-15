import { motion } from 'framer-motion';
import { Type, Link2, FileText, Trash2, ExternalLink, Clock, Pin } from 'lucide-react';
import { formatRelativeDate } from '../utils/formatDate';
import { useNotesStore } from '../store/useNotesStore';
import type { Note } from '../types';

interface NoteCardProps {
  note: Note;
  index: number;
  onDelete: (id: string) => void;
  onClick: (id: string) => void;
  onTagClick: (tag: string) => void;
}

const typeIcons = {
  text: <Type className="w-3.5 h-3.5" />,
  url: <Link2 className="w-3.5 h-3.5" />,
  pdf: <FileText className="w-3.5 h-3.5" />,
};

const typeLabels = { text: 'Text', url: 'URL', pdf: 'PDF' };

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-accent/20 text-accent rounded px-0.5">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function NoteCard({ note, index, onDelete, onClick, onTagClick }: NoteCardProps) {
  const searchQuery = useNotesStore((s) => s.searchQuery);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="group relative bg-surface border border-surface-border rounded-xl p-5 hover:border-accent/20 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300 cursor-pointer"
      onClick={() => onClick(note.id)}
      id={`note-card-${note.id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1 px-2 py-0.5 bg-primary rounded text-xs font-mono text-text-secondary shrink-0">
            {typeIcons[note.type]}
            {typeLabels[note.type]}
          </span>
          {(note as Record<string, unknown>).is_pinned && <Pin className="w-3.5 h-3.5 text-accent shrink-0" />}
          <h3 className="text-text-primary font-medium text-sm truncate">
            <Highlight text={note.title} query={searchQuery} />
          </h3>
        </div>
        <button
          id={`btn-delete-note-${note.id}`}
          onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-all shrink-0"
          title="Delete note"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Summary */}
      <p className="text-text-secondary text-sm leading-relaxed line-clamp-3 mb-3">
        <Highlight text={note.summary} query={searchQuery} />
      </p>

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {note.tags.map((tag) => (
            <button
              key={tag}
              onClick={(e) => { e.stopPropagation(); onTagClick(tag); }}
              className="px-2 py-0.5 bg-accent/10 text-accent text-xs font-mono rounded hover:bg-accent/20 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-text-muted text-xs">
          <Clock className="w-3 h-3" />
          {formatRelativeDate(note.created_at)}
        </span>
        {note.source_url && (
          <a
            href={note.source_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-accent/60 hover:text-accent text-xs transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Source
          </a>
        )}
      </div>
    </motion.div>
  );
}
