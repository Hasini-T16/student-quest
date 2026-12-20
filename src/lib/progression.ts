export interface LevelInfo {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  title: string;
}

const RANK_TITLES = [
  'Cadet',
  'Code Explorer',
  'Logic Builder',
  'Algo Tactician',
  'System Architect',
  'Quest Vanguard',
  'Grandmaster',
];

export function computeLevel(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let threshold = 250;
  let remaining = safeXp;

  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(250 + (level - 1) * 110);
  }

  const progressPct = Math.min(100, Math.round((remaining / threshold) * 100));
  const titleIndex = Math.min(RANK_TITLES.length - 1, Math.floor((level - 1) / 2));

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
    progressPct,
    title: RANK_TITLES[titleIndex],
  };
}
