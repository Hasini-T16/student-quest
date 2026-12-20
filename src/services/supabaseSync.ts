import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { ServiceResult, StudentProfile } from '@/types';

const NOT_CONFIGURED_MSG =
  'Supabase is not configured. Copy .env.example to .env.local and add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable real accounts and cloud sync.';

export async function signUpWithSupabase(
  email: string,
  password: string,
  profile: StudentProfile,
): Promise<ServiceResult<User>> {
  if (!supabase) {
    return { data: null, error: NOT_CONFIGURED_MSG };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: profile.name,
        college: profile.college,
        branch: profile.branch,
        academic_year: profile.academicYear,
      },
    },
  });

  if (error) {
    return { data: null, error: error.message };
  }

  if (data.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      name: profile.name,
      email,
      college: profile.college,
      branch: profile.branch,
      academic_year: profile.academicYear,
      interests: profile.interests,
      subjects: profile.subjects,
      career_goals: profile.careerGoals,
    });
  }

  return { data: data.user, error: null };
}

export async function signInWithSupabase(
  email: string,
  password: string,
): Promise<ServiceResult<User>> {
  if (!supabase) {
    return { data: null, error: NOT_CONFIGURED_MSG };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data.user, error: null };
}

export async function resetPasswordWithSupabase(
  email: string,
): Promise<ServiceResult<null>> {
  if (!supabase) {
    return { data: null, error: NOT_CONFIGURED_MSG };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/profile`,
  });
  if (error) {
    return { data: null, error: error.message };
  }

  return { data: null, error: null };
}

export async function syncProgressToSupabase(
  userId: string,
  payload: {
    xp: number;
    streakDays: number;
    streakFreezes: number;
    completedNodeIds: string[];
  },
): Promise<ServiceResult<null>> {
  if (!supabase) {
    return { data: null, error: NOT_CONFIGURED_MSG };
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      xp: payload.xp,
      streak_days: payload.streakDays,
      streak_freezes: payload.streakFreezes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: null, error: null };
}
