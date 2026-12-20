import { Flame, Info, Sparkles, Trophy, X } from 'lucide-react';
import { useQuestStore } from '@/store/useQuestStore';
import { cn } from '@/lib/cn';

const toneStyles = {
  xp: 'border-violet-500/45 bg-slate-950/95 shadow-[0_0_25px_-6px_rgba(139,92,246,0.55)]',
  achievement:
    'border-amber-400/50 bg-slate-950/95 shadow-[0_0_28px_-6px_rgba(251,191,36,0.55)]',
  streak:
    'border-orange-500/45 bg-slate-950/95 shadow-[0_0_25px_-6px_rgba(249,115,22,0.5)]',
  info: 'border-sky-500/40 bg-slate-950/95 shadow-[0_0_24px_-6px_rgba(56,189,248,0.45)]',
};

export function XPToastStack() {
  const { toasts, dismissToast } = useQuestStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'achievement'
            ? Trophy
            : toast.tone === 'streak'
              ? Flame
              : toast.tone === 'info'
                ? Info
                : Sparkles;
        const iconColor =
          toast.tone === 'achievement'
            ? 'text-amber-300'
            : toast.tone === 'streak'
              ? 'text-orange-400'
              : toast.tone === 'info'
                ? 'text-sky-300'
                : 'text-violet-300';

        return (
          <div
            key={toast.id}
            className={cn(
              'animate-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 backdrop-blur-xl',
              toneStyles[toast.tone],
            )}
          >
            <div className={cn('mt-0.5 shrink-0', iconColor)}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-white">{toast.title}</p>
                {toast.xp ? (
                  <span className="shrink-0 rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-bold text-cyan-300">
                    +{toast.xp} XP
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-slate-300">{toast.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
