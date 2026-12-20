import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Plus,
  RotateCcw,
  Snowflake,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { PEER_LEADERBOARD } from '@/data/communityData';
import { QUIZ_QUESTIONS } from '@/data/gameChallenges';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

export function CompetitionsPage() {
  const {
    state,
    levelInfo,
    toggleSquadMembership,
    createSquad,
    toggleTournamentRegistration,
    toggleStreakFreeze,
    completeComebackChallenge,
    recordBattleResult,
  } = useQuestStore();

  const [squadName, setSquadName] = useState('');
  const [squadFocus, setSquadFocus] = useState('DSA & Systems');

  // Interactive Battle of Minds quick duel state
  const [battleState, setBattleState] = useState<'idle' | 'active' | 'done'>('idle');
  const [duelQuestions, setDuelQuestions] = useState(() => QUIZ_QUESTIONS.slice(0, 4));
  const [duelIdx, setDuelIdx] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);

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

  const startDuel = () => {
    const picked = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 4);
    setDuelQuestions(picked);
    setDuelIdx(0);
    setPlayerScore(0);
    setRivalScore(0);
    setBattleState('active');
  };

  const handleDuelAnswer = (idx: number) => {
    const q = duelQuestions[duelIdx];
    const playerHit = idx === q.answerIndex ? 1 : 0;
    const rivalHit = Math.random() < 0.62 ? 1 : 0; // simulated practice bot
    const nextPlayer = playerScore + playerHit;
    const nextRival = rivalScore + rivalHit;
    setPlayerScore(nextPlayer);
    setRivalScore(nextRival);

    if (duelIdx + 1 >= duelQuestions.length) {
      const won = nextPlayer >= nextRival;
      recordBattleResult(won, won ? 140 : 60);
      setBattleState('done');
    } else {
      setDuelIdx((i) => i + 1);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <Swords className="h-3.5 w-3.5 text-cyan-300" />
            <span>Arenas · Squads · Tournaments</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Competitions & <span className="text-gradient-cyber">Squads</span>
          </h1>
          <p className="text-sm text-slate-300">
            Duel inside Battle of Minds, join Study Squads, register for Weekly Tournaments,
            manage Streak Freezes, and claim Comeback Challenges.
          </p>
        </div>

        {/* Streak Freeze widget */}
        <div className="flex items-center gap-3 rounded-2xl border border-sky-500/35 bg-sky-950/35 px-4 py-3">
          <Snowflake className="h-6 w-6 text-sky-300" />
          <div>
            <p className="text-xs font-bold text-white">
              Streak Shield ({state.streakFreezes} available)
            </p>
            <button
              type="button"
              onClick={toggleStreakFreeze}
              className="mt-0.5 text-[11px] font-bold text-sky-300 hover:underline cursor-pointer"
            >
              {state.streakFreezeActive ? 'Shield Active — Tap to Disable' : 'Activate Streak Freeze'}
            </button>
          </div>
        </div>
      </section>

      {/* Battle of Minds + Comeback Challenges */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="glass-panel rounded-3xl p-6 lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-white">Battle of Minds</h2>
              <p className="text-xs text-slate-400">
                4-round lightning duel vs Practice Bot (online matchmaking arrives with Supabase Realtime).
              </p>
            </div>
            <span className="rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-200">
              {state.battleWins}W – {state.battleLosses}L
            </span>
          </div>

          {battleState === 'idle' ? (
            <div className="rounded-2xl border border-violet-500/25 bg-[#05091a] p-6 text-center space-y-4">
              <p className="text-sm text-slate-200">
                Face off across 4 randomized questions. Score higher than the rival bot to win{' '}
                <span className="font-bold text-cyan-300">+140 XP</span>.
              </p>
              <button
                type="button"
                onClick={startDuel}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-extrabold text-white shadow-[0_0_24px_-6px_rgba(168,85,247,0.7)] hover:brightness-110 cursor-pointer"
              >
                <Swords className="h-4 w-4" /> Start Battle Duel
              </button>
            </div>
          ) : null}

          {battleState === 'active' ? (
            <div className="rounded-2xl border border-violet-500/35 bg-[#05091a] p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-violet-500/15 border border-violet-400/30 p-2.5">
                  <p className="text-[10px] font-bold text-violet-200 uppercase">You</p>
                  <p className="text-2xl font-extrabold text-white">{playerScore}</p>
                </div>
                <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 p-2.5">
                  <p className="text-[10px] font-bold text-rose-200 uppercase">Rival Bot</p>
                  <p className="text-2xl font-extrabold text-white">{rivalScore}</p>
                </div>
              </div>
              <p className="text-xs font-semibold text-cyan-300">
                Round {duelIdx + 1} / {duelQuestions.length}
              </p>
              <h3 className="text-sm font-bold text-white">{duelQuestions[duelIdx].question}</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {duelQuestions[duelIdx].options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleDuelAnswer(idx)}
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-left text-xs text-slate-200 hover:border-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {battleState === 'done' ? (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/30 p-6 text-center space-y-3">
              <h3 className="text-2xl font-extrabold text-white">
                {playerScore >= rivalScore ? 'Victory!' : 'Good Match!'} ({playerScore} – {rivalScore})
              </h3>
              <p className="text-xs text-slate-200">
                Your result and XP have been logged in your profile.
              </p>
              <button
                type="button"
                onClick={startDuel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Rematch
              </button>
            </div>
          ) : null}
        </section>

        {/* Comeback Challenges */}
        <section className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Comeback Challenges</h2>
          </div>
          <div className="space-y-2.5">
            {state.comebackChallenges.map((cb) => {
              const claimed = state.claimedComebackIds.includes(cb.id);
              return (
                <div
                  key={cb.id}
                  className="rounded-2xl border border-slate-800 bg-[#05091a] p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">{cb.title}</p>
                    <p className="text-[11px] text-slate-400">{cb.description}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300">
                      <Zap className="h-3 w-3" /> +{cb.xpReward} XP · Requires: {cb.requirement}
                    </span>
                  </div>
                  {claimed ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Claimed
                    </span>
                  ) : cb.completed ? (
                    <button
                      type="button"
                      onClick={() => completeComebackChallenge(cb.id)}
                      className="shrink-0 rounded-xl border border-amber-400/45 bg-amber-500/20 px-3 py-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                    >
                      Claim XP
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-slate-400">
                      In Progress
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Weekly Tournaments */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-300" />
          <h2 className="text-xl font-extrabold text-white">Weekly Tournaments</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {state.tournaments.map((t) => (
            <div key={t.id} className="glass-panel rounded-3xl p-5 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                  <span className="text-violet-300">{t.mode.replace('-', ' ')}</span>
                  <span className="text-amber-300">Ends in {t.endsIn}</span>
                </div>
                <h3 className="text-base font-extrabold text-white">{t.title}</h3>
                <p className="text-xs text-slate-400">{t.theme}</p>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{t.participants} joined</span>
                <span className="font-extrabold text-cyan-300">Prize: {t.prizeXp} XP</span>
              </div>
              <button
                type="button"
                onClick={() => toggleTournamentRegistration(t.id)}
                className={cn(
                  'w-full rounded-xl py-2.5 text-xs font-extrabold transition-all cursor-pointer',
                  t.registered
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'bg-gradient-to-r from-violet-600 to-sky-500 text-white hover:brightness-110',
                )}
              >
                {t.registered ? 'Registered ✓' : 'Register Now'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Study Squads + Full Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="glass-panel rounded-3xl p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-violet-300" />
            <h2 className="text-lg font-bold text-white">Study Squads</h2>
          </div>

          <div className="space-y-3">
            {state.squads.map((sq) => {
              const pct = Math.min(100, Math.round((sq.weeklyXp / sq.goalXp) * 100));
              return (
                <div key={sq.id} className="rounded-2xl border border-slate-800 bg-[#05091a] p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{sq.name}</p>
                      <p className="text-[11px] text-slate-400">{sq.focus} · {sq.members} members</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSquadMembership(sq.id)}
                      className={cn(
                        'rounded-xl border px-3 py-1.5 text-[11px] font-bold cursor-pointer',
                        sq.joined
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25',
                      )}
                    >
                      {sq.joined ? 'Joined' : 'Join Squad'}
                    </button>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Weekly Goal: {sq.weeklyXp.toLocaleString()} / {sq.goalXp.toLocaleString()} XP</span>
                    <span className="text-cyan-300">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#05091a] p-4 space-y-2.5">
            <p className="text-xs font-bold text-white">Create a New Squad</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={squadName}
                onChange={(e) => setSquadName(e.target.value)}
                placeholder="Squad name"
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                value={squadFocus}
                onChange={(e) => setSquadFocus(e.target.value)}
                placeholder="Focus track"
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                disabled={!squadName.trim()}
                onClick={() => {
                  createSquad(squadName.trim(), squadFocus.trim() || 'General Prep');
                  setSquadName('');
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Create
              </button>
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-3xl p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-300" />
              <h2 className="text-lg font-bold text-white">Live Rankings</h2>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
              Sample Peer Data
            </span>
          </div>
          <div className="space-y-2">
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-2xl border px-4 py-3',
                  entry.isCurrentUser
                    ? 'border-violet-400/55 bg-violet-500/20'
                    : 'border-slate-800 bg-[#05091a]',
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-extrabold text-amber-300">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{entry.name}</p>
                    <p className="truncate text-[10px] text-slate-400">
                      {entry.college} · {entry.branch} · {entry.streak}d streak
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-cyan-300">
                  {entry.xp.toLocaleString()} XP
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
