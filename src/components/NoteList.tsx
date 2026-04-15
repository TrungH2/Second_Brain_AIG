import { useNavigate } from 'react-router-dom';
import { FileText, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';
import NoteCard from './NoteCard';
import { useConfirm } from './ConfirmDialog';
import { useNotesStore } from '../store/useNotesStore';

interface NoteListProps {
  onAddNote: () => void;
}

export default function NoteList({ onAddNote }: NoteListProps) {
  const filteredNotes = useNotesStore((s) => s.filteredNotes);
  const deleteNote = useNotesStore((s) => s.deleteNote);
  const setSelectedTag = useNotesStore((s) => s.setSelectedTag);
  const selectedTag = useNotesStore((s) => s.selectedTag);
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();

  const notes = filteredNotes();

  const handleDelete = async (id: string) => {
    const yes = await confirm({
      title: 'Delete Note',
      message: 'This note will be permanently deleted. This action cannot be undone.',
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (yes) {
      await deleteNote(id);
      toast.success('Note deleted');
    }
  };

  return (
    <>
      {dialog}
      <div className="space-y-3">
        {selectedTag && (
          <div className="flex items-center gap-2 px-3 py-2 bg-accent/5 border border-accent/10 rounded-lg">
            <span className="text-text-secondary text-sm">Filtered by:</span>
            <span className="px-2 py-0.5 bg-accent/10 text-accent text-xs font-mono rounded">
              {selectedTag}
            </span>
            <button
              onClick={() => setSelectedTag(null)}
              className="text-text-muted hover:text-text-primary text-xs ml-auto"
            >
              Clear filter
            </button>
          </div>
        )}

        {notes.length > 0 ? (
          notes.map((note, index) => (
            <NoteCard
              key={note.id}
              note={note}
              index={index}
              onDelete={handleDelete}
              onClick={(id) => navigate(`/note/${id}`)}
              onTagClick={(tag) => setSelectedTag(tag)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mb-4">
              <Inbox className="w-8 h-8 text-text-muted" />
            </div>
            <h3 className="text-text-primary font-display text-xl font-semibold mb-2">No notes yet</h3>
            <p className="text-text-secondary text-sm mb-4 max-w-xs">
              Start by saving some content. It will be automatically summarized and tagged for you.
            </p>
            <button
              id="btn-add-first-note"
              onClick={onAddNote}
              className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-primary font-medium text-sm rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              Add Your First Note
            </button>
          </div>
        )}
      </div>
    </>
  );
}
