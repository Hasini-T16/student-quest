import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  Crown,
  Flame,
  Gift,
  Heart,
  Play,
  ScrollText,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { MasteryGauge } from '@/components/MasteryGauge';
import { WorldIcon } from '@/components/WorldIcon';
import {
  DAILY_MYSTERY_QUEST,
  INITIAL_FRIENDS_ACTIVITY,
  PEER_LEADERBOARD,
} from '@/data/communityData';
import { ALL_ROADMAP_NODES, LEARNING_WORLDS } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

const GAME_MODES = [
  {
    id: 'quiz-rush',
    to: '/arena/quiz-rush',
    title: 'Quiz Rush',
    tag: 'SPEED · MCQ',
    desc: 'Timed topic quizzes with streaks, explanations & live XP multipliers.',
    icon: Timer,
    gradient: 'from-violet-600/35 via-purple-600/20 to-slate-950/80',
    border: 'border-violet-500/35 hover:border-violet-400',
    iconBg: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  },
  {
    id: 'logic-arena',
    to: '/arena/logic-arena',
    title: 'Logic Arena',
    tag: 'REASONING',
    desc: 'Pitch your approach. Multiple valid algorithms evaluated & scored.',
    icon: Brain,
    gradient: 'from-sky-600/30 via-indigo-600/20 to-slate-950/80',
    border: 'border-sky-500/35 hover:border-sky-400',
    iconBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  {
    id: 'syntax-sprint',
    to: '/arena/syntax-sprint',
    title: 'Syntax Sprint',
    tag: 'CODE LIVE',
    desc: 'Write real JS, Python, Java or C++ syntax with instant evaluation.',
    icon: Code2,
    gradient: 'from-fuchsia-600/30 via-pink-600/15 to-slate-950/80',
    border: 'border-fuchsia-500/35 hover:border-fuchsia-400',
    iconBg: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
  },
  {
    id: 'pseudo-quest',
    to: '/arena/pseudo-quest',
    title: 'Pseudo Quest',
    tag: 'BLUEPRINT',
    desc: 'Craft structured pseudocode. Master flow control before coding.',
    icon: ScrollText,
    gradient: 'from-emerald-600/25 via-teal-600/15 to-slate-950/80',
    border: 'border-emerald-500/35 hover:border-emerald-400',
    iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
];

export function HomePage() {
  const {
    state,
    levelInfo,
    masteryPercent,
    completeDailyMystery,
    toggleStreakFreeze,
    toggleCheerActivity,
  } = useQuestStore();

  const [mysteryOpen, setMysteryOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [mysteryFeedback, setMysteryFeedback] = useState<'correct' | 'wrong' | null>(null);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const personalizedWorlds = useMemo(() => {
    const preferred = LEARNING_WORLDS.filter((w) => state.profile.subjects.includes(w.id));
    return preferred.length > 0 ? preferred : LEARNING_WORLDS.slice(0, 4);
  }, [state.profile.subjects]);

  const continueNode = useMemo(() => {
    const preferredIds = new Set(personalizedWorlds.map((w) => w.id));
    return (
      ALL_ROADMAP_NODES.find(
        (n) => preferredIds.has(n.subjectId) && !state.completedNodeIds.includes(n.id),
      ) ??
      ALL_ROADMAP_NODES.find((n) => !state.completedNodeIds.includes(n.id)) ??
      ALL_ROADMAP_NODES[0]
    );
  }, [personalizedWorlds, state.completedNodeIds]);

  const leaderboard = useMemo(() => {
    const combined = [
      ...PEER_LEADERBOARD,
      {
        id: 'current-user',
        name: `${state.profile.name} (You)`,
        college: state.profile.college,
        branch: state.profile.branch,
        xp: state.xp,
        streak: state.streakDays,
        level: levelInfo.level,
        isCurrentUser: true,
      },
    ];
    return combined.sort((a, b) => b.xp - a.xp);
  }, [levelInfo.level, state.profile, state.streakDays, state.xp]);

  const userRank = leaderboard.findIndex((e) => e.isCurrentUser) + 1;

  const handleMysterySubmit = () => {
    if (selectedOption === null) return;
    if (selectedOption === DAILY_MYSTERY_QUEST.answerIndex) {
      setMysteryFeedback('correct');
      completeDailyMystery(DAILY_MYSTERY_QUEST.xpReward);
    } else {
      setMysteryFeedback('wrong');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* HERO: Personalized Greeting + Large Semicircular Mastery Gauge + Core Stats */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        {/* Ambient neon glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Greeting & KPIs */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                <span>{state.profile.college} · {state.profile.branch}</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {greeting},{' '}
                <span className="text-gradient-cyber">{state.profile.name}</span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                Ready for your next quest? Push your mastery arc higher, battle through the
                four arena modes, and unlock badges across your personalized learning worlds.
              </p>
            </div>

            {/* 4 Key Stat Pills */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-violet-500/25 bg-[#080d22]/85 p-3.5">
                <div className="flex items-center justify-between text-violet-300">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    XP
                  </span>
                  <Zap className="h-4 w-4 text-cyan-300" />
                </div>
                <p className="mt-1.5 text-2xl font-extrabold text-white">
                  {state.xp.toLocaleString()}
                </p>
                <p className="text-[11px] text-slate-400">{levelInfo.nextLevelXp - levelInfo.currentLevelXp} to LVL {levelInfo.level + 1}</p>
              </div>

              <div className="rounded-2xl border border-indigo-500/25 bg-[#080d22]/85 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Level
                  </span>
                  <Crown className="h-4 w-4 text-violet-300" />
                </div>
                <p className="mt-1.5 text-2xl font-extrabold text-white">
                  {levelInfo.level}
                </p>
                <p className="truncate text-[11px] text-violet-300">{levelInfo.title}</p>
              </div>

              <div className="rounded-2xl border border-amber-500/25 bg-[#080d22]/85 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Streak
                  </span>
                  <Flame className="h-4 w-4 text-amber-400" />
                </div>
                <p className="mt-1.5 text-2xl font-extrabold text-white">
                  {state.streakDays}d
                </p>
                <button
                  type="button"
                  onClick={toggleStreakFreeze}
                  className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  <Snowflake className="h-3 w-3" />
                  {state.streakFreezeActive ? 'Shield ON' : `${state.streakFreezes} freezes`}
                </button>
              </div>

              <div className="rounded-2xl border border-emerald-500/25 bg-[#080d22]/85 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Badges
                  </span>
                  <Award className="h-4 w-4 text-emerald-300" />
                </div>
                <p className="mt-1.5 text-2xl font-extrabold text-white">
                  {state.unlockedAchievementIds.length}
                </p>
                <p className="text-[11px] text-slate-400">Rank #{userRank}</p>
              </div>
            </div>

            {/* Action row */}
            <div className="flex flex-wrap gap-3">
              <Link
                to={`/worlds/${continueNode.subjectId}`}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_25px_-5px_rgba(139,92,246,0.75)] hover:brightness-110 transition-all"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Resume Quest Path</span>
              </Link>
              <Link
                to="/arena"
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/35 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-100 hover:bg-violet-500/20 transition-colors"
              >
                <span>Enter Game Arena</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!state.profile.onboarded ? (
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors"
                >
                  <span>Personalize Profile</span>
                </Link>
              ) : null}
            </div>
          </div>

          {/* Right: LARGE SEMICIRCULAR MASTERY GAUGE */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-violet-500/20 bg-[#060b1d]/75 p-5 lg:col-span-5">
            <MasteryGauge
              percent={masteryPercent}
              level={levelInfo.level}
              rankTitle={levelInfo.title}
              completedNodes={state.completedNodeIds.length}
              totalNodes={ALL_ROADMAP_NODES.length}
            />
            <div className="mt-4 w-full space-y-1.5 px-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Next Level Progress</span>
                <span className="font-bold text-cyan-300">{levelInfo.progressPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400 transition-all duration-700"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTINUE LEARNING + DAILY MYSTERY QUEST */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Continue Learning */}
        <div className="glass-panel glass-panel-hover rounded-3xl p-6 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <Compass className="h-3 w-3" /> Continue Learning
              </span>
              <h2 className="text-xl font-bold text-white">{continueNode.title}</h2>
              <p className="text-sm text-slate-400">{continueNode.summary}</p>
            </div>
            <span className="shrink-0 rounded-xl border border-violet-500/35 bg-violet-500/15 px-3 py-1.5 text-xs font-extrabold text-cyan-300">
              +{continueNode.xpReward} XP
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="rounded-lg bg-slate-800/80 px-2.5 py-1 font-medium text-violet-300">
                {continueNode.subjectTitle}
              </span>
              <span className="capitalize rounded-lg bg-slate-800/80 px-2.5 py-1">
                {continueNode.difficulty}
              </span>
              <span>~{continueNode.estimatedMinutes} min</span>
            </div>
            <Link
              to={`/worlds/${continueNode.subjectId}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 px-4 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/30 transition-colors"
            >
              <span>Open Roadmap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Daily Mystery Quest */}
        <div
          className={cn(
            'relative overflow-hidden rounded-3xl border p-6 lg:col-span-5 flex flex-col justify-between gap-4 transition-all',
            state.dailyMysteryCompleted
              ? 'border-emerald-500/40 bg-gradient-to-br from-emerald-950/60 to-[#070d20]'
              : 'border-amber-400/40 bg-gradient-to-br from-amber-950/45 via-violet-950/40 to-[#070d20] shadow-[0_0_30px_-10px_rgba(245,158,11,0.35)]',
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/35 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Gift className="h-3 w-3" /> Daily Mystery Quest
              </span>
              <h2 className="text-lg font-bold text-white">{DAILY_MYSTERY_QUEST.title}</h2>
              <p className="text-xs leading-relaxed text-slate-300">
                {state.dailyMysteryCompleted
                  ? 'Solved today! Bonus streak and XP have been credited.'
                  : 'Crack today’s hidden engineering scenario to earn bonus XP and +1 Streak Day.'}
              </p>
            </div>
            <span className="shrink-0 rounded-xl bg-amber-500/20 px-2.5 py-1 text-xs font-extrabold text-gradient-gold border border-amber-400/30">
              +{DAILY_MYSTERY_QUEST.xpReward} XP
            </span>
          </div>
          <div>
            {state.dailyMysteryCompleted ? (
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Completed for today
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMysteryOpen(true);
                  setMysteryFeedback(null);
                  setSelectedOption(null);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_-6px_rgba(245,158,11,0.6)] hover:brightness-110 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Reveal & Solve Quest</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* FOUR PROMINENT GAMING MODES */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-300">
              Game Arena
            </p>
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              Choose Your Battle Mode
            </h2>
          </div>
          <Link
            to="/arena"
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
          >
            All modes & history <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {GAME_MODES.map((mode) => {
            const Icon = mode.icon;
            const plays = state.gameSessions.filter((s) => s.mode === mode.id).length;
            return (
              <Link
                key={mode.id}
                to={mode.to}
                className={cn(
                  'group relative overflow-hidden rounded-3xl border bg-gradient-to-br p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]',
                  mode.gradient,
                  mode.border,
                )}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-2xl border',
                      mode.iconBg,
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-950/60 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-300 border border-slate-700/70">
                    {mode.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                  {mode.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {mode.desc}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-400">{plays} {plays === 1 ? 'run' : 'runs'}</span>
                  <span className="inline-flex items-center gap-1 text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                    Launch <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PERSONALIZED LEARNING SUBJECTS */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
              Your Learning Worlds
            </p>
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              Interactive Subject Realms
            </h2>
          </div>
          <Link
            to="/worlds"
            className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
          >
            Browse all {LEARNING_WORLDS.length} worlds <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {personalizedWorlds.map((world) => {
            const done = world.nodes.filter((n) =>
              state.completedNodeIds.includes(n.id),
            ).length;
            const pct = Math.round((done / world.nodes.length) * 100);
            return (
              <Link
                key={world.id}
                to={`/worlds/${world.id}`}
                className="glass-panel glass-panel-hover rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${world.accentFrom}, ${world.accentTo})`,
                    }}
                  >
                    <WorldIcon name={world.iconName} className="h-5 w-5" />
                  </div>
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                      world.badgeColor,
                    )}
                  >
                    {pct}% Mastered
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{world.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{world.tagline}</p>
                </div>
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${world.accentFrom}, ${world.accentTo})`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {done}/{world.nodes.length} nodes cleared
                    </span>
                    <span className="text-violet-300 font-semibold">Open Roadmap →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BOTTOM TRIO: Friends Activity + Leaderboard Preview + Skill Passport Preview */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Friends Activity */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Friends’ Activity</h2>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-300">
                Sample
              </span>
            </div>
            <Link to="/community" className="text-xs font-semibold text-cyan-300 hover:underline">
              Challenge →
            </Link>
          </div>
          <div className="space-y-3">
            {INITIAL_FRIENDS_ACTIVITY.map((item) => {
              const cheered = state.cheeredActivityIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-2xl border border-slate-800/80 bg-[#060b1d]/75 p-3"
                >
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white',
                      item.color,
                    )}
                  >
                    {item.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-200">
                      <span className="font-bold text-white">{item.name}</span>{' '}
                      {item.action}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                      <span className="text-cyan-300 font-semibold">+{item.xpGain} XP</span>
                      <span>·</span>
                      <span>{item.timeAgo}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCheerActivity(item.id)}
                    aria-label={`Cheer ${item.name}`}
                    className={cn(
                      'rounded-lg p-1.5 transition-colors cursor-pointer',
                      cheered
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'text-slate-500 hover:bg-slate-800 hover:text-rose-300',
                    )}
                  >
                    <Heart className={cn('h-3.5 w-3.5', cheered && 'fill-current')} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leaderboard Preview */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-300" />
              <h2 className="text-base font-bold text-white">Leaderboard</h2>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-300">
                Sample
              </span>
            </div>
            <Link to="/competitions" className="text-xs font-semibold text-cyan-300 hover:underline">
              Full Arena →
            </Link>
          </div>
          <div className="space-y-2.5">
            {leaderboard.slice(0, 5).map((entry, idx) => (
              <div
                key={entry.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5',
                  entry.isCurrentUser
                    ? 'border-violet-400/50 bg-violet-500/15'
                    : 'border-slate-800/80 bg-[#060b1d]/75',
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold',
                      idx === 0
                        ? 'bg-amber-400/20 text-amber-300'
                        : idx === 1
                          ? 'bg-slate-300/20 text-slate-200'
                          : idx === 2
                            ? 'bg-orange-400/20 text-orange-300'
                            : 'bg-slate-800 text-slate-400',
                    )}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">
                      {entry.name}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      {entry.college} · LVL {entry.level}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-cyan-300">
                  {entry.xp.toLocaleString()} XP
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Skill Passport Preview */}
        <div className="relative overflow-hidden rounded-3xl border border-violet-400/35 bg-gradient-to-br from-violet-950/75 via-[#0a1029] to-sky-950/55 p-5 lg:col-span-4 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-cyan-300" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">
                Skill Passport
              </span>
            </div>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
              Active
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-lg font-extrabold text-white">{state.profile.name}</p>
            <p className="text-xs text-slate-300">
              {state.profile.branch} · {state.profile.academicYear} · {state.profile.college}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {state.profile.careerGoals.slice(0, 2).map((g) => (
                <span
                  key={g}
                  className="rounded-lg border border-violet-400/25 bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-200"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-700/60 bg-[#05091a]/75 p-3 text-center">
            <div>
              <p className="text-base font-extrabold text-white">{state.completedNodeIds.length}</p>
              <p className="text-[10px] text-slate-400">Nodes</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-white">{state.gameSessions.length}</p>
              <p className="text-[10px] text-slate-400">Battles</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-amber-300">
                {state.unlockedAchievementIds.length}
              </p>
              <p className="text-[10px] text-slate-400">Badges</p>
            </div>
          </div>

          <Link
            to="/passport"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 transition-colors"
          >
            <span>Open Full Skill Passport</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Daily Mystery Quest Modal */}
      {mysteryOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Daily Mystery Quest"
        >
          <div className="glass-panel relative w-full max-w-lg rounded-3xl border border-amber-400/40 p-6 space-y-5">
            <button
              type="button"
              onClick={() => setMysteryOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="space-y-1.5 pr-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                <Gift className="h-3 w-3" /> +{DAILY_MYSTERY_QUEST.xpReward} XP · +1 Streak
              </span>
              <h3 className="text-xl font-extrabold text-white">{DAILY_MYSTERY_QUEST.title}</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{DAILY_MYSTERY_QUEST.riddle}</p>
            <div className="space-y-2.5">
              {DAILY_MYSTERY_QUEST.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (mysteryFeedback !== 'correct') setSelectedOption(idx);
                  }}
                  className={cn(
                    'w-full rounded-xl border px-4 py-3 text-left text-xs font-medium transition-all cursor-pointer',
                    selectedOption === idx
                      ? 'border-violet-400 bg-violet-500/20 text-white'
                      : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-600',
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
            {mysteryFeedback === 'wrong' ? (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                Not quite — think about what avoids repeating identical read queries on every request.
              </p>
            ) : null}
            {mysteryFeedback === 'correct' ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3.5 space-y-1 text-xs text-emerald-100">
                <p className="font-bold">Spot on! Quest Complete (+{DAILY_MYSTERY_QUEST.xpReward} XP)</p>
                <p>{DAILY_MYSTERY_QUEST.explanation}</p>
              </div>
            ) : null}
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMysteryOpen(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
              {mysteryFeedback !== 'correct' ? (
                <button
                  type="button"
                  onClick={handleMysterySubmit}
                  disabled={selectedOption === null}
                  className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 cursor-pointer"
                >
                  Submit Answer
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
