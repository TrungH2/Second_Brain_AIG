import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileJson, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNotesStore } from '../store/useNotesStore';
import type { Note } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExportImport({ isOpen, onClose }: Props) {
  const notes = useNotesStore((s) => s.notes);
  const addNote = useNotesStore((s) => s.addNote);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportJSON = () => {
    const data = JSON.stringify(notes, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `second-brain-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${notes.length} notes`);
  };

  const exportMarkdown = () => {
    const md = notes
      .map(
        (n) =>
          `# ${n.title}\n\n**Type:** ${n.type} · **Tags:** ${n.tags.join(', ') || 'none'} · **Date:** ${new Date(n.created_at).toLocaleDateString()}\n\n## Summary\n${n.summary}\n\n## Content\n${n.raw_content}\n\n---\n`
      )
      .join('\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `second-brain-export-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${notes.length} notes as Markdown`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data)) throw new Error('Invalid format: expected an array of notes');

      let count = 0;
      for (const item of data) {
        if (!item.title || !item.raw_content) continue;
        const note: Note = {
          id: crypto.randomUUID(),
          user_id: 'preview-user',
          type: item.type || 'text',
          title: item.title,
          raw_content: item.raw_content,
          summary: item.summary || '',
          tags: item.tags || [],
          source_url: item.source_url || null,
          created_at: item.created_at || new Date().toISOString(),
          updated_at: item.updated_at || new Date().toISOString(),
        };
        addNote(note);
        count++;
      }
      toast.success(`Imported ${count} notes`);
      onClose();
    } catch (err) {
      toast.error(`Import failed: ${(err as Error).message}`);
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-[60] mx-4"
          >
            <div className="bg-surface border border-surface-border rounded-xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
                <h3 className="text-sm font-display font-semibold text-text-primary">Export / Import</h3>
                <button onClick={onClose} className="p-1 rounded-lg hover:bg-primary text-text-muted hover:text-text-primary transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-text-muted font-mono uppercase tracking-wider mb-2">Export</p>
                <button
                  onClick={exportJSON}
                  disabled={notes.length === 0}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary border border-surface-border rounded-lg hover:border-accent/20 transition-colors text-left disabled:opacity-40"
                >
                  <FileJson className="w-5 h-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">Export as JSON</p>
                    <p className="text-xs text-text-muted">Full data backup, re-importable</p>
                  </div>
                </button>
                <button
                  onClick={exportMarkdown}
                  disabled={notes.length === 0}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary border border-surface-border rounded-lg hover:border-accent/20 transition-colors text-left disabled:opacity-40"
                >
                  <FileText className="w-5 h-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium text-text-primary">Export as Markdown</p>
                    <p className="text-xs text-text-muted">Human-readable document</p>
                  </div>
                </button>

                <div className="h-px bg-surface-border my-2" />
                <p className="text-xs text-text-muted font-mono uppercase tracking-wider mb-2">Import</p>

                <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={importing}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary border border-surface-border rounded-lg hover:border-accent/20 transition-colors text-left disabled:opacity-40"
                >
                  {importing ? <Loader2 className="w-5 h-5 text-accent animate-spin" /> : <Upload className="w-5 h-5 text-accent" />}
                  <div>
                    <p className="text-sm font-medium text-text-primary">Import from JSON</p>
                    <p className="text-xs text-text-muted">Restore a previous backup</p>
                  </div>
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
