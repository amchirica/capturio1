import { PageShell } from '@/components/layout/PageShell';
import { FolderKanban } from 'lucide-react';
import { toast } from 'sonner';

export default function ProjectsPage() {
  return <PageShell title="Proiecte" icon={FolderKanban} description="Proiectele confirmate ale studioului" ctaText="Proiect nou" onCta={() => toast.info('Confirmă un lead pentru a crea un proiect.')} />;
}
