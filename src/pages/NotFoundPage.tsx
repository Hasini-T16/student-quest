import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={SearchX}
      title="Page not found"
      description="The route you requested does not exist in st. QUEST yet."
      action={
        <Link to="/">
          <Button variant="primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Overview</span>
          </Button>
        </Link>
      }
    />
  );
}
