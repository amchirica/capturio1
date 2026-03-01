import { PageShell } from '@/components/layout/PageShell';
import { UsersRound } from 'lucide-react';

export default function TeamPage() {
  return <PageShell title="Echipă" icon={UsersRound} description="Colaboratorii și membrii echipei tale" ctaText="Adaugă membru" />;
}
