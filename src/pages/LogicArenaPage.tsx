import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Zap,
} from 'lucide-react';
import { LOGIC_PROBLEMS } from '@/data/gameChallenges';
import { evaluateLogicApproach, type LogicEvaluation } from '@/lib/evaluators';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

export function LogicArenaPage() {
  const { recordGameSession } = useQuestStore();
  const [problemIdx, setProblemIdx] = useState(0);
  const [strategy, setStrategy] = useState('');
  const [steps, setSteps] = useState('');
  const [edgeCases, setEdgeCases] = useState('');
  const [complexity, setComplexity] = useState('');
  const [evaluation, setEvaluation] = useState<LogicEvaluation | null>(null);
  const [showSample, setShowSample] = useState(false);

  const problem = LOGIC_PROBLEMS[problemIdx];

  const handleSelectProblem = (idx: number) => {
    setProblemIdx(idx);
    setStrategy('');
    setSteps('');
    setEdgeCases('');
    setComplexity('');
    setEvaluation(null);
    setShowSample(false);
  };

  const handleEvaluate = () => {
    if (!strategy.trim() && !steps.trim()) return;
    const result = evaluateLogicApproach(problem, strategy, steps, edgeCases, complexity);
    setEvaluation(result);
    if (result.accepted) {
      const xp = Math.round(problem.xp * (result.score / 100));
      recordGameSession(
        {
          mode: 'logic-arena',
          title: `Logic Arena · ${problem.title}`,
          score: result.score,
          maxScore: 100,
          xpEarned: Math.max(40, xp),
          detail: `${result.matchedApproaches.map((a) => a.name).join(', ')}`,
        },
        `logic:${problem.id}`,
      );
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/arena"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Arena
        </Link>
        <div className="flex flex-wrap gap-2">
          {LOGIC_PROBLEMS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectProblem(idx)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                problemIdx === idx
                  ? 'border-sky-400 bg-sky-500/20 text-white'
                  : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:border-slate-600',
              )}
            >
              {idx + 1}. {p.title.split(' ').slice(0, 3).join(' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Problem Statement */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                <Brain className="h-3 w-3" /> Logic Arena
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300">
                <Zap className="h-3.5 w-3.5" /> Up to {problem.xp} XP
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white">{problem.title}</h1>
            <p className="text-xs leading-relaxed text-slate-300">{problem.statement}</p>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Constraints
            </p>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {problem.constraints.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Examples
            </p>
            {problem.examples.map((ex) => (
              <div
                key={ex.input}
                className="rounded-xl border border-slate-800 bg-[#05091a] p-3 font-mono text-[11px] space-y-1"
              >
                <p className="text-slate-400">
                  In: <span className="text-slate-100">{ex.input}</span>
                </p>
                <p className="text-slate-400">
                  Out: <span className="text-emerald-300">{ex.output}</span>
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-violet-500/25 bg-violet-500/10 p-3.5 text-[11px] text-violet-200">
            <strong className="text-white">Multiple Valid Approaches Accepted:</strong> We evaluate
            reasoning across {problem.approaches.map((a) => a.name).join(', ')}.
          </div>
        </div>

        {/* Approach Composer + Evaluation Output */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">Write Your Problem-Solving Approach</h2>
            <p className="text-xs text-slate-400">
              Explain it the way you would to an interviewer. No syntax required!
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                1. Core Strategy / Data Structure
              </label>
              <textarea
                rows={2}
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
                placeholder="e.g., I would use a HashSet to store seen numbers and check for the complement target - x..."
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                2. Step-by-Step Reasoning
              </label>
              <textarea
                rows={3}
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                placeholder="Walk through your loop, lookup, condition, and return condition..."
                className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  3. Edge Cases Considered
                </label>
                <input
                  type="text"
                  value={edgeCases}
                  onChange={(e) => setEdgeCases(e.target.value)}
                  placeholder="e.g., empty array, duplicates, negatives"
                  className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  4. Time & Space Complexity
                </label>
                <input
                  type="text"
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  placeholder="e.g., O(n) time, O(n) space"
                  className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleEvaluate}
              disabled={!strategy.trim() && !steps.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Evaluate Reasoning
            </button>
            <button
              type="button"
              onClick={() => setShowSample((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
              {showSample ? 'Hide Sample Approach' : 'Reveal Sample Approach'}
            </button>
          </div>

          {showSample ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
              <strong className="block mb-1 text-amber-300">Reference Approach:</strong>
              {problem.sampleSolution}
            </div>
          ) : null}

          {evaluation ? (
            <div
              className={cn(
                'rounded-2xl border p-5 space-y-3',
                evaluation.accepted
                  ? 'border-emerald-500/40 bg-emerald-950/35'
                  : 'border-amber-500/40 bg-amber-950/25',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={cn(
                      'h-5 w-5',
                      evaluation.accepted ? 'text-emerald-400' : 'text-amber-300',
                    )}
                  />
                  <h3 className="text-sm font-extrabold text-white">
                    {evaluation.accepted ? 'Approach Accepted!' : 'Needs Refinement'}
                  </h3>
                </div>
                <span className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-extrabold text-cyan-300">
                  Score: {evaluation.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-200">{evaluation.summary}</p>

              {evaluation.matchedApproaches.length > 0 ? (
                <div className="space-y-2">
                  {evaluation.matchedApproaches.map((a) => (
                    <div
                      key={a.name}
                      className="rounded-xl border border-emerald-500/25 bg-[#05091a]/70 p-3 text-xs"
                    >
                      <p className="font-bold text-emerald-300">{a.name}</p>
                      <p className="mt-0.5 text-slate-300">{a.feedback}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {evaluation.suggestions.length > 0 ? (
                <ul className="space-y-1 text-xs text-amber-200">
                  {evaluation.suggestions.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
