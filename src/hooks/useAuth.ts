import { useState, useEffect, useCallback } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const PREVIEW_USER: SupabaseUser = {
  id: 'preview-user',
  email: 'preview@secondbrain.local',
  aud: 'authenticated',
  role: 'authenticated',
  created_at: new Date().toISOString(),
  app_metadata: {},
  user_metadata: { full_name: 'Preview User' },
} as SupabaseUser;

export function useAuth() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const isPreview = !isSupabaseConfigured;

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (isPreview) { setUser(PREVIEW_USER); return; }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, [isPreview]);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    if (isPreview) { setUser(PREVIEW_USER); return; }
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  }, [isPreview]);

  const signInWithGoogle = useCallback(async () => {
    if (isPreview) { setUser(PREVIEW_USER); return; }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
  }, [isPreview]);

  const signInAsPreview = useCallback(() => {
    setUser(PREVIEW_USER);
  }, []);

  const signOut = useCallback(async () => {
    if (isPreview) { setUser(null); return; }
    await supabase.auth.signOut();
    setUser(null);
  }, [isPreview]);

  return {
    user,
    loading,
    isPreview,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signInAsPreview,
    signOut,
  };
}
