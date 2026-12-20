import { Award, CheckCircle2, Circle, Rocket, Zap } from 'lucide-react';
import { REAL_WORLD_MISSIONS } from '@/data/communityData';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

export function MissionsPage() {
  const { state, toggleMissionStep, claimMission } = useQuestStore();

  return (
    <div className="space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <Rocket className="h-3.5 w-3.5 text-cyan-300" />
            <span>Applied Engineering Quests</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Real-World <span className="text-gradient-cyber">Missions</span>
          </h1>
          <p className="text-sm text-slate-300">
            Go beyond textbook problems. Check off realistic architecture and placement sprints to
            earn mission badges and massive XP drops.
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-[#05091a] px-4 py-3 text-center">
          <p className="text-[10px] font-bold uppercase text-slate-400">Completed</p>
          <p className="text-2xl font-extrabold text-emerald-300">
            {state.claimedMissionIds.length} / {REAL_WORLD_MISSIONS.length}
          </p>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        {REAL_WORLD_MISSIONS.map((mission) => {
          const checkedSteps = state.missionStepState[mission.id] ?? [];
          const allDone = checkedSteps.length === mission.steps.length;
          const claimed = state.claimedMissionIds.includes(mission.id);
          const pct = Math.round((checkedSteps.length / mission.steps.length) * 100);

          return (
            <div key={mission.id} className="glass-panel rounded-3xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-sky-500/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                    {mission.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-cyan-300">
                    <Zap className="h-3.5 w-3.5" /> +{mission.xpReward} XP
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-white">{mission.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{mission.summary}</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-[#05091a] p-3 text-[11px] text-slate-300">
                  <strong className="text-violet-300">Deliverable:</strong> {mission.deliverable}
                </div>

                <div className="space-y-2">
                  {mission.steps.map((step) => {
                    const done = checkedSteps.includes(step.id);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => toggleMissionStep(mission.id, step.id)}
                        className={cn(
                          'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer',
                          done
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                            : 'border-slate-800 bg-[#05091a] text-slate-300 hover:border-violet-400/50',
                        )}
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                        )}
                        <span>{step.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-800/80 pt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Award className="h-3.5 w-3.5" /> Badge: {mission.badgeReward}
                  </span>
                  <span className="font-bold text-cyan-300">{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {claimed ? (
                  <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> Mission Reward Claimed
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!allDone}
                    onClick={() =>
                      claimMission(mission.id, mission.xpReward, mission.badgeReward)
                    }
                    className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-emerald-500 py-2.5 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
                  >
                    {allDone ? 'Claim XP & Badge' : `Complete ${mission.steps.length - checkedSteps.length} more steps`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
