import { PageShell } from '@/components/layout/PageShell';
import { Users } from 'lucide-react';

export default function ClientsPage() {
  return <PageShell title="Clienți" icon={Users} description="Clienții confirmați ai studioului tău" ctaText="Adaugă client" />;
}
