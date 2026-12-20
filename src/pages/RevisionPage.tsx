import { useMemo, useState } from 'react';
import { BrainCircuit, CheckCircle2, RotateCw, Sparkles, Zap } from 'lucide-react';
import { ALL_ROADMAP_NODES } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';

export function RevisionPage() {
  const { state, recordRevisionReview } = useQuestStore();
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    // Prioritize nodes due for review (box 1 or never reviewed)
    return [...ALL_ROADMAP_NODES].sort((a, b) => {
      const boxA = state.revisions[a.id]?.box ?? 1;
      const boxB = state.revisions[b.id]?.box ?? 1;
      return boxA - boxB;
    });
  }, [state.revisions]);

  const card = deck[idx % deck.length];
  const record = state.revisions[card.id];
  const masteredCount = Object.values(state.revisions).filter((r) => r.box === 3).length;

  const handleRate = (box: 1 | 2 | 3) => {
    recordRevisionReview(card.id, box);
    setFlipped(false);
    setIdx((prev) => prev + 1);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <BrainCircuit className="h-3.5 w-3.5 text-cyan-300" />
            <span>Smart Revision · Leitner Boxes</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Smart <span className="text-gradient-cyber">Revision</span>
          </h1>
          <p className="text-xs text-slate-300">
            Flip active-recall flashcards prioritized by weak concepts. Rate your recall to schedule
            spaced repetition and earn XP.
          </p>
        </div>
        <div className="flex gap-3 text-center">
          <div className="rounded-2xl border border-emerald-500/30 bg-[#05091a] px-4 py-2.5">
            <p className="text-[10px] font-bold uppercase text-slate-400">Mastered</p>
            <p className="text-xl font-extrabold text-emerald-300">{masteredCount}</p>
          </div>
          <div className="rounded-2xl border border-violet-500/30 bg-[#05091a] px-4 py-2.5">
            <p className="text-[10px] font-bold uppercase text-slate-400">Reviews</p>
            <p className="text-xl font-extrabold text-cyan-300">{state.totalRevisionReviews}</p>
          </div>
        </div>
      </section>

      {/* Interactive Flashcard */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          'glass-panel relative flex min-h-[290px] w-full flex-col items-center justify-center rounded-3xl p-8 text-center transition-all cursor-pointer',
          flipped
            ? 'border-cyan-400/50 bg-gradient-to-br from-cyan-950/45 to-[#060b1d]'
            : 'border-violet-500/40 bg-gradient-to-br from-violet-950/45 to-[#060b1d] hover:border-violet-400',
        )}
      >
        <div className="absolute left-6 top-5 flex items-center gap-2 text-[11px] font-bold">
          <span className="rounded-lg bg-slate-800 px-2.5 py-0.5 uppercase text-violet-300">
            {card.subjectTitle}
          </span>
          <span className="text-slate-400">Box {record?.box ?? 1} / 3</span>
        </div>
        <span className="absolute right-6 top-5 inline-flex items-center gap-1 text-[11px] text-slate-400">
          <RotateCw className="h-3.5 w-3.5" /> Tap to flip
        </span>

        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
          {flipped ? 'Answer & Concept' : 'Recall Prompt'}
        </p>
        <p className="max-w-xl text-lg sm:text-xl font-bold leading-relaxed text-white">
          {flipped ? card.flashcard.back : card.flashcard.front}
        </p>
      </button>

      {/* Confidence Rating Buttons */}
      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => handleRate(1)}
          className="rounded-2xl border border-rose-500/35 bg-rose-500/15 p-4 text-center hover:bg-rose-500/25 transition-colors cursor-pointer"
        >
          <p className="text-sm font-extrabold text-rose-200">Review Again</p>
          <p className="mt-0.5 text-[11px] text-rose-300/80">Keep in Box 1 · +10 XP</p>
        </button>
        <button
          type="button"
          onClick={() => handleRate(2)}
          className="rounded-2xl border border-amber-500/35 bg-amber-500/15 p-4 text-center hover:bg-amber-500/25 transition-colors cursor-pointer"
        >
          <p className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-200">
            <Sparkles className="h-3.5 w-3.5" /> Good Recall
          </p>
          <p className="mt-0.5 text-[11px] text-amber-300/80">Move to Box 2 · +15 XP</p>
        </button>
        <button
          type="button"
          onClick={() => handleRate(3)}
          className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-center hover:bg-emerald-500/25 transition-colors cursor-pointer"
        >
          <p className="inline-flex items-center gap-1 text-sm font-extrabold text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
          </p>
          <p className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-emerald-300/80">
            Box 3 · <Zap className="h-3 w-3" /> +25 XP
          </p>
        </button>
      </div>
    </div>
  );
}
