import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  ScrollText,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { PSEUDO_PROBLEMS } from '@/data/gameChallenges';
import { evaluatePseudocode, type PseudoEvaluation } from '@/lib/evaluators';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

const PSEUDO_SNIPPETS = [
  'BEGIN',
  'SET ',
  'WHILE ',
  'FOR each ',
  'IF ',
  'ELSE IF ',
  'ELSE',
  'RETURN ',
  'END',
];

export function PseudoQuestPage() {
  const { recordGameSession } = useQuestStore();
  const [problemIdx, setProblemIdx] = useState(0);
  const [pseudo, setPseudo] = useState('');
  const [evaluation, setEvaluation] = useState<PseudoEvaluation | null>(null);
  const [showRef, setShowRef] = useState(false);

  const problem = PSEUDO_PROBLEMS[problemIdx];

  const handleSelectProblem = (idx: number) => {
    setProblemIdx(idx);
    setPseudo('');
    setEvaluation(null);
    setShowRef(false);
  };

  const insertSnippet = (snippet: string) => {
    setPseudo((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  };

  const handleEvaluate = () => {
    if (!pseudo.trim()) return;
    const result = evaluatePseudocode(problem, pseudo);
    setEvaluation(result);
    if (result.accepted) {
      recordGameSession(
        {
          mode: 'pseudo-quest',
          title: `Pseudo Quest · ${problem.title}`,
          score: result.score,
          maxScore: 100,
          xpEarned: Math.max(45, Math.round(problem.xp * (result.score / 100))),
          detail: `${result.steps.filter((s) => s.passed).length}/${result.steps.length} logic blocks verified`,
        },
        `pseudo:${problem.id}`,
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
          {PSEUDO_PROBLEMS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectProblem(idx)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer',
                problemIdx === idx
                  ? 'border-emerald-400 bg-emerald-500/20 text-white'
                  : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:border-slate-600',
              )}
            >
              {idx + 1}. {p.title.split(' ').slice(0, 3).join(' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                <ScrollText className="h-3 w-3" /> Pseudo Quest
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300">
                <Zap className="h-3.5 w-3.5" /> Up to {problem.xp} XP
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white">{problem.title}</h1>
            <p className="text-xs leading-relaxed text-slate-300">{problem.description}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#05091a] p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Hint
            </p>
            <p className="text-xs text-slate-300">{problem.hint}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowRef((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-slate-800 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showRef ? 'Hide Reference Pseudocode' : 'Show Reference Pseudocode'}
          </button>

          {showRef ? (
            <pre className="overflow-x-auto rounded-2xl border border-emerald-500/25 bg-[#040714] p-4 font-mono text-[11px] leading-relaxed text-emerald-200">
              {problem.referencePseudo}
            </pre>
          ) : null}
        </div>

        <div className="glass-panel rounded-3xl p-6 lg:col-span-7 space-y-4">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-white">Draft Your Pseudocode</h2>
            <div className="flex flex-wrap gap-1.5">
              {PSEUDO_SNIPPETS.map((snippet) => (
                <button
                  key={snippet}
                  type="button"
                  onClick={() => insertSnippet(snippet)}
                  className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                >
                  + {snippet.trim()}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            rows={11}
            placeholder={`BEGIN Solve()\n  SET ...\n  WHILE ...\n    IF ...\n  RETURN ...\nEND`}
            aria-label="Pseudocode editor"
            className="w-full rounded-2xl border border-emerald-500/30 bg-[#040714] p-4 font-mono text-xs leading-relaxed text-emerald-100 placeholder:text-slate-600 focus:border-emerald-400 focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!pseudo.trim()}
              onClick={handleEvaluate}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Evaluate Logic
            </button>
          </div>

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
                <h3 className="text-sm font-extrabold text-white">
                  {evaluation.accepted ? 'Pseudocode Accepted!' : 'Missing Key Steps'}
                </h3>
                <span className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-bold text-cyan-300">
                  Score: {evaluation.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-200">{evaluation.feedback}</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {evaluation.steps.map((step) => (
                  <div
                    key={step.label}
                    className="flex items-center gap-2 rounded-xl border border-slate-800/80 bg-[#05091a] px-3 py-2 text-xs"
                  >
                    {step.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    )}
                    <span className={step.passed ? 'text-emerald-200' : 'text-slate-400'}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
