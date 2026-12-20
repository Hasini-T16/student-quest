import { useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BrainCircuit,
  Compass,
  Flame,
  Gamepad2,
  LayoutDashboard,
  Menu,
  Rocket,
  Search,
  ShieldCheck,
  Snowflake,
  Swords,
  UserCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { XPToastStack } from '@/components/XPToast';
import { ALL_ROADMAP_NODES, LEARNING_WORLDS } from '@/data/subjects';
import { useSupabaseStatus } from '@/hooks/useSupabaseStatus';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

const navGroups = [
  {
    label: 'Command Deck',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/worlds', label: 'Learning Worlds', icon: Compass, end: false },
      { to: '/arena', label: 'Game Arena', icon: Gamepad2, end: false },
    ],
  },
  {
    label: 'Train & Compete',
    items: [
      { to: '/revision', label: 'Smart Revision', icon: BrainCircuit, end: false },
      { to: '/missions', label: 'Real Missions', icon: Rocket, end: false },
      { to: '/competitions', label: 'Competitions', icon: Swords, end: false },
    ],
  },
  {
    label: 'Guild & Identity',
    items: [
      { to: '/community', label: 'Community Hub', icon: Users, end: false },
      { to: '/passport', label: 'Skill Passport', icon: ShieldCheck, end: false },
      { to: '/profile', label: 'Onboarding & Auth', icon: UserCheck, end: false },
    ],
  },
];

