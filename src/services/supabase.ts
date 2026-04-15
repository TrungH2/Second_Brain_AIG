import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured =
  supabaseUrl.startsWith('https://') &&
  supabaseKey.length > 10 &&
  !supabaseUrl.includes('placeholder');

if (!isSupabaseConfigured) {
  console.warn('Supabase not configured — running in local-only mode.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder'
);
