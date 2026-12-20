import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { ServiceResult } from '@/types';

const NOT_CONFIGURED_ERROR =
  'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local before using authentication.';

/**
 * Returns the active Supabase session, or an explicit error if Supabase is unconfigured.
 * Never returns a mocked or synthetic authenticated user.
 */
export async function getCurrentSession(): Promise<ServiceResult<Session>> {
  if (!supabase) {
    return { data: null, error: NOT_CONFIGURED_ERROR };
  }

  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data.session, error: null };
}

export async function signOut(): Promise<ServiceResult<null>> {
  if (!supabase) {
    return { data: null, error: NOT_CONFIGURED_ERROR };
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    return { data: null, error: error.message };
  }

  return { data: null, error: null };
}
