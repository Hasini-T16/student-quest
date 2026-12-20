import { useId } from 'react';

export interface MasteryGaugeProps {
  percent: number;
  level: number;
  rankTitle: string;
  completedNodes: number;
  totalNodes: number;
}

/**
 * Large glowing semicircular learning mastery progress gauge for the st. QUEST hero dashboard.
 */
export function MasteryGauge({
  percent,
  level,
  rankTitle,
  completedNodes,
  totalNodes,
}: MasteryGaugeProps) {
  const gradientId = useId();
  const glowId = useId();
  const clamped = Math.max(0, Math.min(100, percent));

  const radius = 112;
  const cx = 140;
  const cy = 140;
  const circumference = Math.PI * radius; // semicircle length
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  // Compute glowing indicator dot position along semicircle (180deg -> 0deg)
  const angleRad = Math.PI - (clamped / 100) * Math.PI;
  const dotX = cx + radius * Math.cos(angleRad);
  const dotY = cy - radius * Math.sin(angleRad);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 280 170"
        className="w-full max-w-[320px] overflow-visible"
        role="img"
        aria-label={`Overall learning mastery ${clamped} percent`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="52%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer decorative subtle arc */}
        <path
          d={`M ${cx - 128} ${cy} A 128 128 0 0 1 ${cx + 128} ${cy}`}
          fill="none"
          stroke="rgba(139, 92, 246, 0.14)"
          strokeWidth="2"
          strokeDasharray="4 6"
        />

        {/* Background track */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="rgba(30, 41, 74, 0.85)"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Progress arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          filter={`url(#${glowId})`}
          className="transition-all duration-700 ease-out"
        />

        {/* Glowing tip beacon */}
        <circle
          cx={dotX}
          cy={dotY}
          r="9"
          fill="#38bdf8"
          opacity="0.32"
          className="animate-pulse-ring transition-all duration-700"
        />
        <circle
          cx={dotX}
          cy={dotY}
          r="5"
          fill="#f8fafc"
          stroke="#38bdf8"
          strokeWidth="2"
          className="transition-all duration-700"
        />

        {/* Center text */}
        <text
          x={cx}
          y={cy - 44}
          textAnchor="middle"
          className="fill-slate-400 text-[11px] font-semibold uppercase tracking-[0.22em]"
        >
          Mastery
        </text>
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          className="fill-white text-[42px] font-extrabold tracking-tight"
        >
          {clamped}%
        </text>
        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          className="fill-violet-300 text-[12px] font-semibold"
        >
          LVL {level} · {rankTitle}
        </text>

        {/* Tick labels */}
        <text x={cx - radius} y={cy + 24} textAnchor="middle" className="fill-slate-500 text-[10px]">
          0%
        </text>
        <text x={cx} y={cy - radius - 14} textAnchor="middle" className="fill-slate-500 text-[10px]">
          50%
        </text>
        <text x={cx + radius} y={cy + 24} textAnchor="middle" className="fill-slate-500 text-[10px]">
          100%
        </text>
      </svg>

      <div className="mt-1 flex items-center gap-3 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-1 text-xs text-slate-200">
        <span className="font-bold text-cyan-300">
          {completedNodes}/{totalNodes}
        </span>
        <span className="text-slate-400">roadmap nodes mastered</span>
      </div>
    </div>
  );
}
