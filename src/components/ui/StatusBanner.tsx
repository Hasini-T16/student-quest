import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/cn';

export type StatusBannerVariant = 'info' | 'warning' | 'success';

export interface StatusBannerProps {
  variant?: StatusBannerVariant;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

const config: Record<
  StatusBannerVariant,
  { container: string; iconColor: string; Icon: typeof Info }
> = {
  info: {
    container: 'border-sky-500/25 bg-sky-500/10 text-sky-100',
    iconColor: 'text-sky-400',
    Icon: Info,
  },
  warning: {
    container: 'border-amber-500/25 bg-amber-500/10 text-amber-100',
    iconColor: 'text-amber-400',
    Icon: AlertCircle,
  },
  success: {
    container: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-100',
    iconColor: 'text-emerald-400',
    Icon: CheckCircle2,
  },
};

export function StatusBanner({
  variant = 'info',
  title,
  description,
  action,
  className,
}: StatusBannerProps) {
  const { container, iconColor, Icon } = config[variant];

  return (
    <div
      role="status"
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between',
        container,
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconColor)} />
        <div className="space-y-1">
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-sm text-slate-300">{description}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
