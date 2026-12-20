import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  XCircle,
  Zap,
} from 'lucide-react';
import { SYNTAX_CHALLENGES } from '@/data/gameChallenges';
import { evaluateSyntaxSubmission, type SyntaxEvaluation } from '@/lib/evaluators';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';
import type { CodeLanguage } from '@/types';

const LANG_OPTIONS: { id: CodeLanguage; label: string }[] = [
  { id: 'javascript', label: 'JavaScript (Live Tests)' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
];

export function SyntaxSprintPage() {
  const { recordGameSession } = useQuestStore();
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [language, setLanguage] = useState<CodeLanguage>('javascript');
  const [code, setCode] = useState(SYNTAX_CHALLENGES[0].starterCode.javascript);
  const [showHint, setShowHint] = useState(false);
  const [evaluation, setEvaluation] = useState<SyntaxEvaluation | null>(null);

  const challenge = SYNTAX_CHALLENGES[challengeIdx];

  const handleChangeChallenge = (idx: number) => {
    setChallengeIdx(idx);
    setCode(SYNTAX_CHALLENGES[idx].starterCode[language]);
    setEvaluation(null);
    setShowHint(false);
  };

  const handleChangeLanguage = (lang: CodeLanguage) => {
    setLanguage(lang);
    setCode(challenge.starterCode[lang]);
    setEvaluation(null);
  };

  const handleRun = () => {
    const result = evaluateSyntaxSubmission(challenge, language, code);
    setEvaluation(result);
    if (result.accepted) {
      recordGameSession(
        {
          mode: 'syntax-sprint',
          title: `Syntax Sprint · ${challenge.title}`,
          score: result.score,
          maxScore: 100,
          xpEarned: challenge.xp,
          detail: `${language.toUpperCase()} · ${result.score}/100`,
        },
        `syntax:${challenge.id}`,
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
          {SYNTAX_CHALLENGES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleChangeChallenge(idx)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer',
                challengeIdx === idx
                  ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                  : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:border-slate-600',
              )}
            >
              {idx + 1}. {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Prompt */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-500/35 bg-fuchsia-500/15 px-2.5 py-0.5 text-[11px] font-bold text-fuchsia-300">
                <Code2 className="h-3 w-3" /> Syntax Sprint
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300">
                <Zap className="h-3.5 w-3.5" /> +{challenge.xp} XP
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white">{challenge.title}</h1>
            <p className="text-xs leading-relaxed text-slate-300">{challenge.description}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#05091a] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Required Signature ({language.toUpperCase()})
            </p>
            <code className="mt-1 block font-mono text-xs text-cyan-300">
              {challenge.functionSignature[language]}
            </code>
          </div>

          {challenge.jsTestCases ? (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Sample Test Cases
              </p>
              <div className="space-y-1.5">
                {challenge.jsTestCases.map((tc) => (
                  <div
                    key={tc.description}
                    className="rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2 font-mono text-[11px] text-slate-200"
                  >
                    {tc.description}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-slate-800 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5" /> {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
          {showHint ? (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-100">
              {challenge.hint}
            </p>
          ) : null}
        </div>

        {/* Code Editor & Results */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChangeLanguage(opt.id)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer',
                    language === opt.id
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-800 bg-[#05091a] text-slate-400 hover:text-slate-200',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setCode(challenge.starterCode[language]);
                setEvaluation(null);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={11}
            spellCheck={false}
            aria-label="Code editor"
            className="w-full rounded-2xl border border-violet-500/30 bg-[#040714] p-4 font-mono text-xs leading-relaxed text-cyan-100 focus:border-cyan-400 focus:outline-none"
          />

          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-slate-400">
              {language === 'javascript'
                ? 'Executes safe in-browser unit tests + syntax checks.'
                : 'Client-side structural syntax verifier (no remote compiler server).'}
            </p>
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_0_24px_-6px_rgba(217,70,239,0.55)] hover:brightness-110 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Run & Evaluate
            </button>
          </div>

          {evaluation ? (
            <div
              className={cn(
                'rounded-2xl border p-5 space-y-4',
                evaluation.accepted
                  ? 'border-emerald-500/40 bg-emerald-950/35'
                  : 'border-rose-500/35 bg-rose-950/25',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-white">
                  {evaluation.accepted ? 'Submission Passed!' : 'Checks Failed — Keep Iterating'}
                </span>
                <span className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-bold text-cyan-300">
                  {evaluation.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-200">{evaluation.feedback}</p>

              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Syntax Checks
                </p>
                {evaluation.patternChecks.map((check) => (
                  <div key={check.label} className="flex items-center gap-2 text-xs">
                    {check.passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-rose-400" />
                    )}
                    <span className={check.passed ? 'text-emerald-200' : 'text-rose-200'}>
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>

              {evaluation.testResults.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Runtime Test Output
                  </p>
                  {evaluation.testResults.map((tc) => (
                    <div
                      key={tc.description}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2 font-mono text-[11px]"
                    >
                      <span className="inline-flex items-center gap-2 text-slate-200">
                        {tc.passed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-400" />
                        )}
                        {tc.description}
                      </span>
                      {!tc.passed ? (
                        <span className="text-rose-300">
                          {tc.error ?? `got ${tc.actual} (expected ${tc.expected})`}
                        </span>
                      ) : (
                        <span className="text-emerald-300">PASS</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
