import { PageShell } from '@/components/layout/PageShell';
import { FolderKanban } from 'lucide-react';

export default function ProjectsPage() {
  return <PageShell title="Proiecte" icon={FolderKanban} description="Proiectele confirmate ale studioului" ctaText="Proiect nou" />;
}
