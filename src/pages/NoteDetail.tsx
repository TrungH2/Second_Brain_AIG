import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, ExternalLink, Trash2, Type, Link2, FileText, X, Plus, ChevronDown, ChevronUp, Pencil, Pin, PinOff, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNotesStore } from '../store/useNotesStore';
import { useConfirm } from '../components/ConfirmDialog';
import { formatDateTime } from '../utils/formatDate';
import type { Note } from '../types';

export default function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notes = useNotesStore((s) => s.notes);
  const deleteNote = useNotesStore((s) => s.deleteNote);
  const updateNoteTags = useNotesStore((s) => s.updateNoteTags);
  const updateNote = useNotesStore((s) => s.updateNote);
  const togglePin = useNotesStore((s) => s.togglePin);
  const { confirm, dialog } = useConfirm();

  const [note, setNote] = useState<Note | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    const found = notes.find((n) => n.id === id);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (found) setNote(found);
  }, [id, notes]);

  const startEditing = () => {
    if (!note) return;
    setEditTitle(note.title);
    setEditSummary(note.summary);
    setEditContent(note.raw_content);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const saveEditing = async () => {
    if (!note) return;
    if (!editTitle.trim()) { toast.error('Title cannot be empty'); return; }
    if (!editContent.trim()) { toast.error('Content cannot be empty'); return; }

    await updateNote(note.id, {
      title: editTitle.trim(),
      summary: editSummary.trim(),
      raw_content: editContent.trim(),
    });
    setNote({ ...note, title: editTitle.trim(), summary: editSummary.trim(), raw_content: editContent.trim() });
    setIsEditing(false);
    toast.success('Note updated');
  };

  const handleDelete = async () => {
    if (!note) return;
    const yes = await confirm({
      title: 'Delete Note',
      message: `"${note.title}" will be permanently deleted. This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (yes) {
      await deleteNote(note.id);
      toast.success('Note deleted');
      navigate('/dashboard');
    }
  };

  const handleTogglePin = async () => {
    if (!note) return;
    await togglePin(note.id);
    const newPinned = !note.is_pinned;
    setNote({ ...note, is_pinned: newPinned });
    toast.success(newPinned ? 'Note pinned' : 'Note unpinned');
  };

  const handleAddTag = async () => {
    if (!note || !newTag.trim()) return;
    const tag = newTag.trim().toLowerCase();
    if (note.tags.includes(tag)) { toast.error('Tag already exists'); return; }
    const updatedTags = [...note.tags, tag];
    await updateNoteTags(note.id, updatedTags);
    setNote({ ...note, tags: updatedTags });
    setNewTag('');
    setIsAddingTag(false);
    toast.success(`Tag "${tag}" added`);
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    if (!note) return;
    const updatedTags = note.tags.filter((t) => t !== tagToRemove);
    await updateNoteTags(note.id, updatedTags);
    setNote({ ...note, tags: updatedTags });
    toast.success('Tag removed');
  };

  if (!note) {
    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center gap-4">
        <p className="text-text-secondary text-lg">Note not found</p>
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 text-accent text-sm hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const typeIcons = { text: <Type className="w-4 h-4" />, url: <Link2 className="w-4 h-4" />, pdf: <FileText className="w-4 h-4" /> };
  const isPinned = note.is_pinned;

  return (
    <div className="min-h-screen bg-primary">
      {dialog}
      <div className="max-w-3xl mx-auto px-6 py-8">
        <button
          id="btn-back-dashboard"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary text-sm mb-6 group transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Dashboard
        </button>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="flex items-center gap-1 px-2 py-1 bg-surface rounded text-xs font-mono text-text-secondary">
                  {typeIcons[note.type]}
                  {note.type.toUpperCase()}
                </span>
                {isPinned && (
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-accent/10 text-accent text-xs rounded">
                    <Pin className="w-3 h-3" /> Pinned
                  </span>
                )}
                <span className="flex items-center gap-1 text-text-muted text-xs">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(note.created_at)}
                </span>
              </div>
              {isEditing ? (
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full text-2xl font-display font-semibold text-text-primary bg-transparent border-b-2 border-accent/30 focus:border-accent outline-none pb-1 transition-colors"
                  placeholder="Note title"
                  autoFocus
                />
              ) : (
                <h1 className="text-2xl font-display font-semibold text-text-primary">{note.title}</h1>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {isEditing ? (
                <>
                  <button onClick={saveEditing} className="p-2 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent transition-colors" title="Save changes">
                    <Save className="w-4 h-4" />
                  </button>
                  <button onClick={cancelEditing} className="p-2 rounded-lg hover:bg-surface text-text-muted hover:text-text-primary transition-colors" title="Cancel">
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={startEditing} className="p-2 rounded-lg hover:bg-surface text-text-muted hover:text-text-primary transition-colors" title="Edit note">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={handleTogglePin} className="p-2 rounded-lg hover:bg-surface text-text-muted hover:text-accent transition-colors" title={isPinned ? 'Unpin' : 'Pin'}>
                    {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                  </button>
                  <button onClick={handleDelete} className="p-2 rounded-lg hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-colors" title="Delete note">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Source URL */}
          {note.source_url && (
            <a href={note.source_url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-surface-border rounded-lg text-accent text-sm hover:border-accent/20 transition-colors">
              <ExternalLink className="w-4 h-4" />
              <span className="truncate font-mono text-xs">{note.source_url}</span>
            </a>
          )}

          {/* Tags */}
          <div className="space-y-2">
            <p className="text-xs font-mono text-text-muted uppercase tracking-wider">Tags</p>
            <div className="flex flex-wrap gap-2">
              {note.tags.map((tag) => (
                <span key={tag} className="group flex items-center gap-1 px-2.5 py-1 bg-accent/10 text-accent text-xs font-mono rounded">
                  {tag}
                  <button onClick={() => handleRemoveTag(tag)} className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all" title="Remove tag">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {isAddingTag ? (
                <div className="flex items-center gap-1">
                  <input type="text" value={newTag} onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); if (e.key === 'Escape') setIsAddingTag(false); }}
                    placeholder="tag name" maxLength={30}
                    className="px-2 py-1 bg-primary border border-surface-border rounded text-xs text-text-primary w-28 outline-none focus:border-accent transition-colors" autoFocus />
                  <button onClick={handleAddTag} className="text-accent text-xs hover:text-accent-light font-medium">Add</button>
                  <button onClick={() => { setIsAddingTag(false); setNewTag(''); }} className="text-text-muted text-xs hover:text-text-primary">Cancel</button>
                </div>
              ) : (
                <button onClick={() => setIsAddingTag(true)}
                  className="flex items-center gap-1 px-2 py-1 border border-dashed border-surface-border rounded text-text-muted text-xs hover:border-accent/30 hover:text-accent transition-colors">
                  <Plus className="w-3 h-3" /> Add tag
                </button>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-2">
            <p className="text-xs font-mono text-text-muted uppercase tracking-wider">Summary</p>
            {isEditing ? (
              <textarea value={editSummary} onChange={(e) => setEditSummary(e.target.value)} rows={4}
                className="w-full p-4 bg-surface border border-accent/20 rounded-xl text-text-primary text-sm outline-none focus:border-accent transition-colors resize-none leading-relaxed"
                placeholder="Edit summary..." />
            ) : (
              <div className="p-4 bg-surface border border-surface-border rounded-xl">
                <p className="text-text-primary text-sm leading-relaxed">{note.summary}</p>
              </div>
            )}
          </div>

          {/* Raw Content */}
          <div className="space-y-2">
            <button onClick={() => setShowRaw(!showRaw)}
              className="flex items-center gap-1.5 text-xs font-mono text-text-muted uppercase tracking-wider hover:text-text-secondary transition-colors">
              Raw Content
              {showRaw ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            {showRaw && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden">
                {isEditing ? (
                  <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={12}
                    className="w-full p-4 bg-primary border border-accent/20 rounded-xl text-text-secondary text-xs font-mono outline-none focus:border-accent transition-colors resize-none whitespace-pre-wrap leading-relaxed" />
                ) : (
                  <div className="p-4 bg-primary border border-surface-border rounded-xl overflow-auto max-h-96">
                    <pre className="text-text-secondary text-xs font-mono whitespace-pre-wrap leading-relaxed">{note.raw_content}</pre>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Related Notes */}
          {(() => {
            const related = notes
              .filter((n) => n.id !== note.id && n.tags.some((t) => note.tags.includes(t)))
              .slice(0, 5);
            if (!related.length) return null;
            return (
              <div className="space-y-2">
                <p className="text-xs font-mono text-text-muted uppercase tracking-wider">Related Notes</p>
                <div className="space-y-2">
                  {related.map((r) => (
                    <button key={r.id} onClick={() => navigate(`/note/${r.id}`)}
                      className="w-full flex items-start gap-3 px-4 py-3 bg-surface border border-surface-border rounded-lg hover:border-accent/20 transition-colors text-left">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-text-primary font-medium truncate">{r.title}</p>
                        <p className="text-xs text-text-muted mt-0.5 line-clamp-1">{r.summary}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {r.tags.filter((t) => note.tags.includes(t)).slice(0, 3).map((t) => (
                          <span key={t} className="px-1.5 py-0.5 bg-accent/10 text-accent text-[10px] font-mono rounded">{t}</span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </motion.div>
      </div>
    </div>
  );
}
