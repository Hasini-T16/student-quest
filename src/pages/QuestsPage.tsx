import { Compass } from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';

export function QuestsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Quests</h1>
        <p className="mt-1 text-sm text-slate-400">
          Structured placement preparation tracks, daily challenges, and XP
          progression.
        </p>
      </div>
      <EmptyState
        icon={Compass}
        badge={<Badge variant="primary">Route Scaffolded</Badge>}
        title="Quests module not built yet"
        description="This route is wired into React Router and ready for DSA, CS Fundamentals, Aptitude, and Mock Interview quests once Supabase tables are created."
      />
    </div>
  );
}
