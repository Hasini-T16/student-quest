import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '@/lib/env';

/**
 * Browser Supabase client instance.
 * Remains `null` until valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
 * values are supplied via `.env.local`. No mock client or fake connection is created.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
