const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const env = {
  supabaseUrl: rawSupabaseUrl,
  supabaseAnonKey: rawSupabaseAnonKey,
  hasValidSupabaseUrl: isValidHttpUrl(rawSupabaseUrl),
  hasSupabaseAnonKey: rawSupabaseAnonKey.length > 0,
} as const;

/**
 * True only when both public Supabase client values are provided.
 * Note: Only public anon/publishable keys belong in frontend `VITE_` vars.
 * Never place a `service_role` or secret key in frontend code.
 */
export const isSupabaseConfigured: boolean =
  env.hasValidSupabaseUrl && env.hasSupabaseAnonKey;
