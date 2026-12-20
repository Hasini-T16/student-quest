import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  Sparkles,
  Star,
  Unlock,
  Zap,
} from 'lucide-react';
import { WorldIcon } from '@/components/WorldIcon';
import { getWorldById } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';
import type { RoadmapNode } from '@/types';

export function RoadmapPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const world = getWorldById(subjectId ?? '');
  const { state, completeRoadmapNode } = useQuestStore();

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    world?.nodes[0]?.id ?? null,
  );
  const [practiceChoice, setPracticeChoice] = useState<number | null>(null);
  const [practiceStatus, setPracticeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongAttempts, setWrongAttempts] = useState(0);

  // Reset stage selection and practice state when navigating between subject worlds
  useEffect(() => {
    if (world) {
      const nextCurrent =
        world.nodes.find(
          (n) =>
            !state.completedNodeIds.includes(n.id) &&
            n.prerequisites.every((pid) => state.completedNodeIds.includes(pid)),
        ) ?? world.nodes[0];
      setSelectedNodeId(nextCurrent?.id ?? null);
      setPracticeChoice(null);
      setPracticeStatus('idle');
      setWrongAttempts(0);
    }
  }, [world?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedNode: RoadmapNode | undefined = useMemo(() => {
    if (!world) return undefined;
    return world.nodes.find((n) => n.id === selectedNodeId) ?? world.nodes[0];
  }, [selectedNodeId, world]);

  if (!world) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center space-y-4">
        <h1 className="text-xl font-bold text-white">Learning World not found</h1>
        <Link
          to="/worlds"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Worlds
        </Link>
      </div>
    );
  }

  const getNodeStatus = (
    node: RoadmapNode,
  ): 'completed' | 'current' | 'available' | 'locked' => {
    if (state.completedNodeIds.includes(node.id)) return 'completed';
    const prereqsMet = node.prerequisites.every((id) =>
      state.completedNodeIds.includes(id),
    );
    if (!prereqsMet) return 'locked';
    const firstUnlocked = world.nodes.find(
      (n) =>
        !state.completedNodeIds.includes(n.id) &&
        n.prerequisites.every((id) => state.completedNodeIds.includes(id)),
    );
    return firstUnlocked?.id === node.id ? 'current' : 'available';
  };

  const completedCount = world.nodes.filter((n) =>
    state.completedNodeIds.includes(n.id),
  ).length;
  const totalStars = world.nodes.reduce(
    (sum, n) => sum + (state.nodeStars[n.id] ?? 0),
    0,
  );
  const maxStars = world.nodes.length * 3;
  const masteryPct = Math.round((completedCount / world.nodes.length) * 100);

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setPracticeChoice(null);
    setPracticeStatus('idle');
    setWrongAttempts(0);
  };

  const handleCheckPractice = () => {
    if (!selectedNode || practiceChoice === null) return;
    if (practiceChoice === selectedNode.practice.answerIndex) {
      setPracticeStatus('correct');
    } else {
      setPracticeStatus('wrong');
      setWrongAttempts((w) => w + 1);
    }
  };

  const computeEarnedStars = (): 1 | 2 | 3 => {
    if (practiceStatus === 'correct' && wrongAttempts === 0) return 3;
    if (practiceStatus === 'correct') return 2;
    return 1;
  };

  const edges = world.nodes.flatMap((target) =>
    target.prerequisites
      .map((srcId) => {
        const source = world.nodes.find((n) => n.id === srcId);
        if (!source) return null;
        return {
          id: `${srcId}-${target.id}`,
          source,
          target,
          active: state.completedNodeIds.includes(srcId),
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null),
  );

  const selectedStatus = selectedNode ? getNodeStatus(selectedNode) : 'locked';
  const selectedIndex = selectedNode
    ? world.nodes.findIndex((n) => n.id === selectedNode.id) + 1
    : 1;
  const earnedNodeStars = selectedNode ? state.nodeStars[selectedNode.id] ?? 0 : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${world.accentFrom}, ${world.accentTo})`,
            }}
          >
            <WorldIcon name={world.iconName} className="h-6 w-6" />
          </div>
          <div>
            <Link
              to="/worlds"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-300 hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" /> All Learning Worlds
            </Link>
            <h1 className="mt-1 text-2xl font-extrabold text-white">{world.title}</h1>
            <p className="text-xs text-slate-400">{world.tagline}</p>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Stars Earned
            </p>
            <p className="inline-flex items-center gap-1 text-xl font-extrabold text-amber-300">
              <Star className="h-4 w-4 fill-current" />
              {totalStars}/{maxStars}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              World Mastery
            </p>
            <p className="text-2xl font-extrabold text-cyan-300">{masteryPct}%</p>
            <p className="text-[11px] text-slate-400">
              {completedCount}/{world.nodes.length} stages
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Connected Winding Stage Map + Selected Stage Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">Quest Stage Map</h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-400" /> Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" /> Locked
              </span>
            </div>
          </div>

          <div className="relative h-[400px] w-full overflow-hidden rounded-2xl border border-violet-500/20 bg-[#05091a] bg-cyber-grid">
            {/* Curved winding SVG path connectors */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {edges.map((edge) => {
                const mx = (edge.source.x + edge.target.x) / 2;
                return (
                  <g key={edge.id}>
                    {edge.active ? (
                      <path
                        d={`M ${edge.source.x} ${edge.source.y} C ${mx} ${edge.source.y}, ${mx} ${edge.target.y}, ${edge.target.x} ${edge.target.y}`}
                        fill="none"
                        stroke="rgba(56,189,248,0.28)"
                        strokeWidth="2.4"
                      />
                    ) : null}
                    <path
                      d={`M ${edge.source.x} ${edge.source.y} C ${mx} ${edge.source.y}, ${mx} ${edge.target.y}, ${edge.target.x} ${edge.target.y}`}
                      fill="none"
                      stroke={edge.active ? '#38bdf8' : 'rgba(100,116,139,0.5)'}
                      strokeWidth={edge.active ? '0.9' : '0.65'}
                      strokeDasharray={edge.active ? 'none' : '2.2 2.2'}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Numbered Circular Stage Nodes */}
            {world.nodes.map((node, idx) => {
              const status = getNodeStatus(node);
              const isSelected = selectedNode?.id === node.id;
              const nodeStars = state.nodeStars[node.id] ?? 0;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectNode(node.id)}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  aria-label={`Stage ${idx + 1}: ${node.title} (${status})`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  {/* Circular Node */}
                  <div
                    className={cn(
                      'relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 transition-all duration-200',
                      status === 'completed'
                        ? 'border-emerald-400 bg-gradient-to-br from-emerald-500/35 to-teal-950 shadow-[0_0_26px_-4px_rgba(16,185,129,0.7)]'
                        : status === 'current'
                          ? 'border-cyan-300 bg-gradient-to-br from-cyan-500/35 via-violet-600/35 to-slate-950 shadow-[0_0_30px_-2px_rgba(56,189,248,0.8)]'
                          : status === 'available'
                            ? 'border-violet-400 bg-gradient-to-br from-violet-600/30 to-slate-950 shadow-[0_0_22px_-6px_rgba(139,92,246,0.65)]'
                            : 'border-slate-700 bg-slate-900/95 opacity-80',
                      isSelected && 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#05091a]',
                      !isSelected && 'group-hover:scale-105',
                    )}
                  >
                    {status === 'current' ? (
                      <span className="pointer-events-none absolute -inset-1.5 rounded-full border border-cyan-400/50 animate-pulse-ring" />
                    ) : null}

                    {status === 'locked' ? (
                      <Lock className="h-5 w-5 text-slate-400" />
                    ) : (
                      <span className="text-base sm:text-lg font-extrabold text-white">
                        {idx + 1}
                      </span>
                    )}

                    {status === 'completed' ? (
                      <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>

                  {/* Three-Star Rating */}
                  <div className="flex items-center gap-0.5" aria-label={`${nodeStars} of 3 stars`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={cn(
                          'h-3 w-3',
                          s <= nodeStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-600',
                        )}
                      />
                    ))}
                  </div>

                  {/* Compact label chip */}
                  <div className="rounded-lg border border-slate-800/90 bg-[#070d22]/90 px-2 py-0.5 text-center shadow">
                    <span className="block whitespace-nowrap text-[10px] font-bold text-white">
                      {node.shortTitle}
                    </span>
                    <span className="block text-[9px] font-semibold text-cyan-300">
                      +{node.xpReward} XP
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-400">
            Answer the stage Practice Check accurately on your first try to earn all{' '}
            <span className="font-bold text-amber-300">3★</span> and unlock downstream stages.
          </p>
        </div>

        {/* Selected Stage Details & Practice Checkpoint */}
        {selectedNode ? (
          <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                    selectedStatus === 'completed'
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : selectedStatus === 'current'
                        ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200'
                        : selectedStatus === 'available'
                          ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
                          : 'border-slate-700 bg-slate-800 text-slate-400',
                  )}
                >
                  {selectedStatus === 'available' ? <Unlock className="h-3 w-3" /> : null}
                  Stage {selectedIndex} · {selectedStatus}
                </span>
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="capitalize">{selectedNode.difficulty}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {selectedNode.estimatedMinutes}m
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-cyan-300">
                    <Zap className="h-3 w-3" /> +{selectedNode.xpReward} XP
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-white">{selectedNode.title}</h2>
                {earnedNodeStars > 0 ? (
                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={cn(
                          'h-4 w-4',
                          s <= earnedNodeStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-700',
                        )}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {selectedNode.explanation}
              </p>
            </div>

            {selectedNode.prerequisites.length > 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#060b1d] p-3.5 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Prerequisites
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.prerequisites.map((preId) => {
                    const pre = world.nodes.find((n) => n.id === preId);
                    const met = state.completedNodeIds.includes(preId);
                    return (
                      <button
                        key={preId}
                        type="button"
                        onClick={() => handleSelectNode(preId)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer',
                          met
                            ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                            : 'border-amber-500/35 bg-amber-500/15 text-amber-200',
                        )}
                      >
                        {met ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3" />
                        )}
                        {pre?.shortTitle ?? preId}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                Key Takeaways
              </p>
              <ul className="space-y-1.5">
                {selectedNode.keyTakeaways.map((tip) => (
                  <li key={tip} className="flex items-start gap-2 text-xs text-slate-300">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Practice Check */}
            <div className="rounded-2xl border border-violet-500/30 bg-[#060b1d]/90 p-4 space-y-3">
              <p className="text-xs font-bold text-white">
                Practice Check: {selectedNode.practice.prompt}
              </p>
              <div className="space-y-2">
                {selectedNode.practice.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setPracticeChoice(idx);
                      setPracticeStatus('idle');
                    }}
                    className={cn(
                      'w-full rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                      practiceChoice === idx
                        ? 'border-cyan-400 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-600',
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {practiceStatus === 'wrong' ? (
                <p className="text-xs text-rose-300">
                  Close! Re-read the explanation above and try another option (max 2★ on retry).
                </p>
              ) : null}
              {practiceStatus === 'correct' ? (
                <p className="text-xs text-emerald-300">
                  Correct ({computeEarnedStars()}★)! {selectedNode.practice.explanation}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCheckPractice}
                  disabled={practiceChoice === null}
                  className="rounded-xl border border-violet-400/40 bg-violet-500/20 px-3.5 py-2 text-xs font-bold text-violet-100 hover:bg-violet-500/30 disabled:opacity-40 cursor-pointer"
                >
                  Check Answer
                </button>
                {selectedStatus !== 'completed' ? (
                  <button
                    type="button"
                    disabled={selectedStatus === 'locked'}
                    onClick={() =>
                      completeRoadmapNode(
                        selectedNode.id,
                        selectedNode.xpReward,
                        selectedNode.title,
                        computeEarnedStars(),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {selectedStatus === 'locked'
                      ? 'Unlock Prerequisites First'
                      : `Complete (${computeEarnedStars()}★ · +${selectedNode.xpReward} XP)`}
                  </button>
                ) : earnedNodeStars < 3 && practiceStatus === 'correct' && computeEarnedStars() > earnedNodeStars ? (
                  <button
                    type="button"
                    onClick={() =>
                      completeRoadmapNode(
                        selectedNode.id,
                        selectedNode.xpReward,
                        selectedNode.title,
                        computeEarnedStars(),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-200 cursor-pointer"
                  >
                    <Star className="h-3.5 w-3.5 fill-current" /> Upgrade to {computeEarnedStars()}★
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3.5 py-2 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mastered ({earnedNodeStars || 3}★)
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
