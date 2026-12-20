import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Code2,
  Gamepad2,
  History,
  ScrollText,
  Timer,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

const MODES = [
  {
    id: 'quiz-rush',
    to: '/arena/quiz-rush',
    title: 'Quiz Rush',
    badge: 'TIMED MCQ',
    desc: 'Race the countdown clock through DSA, OS, DBMS, Networks, OOP & Aptitude questions with explanations and combo streak multipliers.',
    xpRange: 'Up to 300 XP / run',
    icon: Timer,
    accent: 'from-violet-600/35 to-purple-950/70 border-violet-500/40',
    iconStyle: 'bg-violet-500/20 text-violet-200 border-violet-400/40',
  },
  {
    id: 'logic-arena',
    to: '/arena/logic-arena',
    title: 'Logic Arena',
    badge: 'OPEN REASONING',
    desc: 'Explain your problem-solving strategy in plain English. Evaluates multiple valid approaches (HashMap, Two Pointers, Sliding Window, Token Bucket, etc.).',
    xpRange: '120–200 XP / problem',
    icon: Brain,
    accent: 'from-sky-600/30 to-indigo-950/70 border-sky-500/40',
    iconStyle: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
  },
  {
    id: 'syntax-sprint',
    to: '/arena/syntax-sprint',
    title: 'Syntax Sprint',
    badge: 'MULTI-LANGUAGE',
    desc: 'Write real code in JavaScript, Python, Java, or C++. JavaScript runs live test cases in-browser; all languages verify structural syntax constructs.',
    xpRange: '100–160 XP / sprint',
    icon: Code2,
    accent: 'from-fuchsia-600/30 to-rose-950/60 border-fuchsia-500/40',
    iconStyle: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40',
  },
  {
    id: 'pseudo-quest',
    to: '/arena/pseudo-quest',
    title: 'Pseudo Quest',
    badge: 'ALGORITHM DESIGN',
    desc: 'Draft clean pseudocode using control-flow blocks before writing syntax. Evaluates initialization, loops, branching, edge checks, and return flow.',
    xpRange: '110–160 XP / quest',
    icon: ScrollText,
    accent: 'from-emerald-600/25 to-teal-950/65 border-emerald-500/40',
    iconStyle: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
  },
] as const;

export function ArenaPage() {
  const { state } = useQuestStore();

  return (
    <div className="space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <Gamepad2 className="h-3.5 w-3.5 text-cyan-300" />
            <span>Four Interactive Game Modes</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Game <span className="text-gradient-cyber">Arena</span>
          </h1>
          <p className="text-sm text-slate-300">
            Multiple ways to think, code, and test mastery — every completed run awards live XP,
            tracks history, and unlocks achievements.
          </p>
        </div>
        <div className="rounded-2xl border border-violet-500/25 bg-[#060b1d] px-4 py-3 text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Sessions Played
          </p>
          <p className="text-2xl font-extrabold text-cyan-300">{state.gameSessions.length}</p>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {MODES.map((mode) => {
          const Icon = mode.icon;
          const sessions = state.gameSessions.filter((s) => s.mode === mode.id);
          return (
            <Link
              key={mode.id}
              to={mode.to}
              className={cn(
                'group rounded-3xl border bg-gradient-to-br p-6 flex flex-col justify-between gap-5 transition-all hover:-translate-y-1 hover:shadow-[0_20px_42px_-16px_rgba(0,0,0,0.8)]',
                mode.accent,
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-2xl border',
                      mode.iconStyle,
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full border border-slate-700/70 bg-slate-950/60 px-3 py-1 text-[10px] font-bold tracking-wider text-slate-200">
                    {mode.badge}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                    {mode.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {mode.desc}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <div className="space-y-0.5">
                  <p className="inline-flex items-center gap-1 font-bold text-cyan-300">
                    <Zap className="h-3.5 w-3.5" /> {mode.xpRange}
                  </p>
                  <p className="text-[11px] text-slate-400">{sessions.length} completed runs</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 font-bold text-white group-hover:bg-white/20 transition-colors">
                  Play Now <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Session History */}
      <section className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-violet-300" />
          <h2 className="text-base font-bold text-white">Recent Arena History</h2>
        </div>
        <div className="space-y-2.5">
          {state.gameSessions.slice(0, 6).map((session) => (
            <div
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#060b1d]/80 px-4 py-3"
            >
              <div>
                <p className="text-sm font-bold text-white">{session.title}</p>
                <p className="text-xs text-slate-400">
                  {session.detail} · {session.timestamp}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200">
                  Score: {session.score}/{session.maxScore}
                </span>
                <span className="rounded-lg bg-violet-500/20 px-2.5 py-1 text-xs font-extrabold text-cyan-300">
                  +{session.xpEarned} XP
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
