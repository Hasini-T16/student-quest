import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

export interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  accentClassName?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accentClassName = 'text-indigo-400 bg-indigo-500/15 border-indigo-500/25',
}: StatCardProps) {
  return (
    <Card className="p-5 transition-colors hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="text-2xl font-bold tracking-tight text-slate-100">
            {value}
          </p>
          <p className="text-xs text-slate-400">{hint}</p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
            accentClassName,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
