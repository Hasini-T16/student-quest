import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Play,
  RotateCcw,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '@/data/gameChallenges';
import { LEARNING_WORLDS } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';
import type { QuizQuestion } from '@/types';

const SECONDS_PER_QUESTION = 25;

export function QuizRushPage() {
  const { recordGameSession } = useQuestStore();
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [missed, setMissed] = useState<{ q: QuizQuestion; chosen: number | null }[]>([]);

  const pool = useMemo(
    () =>
      selectedSubject === 'all'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.subjectId === selectedSubject),
    [selectedSubject],
  );

  const currentQ = questions[currentIdx];

  useEffect(() => {
    if (phase !== 'playing' || answered) return;
    if (timeLeft <= 0) {
      setAnswered(true);
      setCombo(0);
      if (currentQ) setMissed((prev) => [...prev, { q: currentQ, chosen: null }]);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, answered, timeLeft, currentQ]);

  const startQuiz = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(6, pool.length));
    setQuestions(shuffled);
    setCurrentIdx(0);
    setTimeLeft(SECONDS_PER_QUESTION);
    setSelectedOpt(null);
    setAnswered(false);
    setCombo(0);
    setScore(0);
    setXpEarned(0);
    setMissed([]);
    setPhase('playing');
  };

  const handleAnswer = (optIdx: number) => {
    if (answered || !currentQ) return;
    setSelectedOpt(optIdx);
    setAnswered(true);

    if (optIdx === currentQ.answerIndex) {
      const nextCombo = combo + 1;
      const bonus = nextCombo >= 2 ? 15 : 0;
      const speedBonus = timeLeft >= 15 ? 10 : 0;
      setCombo(nextCombo);
      setScore((s) => s + 1);
      setXpEarned((xp) => xp + currentQ.xp + bonus + speedBonus);
    } else {
      setCombo(0);
      setMissed((prev) => [...prev, { q: currentQ, chosen: optIdx }]);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const label =
        selectedSubject === 'all'
          ? 'Mixed Blitz'
          : LEARNING_WORLDS.find((w) => w.id === selectedSubject)?.shortName ?? 'Topic';
      const finalXp = Math.max(15, xpEarned);
      recordGameSession({
        mode: 'quiz-rush',
        title: `Quiz Rush · ${label}`,
        score,
        maxScore: questions.length,
        xpEarned: finalXp,
        detail: `${Math.round((score / questions.length) * 100)}% accuracy · ${score}/${questions.length}`,
      });
      setXpEarned(finalXp);
      setPhase('summary');
      return;
    }
    setCurrentIdx((i) => i + 1);
    setTimeLeft(SECONDS_PER_QUESTION);
    setSelectedOpt(null);
    setAnswered(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/arena"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Arena
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-[11px] font-bold text-violet-200">
          <Timer className="h-3.5 w-3.5 text-cyan-300" /> Quiz Rush
        </span>
      </div>

      {phase === 'setup' ? (
        <div className="glass-panel rounded-3xl p-7 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-white">
              Quiz <span className="text-gradient-cyber">Rush</span>
            </h1>
            <p className="text-sm text-slate-300">
              Answer up to 6 rapid-fire MCQs with a {SECONDS_PER_QUESTION}s countdown per question.
              Build combos for bonus XP and review explanations instantly!
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Select Topic Arena
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer',
                  selectedSubject === 'all'
                    ? 'border-violet-400 bg-violet-500/25 text-white'
                    : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:border-slate-600',
                )}
              >
                All Mixed ({QUIZ_QUESTIONS.length})
              </button>
              {LEARNING_WORLDS.map((w) => {
                const count = QUIZ_QUESTIONS.filter((q) => q.subjectId === w.id).length;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setSelectedSubject(w.id)}
                    className={cn(
                      'rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer',
                      selectedSubject === w.id
                        ? 'border-violet-400 bg-violet-500/25 text-white'
                        : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:border-slate-600',
                    )}
                  >
                    {w.shortName} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_0_28px_-6px_rgba(139,92,246,0.75)] hover:brightness-110 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Quiz Rush</span>
          </button>
        </div>
      ) : null}

      {phase === 'playing' && currentQ ? (
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          {/* HUD */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200">
                Q {currentIdx + 1} / {questions.length}
              </span>
              <span className="rounded-xl border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold capitalize text-violet-200">
                {currentQ.topic} · {currentQ.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              {combo >= 2 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-300">
                  <Flame className="h-3.5 w-3.5" /> {combo}x Combo
                </span>
              ) : null}
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold tabular-nums',
                  timeLeft <= 7
                    ? 'border-rose-500/60 bg-rose-500/20 text-rose-300'
                    : 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200',
                )}
              >
                <Timer className="h-3.5 w-3.5" /> {timeLeft}s
              </span>
            </div>
          </div>

          {/* Timer bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-1000 linear',
                timeLeft <= 7 ? 'bg-rose-500' : 'bg-gradient-to-r from-violet-500 to-cyan-400',
              )}
              style={{ width: `${(timeLeft / SECONDS_PER_QUESTION) * 100}%` }}
            />
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-snug text-white">
            {currentQ.question}
          </h2>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const isCorrect = idx === currentQ.answerIndex;
              const isPicked = idx === selectedOpt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => handleAnswer(idx)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-all cursor-pointer disabled:cursor-default',
                    !answered
                      ? 'border-slate-800 bg-[#060b1d] text-slate-200 hover:border-violet-400/70 hover:bg-violet-500/10'
                      : isCorrect
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : isPicked
                          ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                          : 'border-slate-800/60 bg-slate-950/50 text-slate-500',
                  )}
                >
                  <span>{opt}</span>
                  {answered && isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  ) : null}
                  {answered && isPicked && !isCorrect ? (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {answered ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-700/80 bg-[#060b1d] p-4 text-xs leading-relaxed text-slate-200">
                <span className="font-bold text-cyan-300">Explanation: </span>
                {currentQ.explanation}
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300">
                  <Zap className="h-4 w-4" /> Running XP: +{xpEarned}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  {currentIdx + 1 >= questions.length ? 'Finish & Claim XP' : 'Next Question →'}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {phase === 'summary' ? (
        <div className="glass-panel rounded-3xl p-8 text-center space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> Quiz Rush Completed
            </span>
            <h2 className="text-3xl font-extrabold text-white">
              {score} / {questions.length} Correct
            </h2>
            <p className="text-sm font-bold text-cyan-300">+{xpEarned} XP added to your account</p>
          </div>

          {missed.length > 0 ? (
            <div className="text-left space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Review Missed Questions
              </p>
              {missed.map(({ q }) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-800 bg-[#060b1d] p-4 space-y-1 text-xs"
                >
                  <p className="font-bold text-white">{q.question}</p>
                  <p className="text-emerald-300">
                    Answer: {q.options[q.answerIndex]}
                  </p>
                  <p className="text-slate-400">{q.explanation}</p>
                </div>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Play Another Round
            </button>
            <Link
              to="/arena"
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              Back to Arena
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
