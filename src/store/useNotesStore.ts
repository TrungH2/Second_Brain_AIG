import { create } from 'zustand';
import type { Note } from '../types';
import { supabase, isSupabaseConfigured } from '../services/supabase';

interface NotesState {
  notes: Note[];
  selectedTag: string | null;
  searchQuery: string;
  sortBy: 'newest' | 'oldest';
  selectedFolder: string | null;
  isLoading: boolean;
  error: string | null;

  fetchNotes: () => Promise<void>;
  addNote: (note: Note) => void;
  deleteNote: (id: string) => Promise<void>;
  updateNoteTags: (id: string, tags: string[]) => Promise<void>;
  updateNote: (id: string, updates: Partial<Pick<Note, 'title' | 'summary' | 'raw_content'>>) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  moveToFolder: (id: string, folder: string | null) => void;
  setSelectedTag: (tag: string | null) => void;
  setSearchQuery: (q: string) => void;
  setSortBy: (sort: 'newest' | 'oldest') => void;
  setSelectedFolder: (f: string | null) => void;
  filteredNotes: () => Note[];
  allTags: () => { tag: string; count: number }[];
  allFolders: () => string[];
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  selectedTag: null,
  searchQuery: '',
  sortBy: 'newest',
  selectedFolder: null,
  isLoading: false,
  error: null,

  fetchNotes: async () => {
    if (!isSupabaseConfigured) {
      set({ isLoading: false });
      return;
    }
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      set({ notes: data ?? [], isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  addNote: (note) => set((s) => ({ notes: [note, ...s.notes] })),

  deleteNote: async (id) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('notes').delete().eq('id', id);
      if (error) { set({ error: error.message }); return; }
    }
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
  },

  updateNoteTags: async (id, tags) => {
    const now = new Date().toISOString();
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('notes').update({ tags, updated_at: now }).eq('id', id);
      if (error) { set({ error: error.message }); return; }
    }
    set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, tags, updated_at: now } : n)) }));
  },

  updateNote: async (id, updates) => {
    const now = new Date().toISOString();
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('notes').update({ ...updates, updated_at: now }).eq('id', id);
      if (error) { set({ error: error.message }); return; }
    }
    set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, ...updates, updated_at: now } : n)) }));
  },

  togglePin: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    const newPinned = !note.is_pinned;
    // Pin state is local-only (DB column optional)
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, is_pinned: newPinned } : n)),
    }));
  },

  moveToFolder: (id, folder) => {
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, folder } : n)),
    }));
  },

  setSelectedTag: (tag) => set({ selectedTag: tag }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setSortBy: (sort) => set({ sortBy: sort }),
  setSelectedFolder: (f) => set({ selectedFolder: f }),

  filteredNotes: () => {
    const { notes, selectedTag, searchQuery, sortBy, selectedFolder } = get();
    let result = [...notes];

    // Pinned notes first
    result.sort((a, b) => {
      const ap = a.is_pinned ? 1 : 0;
      const bp = b.is_pinned ? 1 : 0;
      if (ap !== bp) return bp - ap;
      const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return sortBy === 'newest' ? diff : -diff;
    });

    if (selectedFolder) {
      result = result.filter((n) => n.folder === selectedFolder);
    }
    if (selectedTag) {
      result = result.filter((n) => n.tags.includes(selectedTag));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return result;
  },

  allTags: () => {
    const map = new Map<string, number>();
    get().notes.forEach((n) => n.tags.forEach((t) => map.set(t, (map.get(t) ?? 0) + 1)));
    return [...map.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  },

  allFolders: () => {
    const set2 = new Set<string>();
    get().notes.forEach((n) => {
      const f = n.folder;
      if (f) set2.add(f);
    });
    return [...set2].sort();
  },
}));
