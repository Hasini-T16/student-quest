import logoUrl from '@/assets/logo.svg';
import { cn } from '@/lib/cn';

export interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <img
        src={logoUrl}
        alt="st. QUEST logo"
        className="h-9 w-9 shrink-0 rounded-xl shadow-sm shadow-indigo-500/20"
      />
      <div className="leading-tight">
        <span className="block text-base font-bold tracking-tight text-white">
          st. <span className="text-indigo-400">QUEST</span>
        </span>
        {showTagline ? (
          <span className="block text-[11px] font-medium text-slate-400">
            Placement Learning Platform
          </span>
        ) : null}
      </div>
    </div>
  );
}
