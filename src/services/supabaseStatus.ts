import { env, isSupabaseConfigured } from '@/lib/env';
import type { SupabaseStatusInfo } from '@/types';

/**
 * Reports local frontend configuration status for Supabase.
 * Does not claim a live database connection or perform synthetic health checks.
 */
export function getSupabaseStatus(): SupabaseStatusInfo {
  if (isSupabaseConfigured) {
    return {
      status: 'configured',
      hasUrl: true,
      hasAnonKey: true,
      message:
        'Supabase client environment variables are configured. Authentication and database queries are ready to be wired.',
    };
  }

  const missing: string[] = [];
  if (!env.hasValidSupabaseUrl) missing.push('VITE_SUPABASE_URL');
  if (!env.hasSupabaseAnonKey) missing.push('VITE_SUPABASE_ANON_KEY');

  return {
    status: 'unconfigured',
    hasUrl: env.hasValidSupabaseUrl,
    hasAnonKey: env.hasSupabaseAnonKey,
    message: `Supabase is not configured yet. Copy .env.example to .env.local and set: ${missing.join(', ')}.`,
  };
}
