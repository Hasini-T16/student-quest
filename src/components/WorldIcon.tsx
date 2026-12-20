import { Boxes, Cpu, Database, Layers, Network, Sparkles } from 'lucide-react';
import type { LearningWorld } from '@/types';

const iconMap = {
  cpu: Cpu,
  layers: Layers,
  database: Database,
  network: Network,
  boxes: Boxes,
  sparkles: Sparkles,
};

export function WorldIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: LearningWorld['iconName'];
  className?: string;
}) {
  const Icon = iconMap[name];
  return <Icon className={className} />;
}
