import { Trophy } from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';

export function LeaderboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Leaderboard
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          College-wide and global rankings powered by verified quest progress
          and streaks.
        </p>
      </div>
      <EmptyState
        icon={Trophy}
        badge={<Badge variant="primary">Route Scaffolded</Badge>}
        title="Leaderboard module not built yet"
        description="No mock rankings are displayed here. Live rankings will appear once Supabase database records and XP policies are implemented."
      />
    </div>
  );
}
