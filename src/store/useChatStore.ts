import { create } from 'zustand';
import type { ChatMessage } from '../types';
import { supabase, isSupabaseConfigured } from '../services/supabase';

interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingContent: string;

  addMessage: (msg: ChatMessage) => void;
  setStreaming: (v: boolean) => void;
  appendStream: (chunk: string) => void;
  clearStream: () => void;
  clearChat: () => Promise<void>;
  loadHistory: () => Promise<void>;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isStreaming: false,
  streamingContent: '',

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setStreaming: (v) => set({ isStreaming: v }),
  appendStream: (chunk) => set((s) => ({ streamingContent: s.streamingContent + chunk })),
  clearStream: () => set({ streamingContent: '' }),

  clearChat: async () => {
    set({ messages: [], streamingContent: '' });
    if (!isSupabaseConfigured) return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) await supabase.from('chat_history').delete().eq('user_id', user.id);
    } catch (err) {
      console.error('Failed to clear chat:', err);
    }
  },

  loadHistory: async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from('chat_history')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(50);
      if (error) throw error;
      set({
        messages: (data ?? []).map((m) => ({
          id: m.id,
          user_id: m.user_id,
          role: m.role,
          content: m.content,
          created_at: m.created_at,
        })),
      });
    } catch (err) {
      console.error('Failed to load chat:', err);
    }
  },
}));
