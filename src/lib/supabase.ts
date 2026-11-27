import { createClient, SupabaseClient } from '@supabase/supabase-js';

const normalizeUrl = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  // If user passed only the project ref (e.g. qyaulbrbkzgmleccyoal)
  return `https://${trimmed}.supabase.co`;
};

// Environment variables or runtime storage
const getEnvUrl = () => normalizeUrl(import.meta.env.VITE_SUPABASE_URL || localStorage.getItem('metalflow_supabase_url') || '');
const getEnvKey = () => (import.meta.env.VITE_SUPABASE_ANON_KEY || localStorage.getItem('metalflow_supabase_anon_key') || '').trim();

let supabaseInstance: SupabaseClient | null = null;

export const isSupabaseConfigured = (): boolean => {
  const url = getEnvUrl();
  const key = getEnvKey();
  return Boolean(url && key && url.includes('supabase.co') && key.length > 10);
};

export const getSupabase = (): SupabaseClient | null => {
  if (supabaseInstance) return supabaseInstance;

  const url = getEnvUrl();
  const key = getEnvKey();

  if (url && key && url.includes('supabase.co') && key.length > 10) {
    try {
      supabaseInstance = createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return supabaseInstance;
    } catch (e) {
      console.warn('Error initializing Supabase client:', e);
      return null;
    }
  }

  return null;
};

export const saveCustomSupabaseConfig = (url: string, anonKey: string) => {
  localStorage.setItem('metalflow_supabase_url', url.trim());
  localStorage.setItem('metalflow_supabase_anon_key', anonKey.trim());
  supabaseInstance = null; // Reset to recreate
  return getSupabase();
};

export const clearCustomSupabaseConfig = () => {
  localStorage.removeItem('metalflow_supabase_url');
  localStorage.removeItem('metalflow_supabase_anon_key');
  supabaseInstance = null;
};
