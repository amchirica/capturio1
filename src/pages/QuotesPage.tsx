import { PageShell } from '@/components/layout/PageShell';
import { FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function QuotesPage() {
  return <PageShell title="Oferte" icon={FileText} description="Creează și gestionează ofertele" ctaText="Ofertă nouă" onCta={() => toast.info('Quote Builder-ul va fi disponibil în curând.')} />;
}
