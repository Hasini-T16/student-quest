import { useMemo } from 'react';
import { isSupabaseConfigured } from '@/lib/env';
import { getSupabaseStatus } from '@/services/supabaseStatus';
import type { SupabaseStatusInfo } from '@/types';

export function useSupabaseStatus(): SupabaseStatusInfo & {
  isConfigured: boolean;
} {
  return useMemo(() => {
    const info = getSupabaseStatus();
    return {
      ...info,
      isConfigured: isSupabaseConfigured,
    };
  }, []);
}