export function RootLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const { state, levelInfo, markAllNotificationsRead } = useQuestStore();
  const supabaseStatus = useSupabaseStatus();

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { id: string; label: string; category: string; to: string }[] = [];

    LEARNING_WORLDS.forEach((w) => {
      if (w.title.toLowerCase().includes(q) || w.tagline.toLowerCase().includes(q)) {
        results.push({ id: `w-${w.id}`, label: w.title, category: 'World', to: `/worlds/${w.id}` });
      }
    });
    ALL_ROADMAP_NODES.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.shortTitle.toLowerCase().includes(q)) {
        results.push({
          id: `n-${n.id}`,
          label: n.title,
          category: n.subjectTitle,
          to: `/worlds/${n.subjectId}`,
        });
      }
    });
    [
      { label: 'Quiz Rush', to: '/arena/quiz-rush' },
      { label: 'Logic Arena', to: '/arena/logic-arena' },
      { label: 'Syntax Sprint', to: '/arena/syntax-sprint' },
      { label: 'Pseudo Quest', to: '/arena/pseudo-quest' },
      { label: 'Smart Revision', to: '/revision' },
      { label: 'Real Missions', to: '/missions' },
      { label: 'Competitions & Squads', to: '/competitions' },
      { label: 'Community Hub', to: '/community' },
      { label: 'Skill Passport', to: '/passport' },
    ].forEach((m) => {
      if (m.label.toLowerCase().includes(q)) {
        results.push({ id: `m-${m.to}`, label: m.label, category: 'Arena', to: m.to });
      }
    });

    return results.slice(0, 6);
  }, [searchQuery]);

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const initials = state.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'ST';

  return (
    <div className="relative min-h-screen bg-cyber-grid text-slate-100">
      {/* Mobile backdrop */}
      {mobileMenuOpen ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-30 bg-[#040714]/80 backdrop-blur-xs lg:hidden"
        />
      ) : null}

      {/* Gaming Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-violet-500/18 bg-[#05091b]/95 backdrop-blur-xl transition-transform duration-200 lg:translate-x-0',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-17 items-center justify-between border-b border-violet-500/15 px-5">
          <NavLink to="/" onClick={closeMobileMenu}>
            <BrandLogo showTagline />
          </NavLink>
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close sidebar"
            onClick={closeMobileMenu}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3.5 py-4" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                {group.label}
              </p>
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                      isActive
                        ? 'border border-violet-500/40 bg-gradient-to-r from-violet-600/25 via-indigo-600/15 to-sky-500/10 text-white shadow-[0_0_20px_-8px_rgba(139,92,246,0.8)]'
                        : 'border border-transparent text-slate-400 hover:bg-slate-900/75 hover:text-slate-100',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors',
                          isActive
                            ? 'text-cyan-300'
                            : 'text-slate-500 group-hover:text-violet-300',
                        )}
                      />
                      <span className="truncate">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom mini player card */}
        <div className="border-t border-violet-500/15 p-3.5 space-y-2.5">
          <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-950/60 to-slate-950/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 text-xs font-extrabold text-white shadow-[0_0_16px_-3px_rgba(139,92,246,0.75)]">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {state.profile.name}
                  </p>
                  <p className="truncate text-[10px] font-medium text-violet-300">
                    LVL {levelInfo.level} · {levelInfo.title}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                {state.xp} XP
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400 transition-all duration-500"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
              <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP</span>
              <span className="inline-flex items-center gap-1">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    supabaseStatus.isConfigured ? 'bg-emerald-400' : 'bg-amber-400',
                  )}
                />
                {supabaseStatus.isConfigured ? 'Supabase' : 'Local Save'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-68">
        <header className="sticky top-0 z-20 flex h-17 items-center justify-between gap-3 border-b border-violet-500/15 bg-[#05091b]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-300 hover:bg-slate-800/80 hover:text-white lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <div className="hidden items-center gap-3 lg:flex">
              <div className="flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
                <Zap className="h-3.5 w-3.5 text-cyan-300" />
                <span>LVL {levelInfo.level}</span>
                <span className="text-slate-500">•</span>
                <span className="text-cyan-300">{state.xp.toLocaleString()} XP</span>
              </div>
              <div className="hidden xl:flex w-36 h-2 overflow-hidden rounded-full bg-slate-800/90 border border-slate-700/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400 transition-all duration-500"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Global Search */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search worlds, topics, modes..."
                aria-label="Global search"
                className="w-48 xl:w-60 rounded-xl border border-slate-800 bg-[#070c22] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
              />
              {searchQuery.trim() ? (
                <div className="absolute right-0 top-10 z-50 w-72 rounded-2xl border border-violet-500/35 bg-[#070c22]/98 p-2 shadow-2xl backdrop-blur-xl">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-slate-400">No matches found.</p>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          navigate(res.to);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-200 hover:bg-violet-500/20 cursor-pointer"
                      >
                        <span className="truncate font-semibold">{res.label}</span>
                        <span className="shrink-0 text-[10px] text-cyan-300">{res.category}</span>
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) markAllNotificationsRead();
                }}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-[#070c22] text-slate-300 hover:border-violet-400/50 hover:text-white cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 text-[9px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </button>
              {notifOpen ? (
                <div className="absolute right-0 top-11 z-50 w-72 sm:w-80 rounded-2xl border border-violet-500/35 bg-[#070c22]/98 p-3 shadow-2xl backdrop-blur-xl space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-white">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 space-y-1.5 overflow-y-auto">
                    {state.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (n.link) navigate(n.link);
                          setNotifOpen(false);
                        }}
                        className="w-full rounded-xl border border-slate-800/80 bg-slate-950/70 p-2.5 text-left hover:border-violet-400/50 cursor-pointer"
                      >
                        <p className="text-xs font-bold text-white">{n.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{n.detail}</p>
                        <p className="mt-1 text-[9px] text-slate-500">{n.time}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              <span>{state.streakDays}d</span>
              {state.streakFreezeActive ? (
                <Snowflake className="h-3.5 w-3.5 text-sky-300" aria-label="Streak freeze active" />
              ) : null}
            </div>

            <NavLink
              to="/profile"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/75 px-3 py-1 text-[11px] font-semibold text-slate-300 hover:border-violet-400/50 hover:text-white transition-colors"
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  supabaseStatus.isConfigured ? 'bg-emerald-400' : 'bg-amber-400',
                )}
              />
              {supabaseStatus.isConfigured ? 'Supabase Live' : 'Local Mode'}
            </NavLink>

            <NavLink
              to="/profile"
              className="flex h-9 items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/15 px-3 text-xs font-semibold text-white hover:bg-violet-500/25 transition-colors"
            >
              <span className="hidden sm:inline">{state.profile.onboarded ? 'Profile' : 'Setup Profile'}</span>
              <span className="sm:hidden">{initials}</span>
            </NavLink>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <XPToastStack />
    </div>
  );
}
