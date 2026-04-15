// ═══════════════════════════════════════════
// Second Brain — TypeScript Types
// ═══════════════════════════════════════════

export type NoteType = 'text' | 'url' | 'pdf';

export interface Note {
  id: string;
  user_id: string;
  type: NoteType;
  title: string;
  raw_content: string;
  summary: string;
  tags: string[];
  source_url?: string | null;
  is_pinned?: boolean;
  folder?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  user_id?: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  referenced_notes?: string[]; // note IDs referenced in the response
}

export interface AISummaryResponse {
  title: string;
  summary: string;
  tags: string[];
}

export interface CaptureInput {
  type: NoteType;
  content: string;
  source_url?: string;
}

export interface UrlPreview {
  title: string;
  description: string;
  content: string;
  favicon?: string;
  url: string;
}

export interface User {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}
