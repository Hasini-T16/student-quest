import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Search, Sparkles } from 'lucide-react';
import { WorldIcon } from '@/components/WorldIcon';
import { LEARNING_WORLDS } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

export function WorldsPage() {
  const { state, updateProfile } = useQuestStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'enrolled'>('all');

  const filtered = useMemo(() => {
    return LEARNING_WORLDS.filter((world) => {
      if (filter === 'enrolled' && !state.profile.subjects.includes(world.id)) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        world.title.toLowerCase().includes(q) ||
        world.tagline.toLowerCase().includes(q) ||
        world.nodes.some((n) => n.title.toLowerCase().includes(q))
      );
    });
  }, [filter, query, state.profile.subjects]);

  const toggleEnroll = (worldId: string) => {
    const enrolled = state.profile.subjects.includes(worldId);
    const next = enrolled
      ? state.profile.subjects.filter((id) => id !== worldId)
      : [...state.profile.subjects, worldId];
    updateProfile({ subjects: next });
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <Compass className="h-3.5 w-3.5 text-cyan-300" />
            <span>Interactive Learning Realms</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Learning <span className="text-gradient-cyber">Worlds</span>
          </h1>
          <p className="text-sm text-slate-300">
            Pick a subject world to enter its connected visual roadmap. Master prerequisites,
            solve interactive topic checks, and unlock advanced nodes for XP.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search worlds or topics..."
              className="w-full sm:w-60 rounded-xl border border-slate-700/80 bg-[#060b1d] pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div className="flex rounded-xl border border-slate-800 bg-[#060b1d] p-1">
            {(['all', 'enrolled'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer',
                  filter === tab
                    ? 'bg-violet-500/25 text-white'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {tab === 'all' ? 'All Worlds' : 'My Focus'}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((world) => {
          const done = world.nodes.filter((n) =>
            state.completedNodeIds.includes(n.id),
          ).length;
          const pct = Math.round((done / world.nodes.length) * 100);
          const totalXp = world.nodes.reduce((sum, n) => sum + n.xpReward, 0);
          const enrolled = state.profile.subjects.includes(world.id);

          return (
            <div
              key={world.id}
              className="glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${world.accentFrom}, ${world.accentTo})`,
                    }}
                  >
                    <WorldIcon name={world.iconName} className="h-6 w-6" />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleEnroll(world.id)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer',
                      enrolled
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-violet-400 hover:text-white',
                    )}
                  >
                    {enrolled ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> In Focus
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" /> Add Focus
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-white">{world.title}</h2>
                  <p className="mt-1 text-xs font-medium text-violet-300">{world.tagline}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {world.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {world.nodes.slice(0, 4).map((node) => (
                    <span
                      key={node.id}
                      className={cn(
                        'rounded-lg border px-2 py-0.5 text-[10px] font-semibold',
                        state.completedNodeIds.includes(node.id)
                          ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-800 bg-slate-950/70 text-slate-400',
                      )}
                    >
                      {node.shortTitle}
                    </span>
                  ))}
                  {world.nodes.length > 4 ? (
                    <span className="rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[10px] text-slate-500">
                      +{world.nodes.length - 4} more
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-800/80 pt-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {done}/{world.nodes.length} nodes · {totalXp} XP total
                    </span>
                    <span className="font-bold text-cyan-300">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${world.accentFrom}, ${world.accentTo})`,
                      }}
                    />
                  </div>
                </div>
                <Link
                  to={`/worlds/${world.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600/80 to-sky-500/80 px-4 py-2.5 text-xs font-bold text-white hover:from-violet-500 hover:to-sky-400 transition-all"
                >
                  <span>Enter Visual Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
