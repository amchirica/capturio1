import { PageShell } from '@/components/layout/PageShell';
import { CheckSquare } from 'lucide-react';
import { toast } from 'sonner';

export default function TasksPage() {
  return <PageShell title="Taskuri" icon={CheckSquare} description="Taskuri interne pentru studio" ctaText="Task nou" onCta={() => toast.info('Modulul de taskuri va fi disponibil după conectarea proiectelor.')} />;
}
