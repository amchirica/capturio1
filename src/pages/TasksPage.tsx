import { PageShell } from '@/components/layout/PageShell';
import { CheckSquare } from 'lucide-react';

export default function TasksPage() {
  return <PageShell title="Taskuri" icon={CheckSquare} description="Taskuri interne pentru studio" ctaText="Task nou" />;
}
