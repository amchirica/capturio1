import { PageShell } from '@/components/layout/PageShell';
import { CreditCard } from 'lucide-react';

export default function PaymentsPage() {
  return <PageShell title="Plăți" icon={CreditCard} description="Avansuri, plăți și situații financiare" ctaText="Adaugă plată" />;
}
