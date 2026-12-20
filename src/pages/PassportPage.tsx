import { useMemo, useState } from 'react';
import {
  Brain,
  Check,
  Code2,
  Compass,
  Copy,
  Flame,
  Rocket,
  Shield,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { ACHIEVEMENTS } from '@/data/communityData';
import { LEARNING_WORLDS } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';
import type { AchievementDef } from '@/types';

const ACH_ICON = {
  flame: Flame,
  zap: Zap,
  trophy: Trophy,
  compass: Compass,
  code: Code2,
  brain: Brain,
  users: Users,
  shield: Shield,
  rocket: Rocket,
};

const RARITY_STYLES: Record<AchievementDef['rarity'], string> = {
  common: 'border-slate-600/60 bg-slate-800/40 text-slate-300',
  rare: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
  epic: 'border-violet-400/45 bg-violet-500/15 text-violet-200',
  legendary: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
};

export function PassportPage() {
  const { state, levelInfo, masteryPercent } = useQuestStore();
  const [copied, setCopied] = useState(false);

  const radarData = useMemo(
    () =>
      LEARNING_WORLDS.map((w) => {
        const done = w.nodes.filter((n) => state.completedNodeIds.includes(n.id)).length;
        return {
          subject: w.shortName,
          mastery: Math.round((done / w.nodes.length) * 100),
        };
      }),
    [state.completedNodeIds],
  );

  const handleCopySummary = async () => {
    const text = `st. QUEST Skill Passport — ${state.profile.name} | ${state.profile.college} (${state.profile.branch}) | Level ${levelInfo.level} (${state.xp} XP) | ${masteryPercent}% Roadmap Mastery | ${state.unlockedAchievementIds.length} Badges`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Holographic Skill Passport Card */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-400/40 bg-gradient-to-br from-violet-950/85 via-[#0a102b] to-sky-950/70 p-6 sm:p-8 shadow-[0_0_50px_-14px_rgba(139,92,246,0.55)]">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-200">
                <ShieldCheck className="h-3.5 w-3.5" /> st. QUEST Skill Passport
              </span>
              <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                LVL {levelInfo.level} · {levelInfo.title}
              </span>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                {state.profile.name}
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                {state.profile.branch} · {state.profile.academicYear} · {state.profile.college}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {state.profile.careerGoals.map((goal) => (
                <span
                  key={goal}
                  className="rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-100"
                >
                  {goal}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
              <div className="rounded-2xl border border-white/10 bg-[#05091a]/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Total XP</p>
                <p className="text-xl font-extrabold text-cyan-300">{state.xp.toLocaleString()}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#05091a]/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Mastery</p>
                <p className="text-xl font-extrabold text-white">{masteryPercent}%</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#05091a]/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Streak</p>
                <p className="text-xl font-extrabold text-amber-300">{state.streakDays}d</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#05091a]/80 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Badges</p>
                <p className="text-xl font-extrabold text-emerald-300">
                  {state.unlockedAchievementIds.length}/{ACHIEVEMENTS.length}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Passport Summary Copied!' : 'Copy Passport Summary'}
            </button>
          </div>

          {/* Skill Radar Chart */}
          <div className="rounded-2xl border border-white/10 bg-[#05091a]/80 p-4 lg:col-span-5">
            <p className="mb-2 text-center text-xs font-bold uppercase tracking-wider text-violet-300">
              Domain Mastery Radar
            </p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(139,92,246,0.28)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <Radar
                    name="Mastery"
                    dataKey="mastery"
                    stroke="#38bdf8"
                    fill="#8b5cf6"
                    fillOpacity={0.45}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Achievements & Rewards */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-300" />
          <h2 className="text-xl font-extrabold text-white">Achievements & Rewards</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const Icon = ACH_ICON[ach.icon];
            const unlocked = state.unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={cn(
                  'glass-panel rounded-3xl p-5 flex items-start gap-4 transition-all',
                  unlocked
                    ? 'border-violet-400/45 shadow-[0_0_24px_-10px_rgba(139,92,246,0.5)]'
                    : 'opacity-65',
                )}
              >
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border',
                    unlocked ? RARITY_STYLES[ach.rarity] : 'border-slate-800 bg-slate-900 text-slate-500',
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-white">{ach.title}</h3>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase',
                        RARITY_STYLES[ach.rarity],
                      )}
                    >
                      {ach.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{ach.description}</p>
                  <p className="text-[11px] font-bold text-cyan-300">
                    {unlocked ? `Unlocked · +${ach.xpBonus} XP` : `Reward: +${ach.xpBonus} XP`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
