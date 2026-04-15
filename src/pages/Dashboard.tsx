import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Brain, LogOut, Tags, PanelRightClose, PanelRight, Sun, Moon, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useNotesStore } from '../store/useNotesStore';
import { useChatStore } from '../store/useChatStore';
import NoteList from '../components/NoteList';
import SearchBar from '../components/SearchBar';
import ChatPanel from '../components/ChatPanel';
import CaptureModal from '../components/CaptureModal';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import StatsBar from '../components/StatsBar';
import ExportImport from '../components/ExportImport';
import FolderSidebar from '../components/FolderSidebar';
import { useTheme } from '../hooks/useTheme';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const fetchNotes = useNotesStore((s) => s.fetchNotes);
  const notes = useNotesStore((s) => s.notes);
  const loadHistory = useChatStore((s) => s.loadHistory);
  const navigate = useNavigate();

  const [isCaptureOpen, setIsCaptureOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState<string | undefined>();
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    fetchNotes();
    loadHistory();
  }, [fetchNotes, loadHistory]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCaptureOpen(true);
      }
      if (e.key === '/' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setIsChatOpen((v) => !v);
      }
      if (e.key === '?' && !e.ctrlKey) {
        e.preventDefault();
        setShowShortcuts(true);
      }
      if (e.key === 'Escape') {
        setIsCaptureOpen(false);
        setShowShortcuts(false);
        setShowExport(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleAskChat = useCallback((query: string) => {
    setChatQuery(query);
    setIsChatOpen(true);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-primary/80 backdrop-blur-xl border-b border-surface-border">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Brain className="w-6 h-6 text-accent" />
            <h1 className="text-lg font-display font-semibold text-text-primary">Second Brain</h1>
          </div>

          <div className="flex items-center gap-1">
            <button
              id="btn-add-note"
              onClick={() => setIsCaptureOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-accent hover:bg-accent-hover text-primary font-medium text-sm rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Note
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-surface text-text-secondary hover:text-text-primary transition-colors" title="Toggle theme">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={() => setShowExport(true)} className="p-2 rounded-lg hover:bg-surface text-text-secondary hover:text-text-primary transition-colors" title="Export / Import">
              <Download className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/tags')} className="p-2 rounded-lg hover:bg-surface text-text-secondary hover:text-text-primary transition-colors" title="Browse Tags">
              <Tags className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`p-2 rounded-lg transition-colors ${isChatOpen ? 'bg-accent/10 text-accent' : 'hover:bg-surface text-text-secondary hover:text-text-primary'}`}
              title="Toggle Chat"
            >
              {isChatOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRight className="w-4 h-4" />}
            </button>
            <div className="w-px h-6 bg-surface-border mx-1" />
            <span className="text-text-muted text-xs font-mono hidden sm:block max-w-[160px] truncate">
              {user?.email}
            </span>
            <button onClick={handleSignOut} className="p-2 rounded-lg hover:bg-surface text-text-secondary hover:text-text-primary transition-colors" title="Sign Out">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="px-6 text-xs text-text-muted font-mono pb-2">
          Press <kbd className="px-1 py-0.5 bg-surface border border-surface-border rounded text-[10px]">Ctrl+K</kbd> to add a note
          {' · '}
          <kbd className="px-1 py-0.5 bg-surface border border-surface-border rounded text-[10px]">?</kbd> for shortcuts
        </div>
      </header>

      {/* Stats */}
      <StatsBar />

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">
        {/* Folder Sidebar */}
        <div className="w-48 shrink-0 border-r border-surface-border p-3 overflow-y-auto hidden lg:block">
          <FolderSidebar />
        </div>

        {/* Notes Column */}
        <div className={`flex-1 overflow-y-auto transition-all duration-300`}>
          <div className="max-w-3xl mx-auto px-6 py-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-text-secondary text-sm font-mono">{notes.length} notes</p>
            </div>
            <SearchBar onAskChat={handleAskChat} />
            <NoteList onAddNote={() => setIsCaptureOpen(true)} />
          </div>
        </div>

        {/* Chat Panel */}
        {isChatOpen && (
          <div className="w-[400px] shrink-0 border-l border-surface-border overflow-hidden">
            <ChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} initialQuery={chatQuery} />
          </div>
        )}
      </div>

      {/* Modals */}
      <CaptureModal isOpen={isCaptureOpen} onClose={() => setIsCaptureOpen(false)} />
      <KeyboardShortcuts isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      <ExportImport isOpen={showExport} onClose={() => setShowExport(false)} />
    </div>
  );
}
