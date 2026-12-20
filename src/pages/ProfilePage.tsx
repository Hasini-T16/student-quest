import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { CAREER_GOAL_OPTIONS, INTEREST_OPTIONS } from '@/data/communityData';
import { LEARNING_WORLDS } from '@/data/subjects';
import { useSupabaseStatus } from '@/hooks/useSupabaseStatus';
import { cn } from '@/lib/cn';
import { signOut } from '@/services/authService';
import {
  resetPasswordWithSupabase,
  signInWithSupabase,
  signUpWithSupabase,
} from '@/services/supabaseSync';
import { useQuestStore } from '@/store/useQuestStore';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'];

export function ProfilePage() {
  const { state, updateProfile, resetLocalProgress } = useQuestStore();
  const supabaseStatus = useSupabaseStatus();

  const [mode, setMode] = useState<'onboarding' | 'login'>('onboarding');
  const [name, setName] = useState(state.profile.name === 'Explorer' ? '' : state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState(state.profile.college);
  const [branch, setBranch] = useState(state.profile.branch);
  const [academicYear, setAcademicYear] = useState(state.profile.academicYear);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [subjects, setSubjects] = useState<string[]>(state.profile.subjects);
  const [careerGoals, setCareerGoals] = useState<string[]>(state.profile.careerGoals);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleOnboardingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const profileDraft = {
      name: name.trim() || 'Student',
      email: email.trim(),
      college: college.trim() || 'Engineering College',
      branch: branch.trim() || 'Computer Science',
      academicYear,
      interests,
      subjects: subjects.length > 0 ? subjects : ['dsa'],
      careerGoals: careerGoals.length > 0 ? careerGoals : ['Product Software Engineer'],
      onboarded: true,
    };

    if (supabaseStatus.isConfigured && password.length >= 6 && email.trim()) {
      setSubmitting(true);
      const res = await signUpWithSupabase(email.trim(), password, profileDraft);
      setSubmitting(false);
      if (res.error) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }
      updateProfile(profileDraft, res.data?.id ?? null);
      setPassword('');
      setFeedback({
        type: 'ok',
        text: 'Account created via Supabase Auth and profile synced!',
      });
      return;
    }

    // Honest local personalization (never stores password or fakes Supabase auth!)
    updateProfile(profileDraft);
    setPassword('');
    setFeedback({
      type: 'ok',
      text: supabaseStatus.isConfigured
        ? 'Personalized profile saved locally. Provide email + 6+ char password to register with Supabase Auth.'
        : 'Personalized profile saved locally! Password authentication requires Supabase credentials in .env.local.',
    });
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!supabaseStatus.isConfigured) {
      setFeedback({
        type: 'error',
        text: 'Real login requires Supabase credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) in .env.local. No fake login is performed.',
      });
      return;
    }
    setSubmitting(true);
    const res = await signInWithSupabase(email.trim(), password);
    setSubmitting(false);
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    updateProfile({ email: email.trim() }, res.data?.id ?? null);
    setPassword('');
    setFeedback({ type: 'ok', text: 'Signed in via Supabase Auth!' });
  };

  const handleResetPassword = async () => {
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ type: 'error', text: 'Enter your email address first to send a password reset link.' });
      return;
    }
    if (!supabaseStatus.isConfigured) {
      setFeedback({
        type: 'error',
        text: 'Password reset requires Supabase credentials in .env.local. No email is sent in Local Mode.',
      });
      return;
    }
    setSubmitting(true);
    const res = await resetPasswordWithSupabase(email.trim());
    setSubmitting(false);
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setFeedback({ type: 'ok', text: 'Password reset email requested via Supabase Auth!' });
  };

  const handleLogout = async () => {
    if (supabaseStatus.isConfigured && state.supabaseUserId) {
      await signOut();
      updateProfile({}, null);
      setFeedback({ type: 'ok', text: 'Signed out from Supabase Auth.' });
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
            <span>Student Onboarding & Supabase Auth</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Your <span className="text-gradient-cyber">Account</span>
          </h1>
          <p className="text-sm text-slate-300">
            Personalize your college, branch, subjects, interests, and career goals. Connect
            Supabase via <code className="text-cyan-300">.env.local</code> to enable real password
            authentication and cloud sync.
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-800 bg-[#05091a] p-1">
          {(['onboarding', 'login'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setFeedback(null);
              }}
              className={cn(
                'rounded-lg px-4 py-2 text-xs font-bold capitalize cursor-pointer',
                mode === tab
                  ? 'bg-violet-500/25 text-white'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              {tab === 'onboarding' ? 'Onboarding / Register' : 'Sign In'}
            </button>
          ))}
        </div>
      </section>

      {/* Honest Supabase Connection Banner */}
      <div
        className={cn(
          'flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between',
          supabaseStatus.isConfigured
            ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-100'
            : 'border-amber-500/35 bg-amber-950/25 text-amber-100',
        )}
      >
        <div className="flex items-start gap-3">
          {supabaseStatus.isConfigured ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          )}
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-white">
              {supabaseStatus.isConfigured
                ? 'Supabase Live Connection Detected'
                : 'Local Progress Mode (Supabase Not Configured)'}
            </p>
            <p className="mt-0.5 text-slate-300">
              {supabaseStatus.isConfigured
                ? 'Sign Up and Sign In connect directly to your Supabase project.'
                : 'No fake authentication is performed and passwords are never stored locally. Copy .env.example to .env.local and run supabase/schema.sql to activate cloud auth.'}
            </p>
          </div>
        </div>
        {state.supabaseUserId ? (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        ) : null}
      </div>

      {feedback ? (
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold',
            feedback.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-200',
          )}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      ) : null}

      {mode === 'onboarding' ? (
        <form onSubmit={handleOnboardingSubmit} className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Full Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Arjun Mehta"
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Password {supabaseStatus.isConfigured ? '(min 6 chars)' : '(Supabase required)'}
              </label>
              <input
                type="password"
                disabled={!supabaseStatus.isConfigured}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  supabaseStatus.isConfigured ? '••••••••' : 'Configure .env.local first'
                }
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 disabled:opacity-50 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">College / University</label>
              <input
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="e.g., NIT Surathkal"
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Branch / Major</label>
              <input
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g., Computer Science"
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Academic Year</label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white focus:border-violet-400 focus:outline-none"
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-violet-300">
              Subjects to Focus On
            </label>
            <div className="flex flex-wrap gap-2">
              {LEARNING_WORLDS.map((w) => {
                const active = subjects.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => toggleItem(subjects, w.id, setSubjects)}
                    className={cn(
                      'rounded-xl border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer',
                      active
                        ? 'border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border-slate-800 bg-[#05091a] text-slate-400 hover:border-slate-600',
                    )}
                  >
                    {w.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-violet-300">
              Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => {
                const active = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(interests, item, setInterests)}
                    className={cn(
                      'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                      active
                        ? 'border-violet-400 bg-violet-500/25 text-white'
                        : 'border-slate-800 bg-[#05091a] text-slate-400 hover:border-slate-600',
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-violet-300">
              Career Goals
            </label>
            <div className="flex flex-wrap gap-2">
              {CAREER_GOAL_OPTIONS.map((goal) => {
                const active = careerGoals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleItem(careerGoals, goal, setCareerGoals)}
                    className={cn(
                      'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                      active
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-800 bg-[#05091a] text-slate-400 hover:border-slate-600',
                    )}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
            <button
              type="button"
              onClick={resetLocalProgress}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-400 hover:text-rose-300 hover:border-rose-500/40 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Local Data
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 px-6 py-3 text-xs font-extrabold text-white shadow-[0_0_24px_-6px_rgba(139,92,246,0.75)] disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              {submitting
                ? 'Saving...'
                : supabaseStatus.isConfigured && password.length >= 6
                  ? 'Register & Sync to Supabase'
                  : 'Save Profile & Personalize Dashboard'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleLoginSubmit} className="glass-panel mx-auto max-w-md rounded-3xl p-7 space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-white">Sign In with Supabase</h2>
            <p className="text-xs text-slate-400">
              Authenticates directly against your configured Supabase project.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
              className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 py-3 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleResetPassword}
            className="w-full rounded-xl border border-slate-800 bg-[#05091a] py-2 text-xs font-semibold text-violet-300 hover:border-violet-400/50 hover:text-white cursor-pointer"
          >
            Forgot password? Send Reset Link
          </button>
          <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            Zero hardcoded passwords. Schema ready in <code className="text-slate-200">supabase/schema.sql</code>.
          </p>
        </form>
      )}
    </div>
  );
}
