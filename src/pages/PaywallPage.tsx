import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Lock, Check, Loader2, Tag } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { usePricing } from '@/hooks/usePricing';
import { formatPrice } from '@/lib/pricing';
import { cn } from '@/lib/utils';

const features = [
  'Lead-uri nelimitate',
  'Follow-up & calendar complet',
  'Oferte & contracte',
  'Proiecte & taskuri',
  'Echipament & echipă',
  'Templates nelimitate',
  'Colaboratori multipli',
  'Suport prioritar',
];

type BillingInterval = 'month' | 'year';

export default function PaywallPage() {
  const [loading, setLoading] = useState(false);
  const [interval, setInterval] = useState<BillingInterval>('month');
  const pricing = usePricing();

  const handleActivate = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-checkout', {
        body: { return_url: window.location.origin + '/settings/billing', interval },
      });
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err: any) {
      toast.error(err.message || 'Eroare la inițializarea plății');
    } finally {
      setLoading(false);
    }
  };

  const currentPrice = interval === 'year' ? pricing.yearlyPrice : pricing.monthlyPrice;
  const intervalLabel = interval === 'year' ? 'an' : 'lună';

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Lock className="h-7 w-7 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">
            Trial-ul a expirat
          </h1>
          <p className="text-sm text-muted-foreground">
            Activează Premium pentru a continua să folosești Kapturio Copilot
          </p>
        </div>

        {/* Promo banner */}
        {pricing.isPromo2026Active && (
          <div className="mb-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 flex items-center gap-3">
            <Tag className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-primary">Promo 2026: -25% pentru abonamente noi</p>
              <p className="text-xs text-muted-foreground">{pricing.promoDescription}</p>
            </div>
          </div>
        )}

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Aperture className="h-5 w-5 text-primary" />
                <span className="font-bold">Premium</span>
                {pricing.isPromo2026Active && (
                  <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium">{pricing.promoLabel}</span>
                )}
              </div>
              <div className="text-right">
                {pricing.isPromo2026Active ? (
                  <div>
                    <span className="text-sm line-through text-muted-foreground mr-1">
                      {formatPrice(interval === 'year' ? pricing.yearlyPriceStandard : pricing.monthlyPriceStandard)}
                    </span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(currentPrice)}</span>
                    <span className="text-sm text-muted-foreground">/{intervalLabel}/utilizator</span>
                  </div>
                ) : (
                  <div>
                    <span className="text-2xl font-bold">{formatPrice(currentPrice)}</span>
                    <span className="text-sm text-muted-foreground">/{intervalLabel}/utilizator</span>
                  </div>
                )}
              </div>
            </div>

            {/* Interval toggle */}
            <div className="flex items-center gap-2 mb-4">
              <div className="inline-flex rounded-lg border border-border p-0.5 bg-muted/50 w-full">
                <button
                  onClick={() => setInterval('month')}
                  className={cn(
                    'flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                    interval === 'month' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                  )}
                >
                  Lunar
                </button>
                <button
                  onClick={() => setInterval('year')}
                  className={cn(
                    'flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                    interval === 'year' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
                  )}
                >
                  Anual {interval !== 'year' && <span className="text-primary text-[10px]">-17%</span>}
                </button>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-4">
              Deblochează toate funcțiile: lead-uri, follow-up, oferte, calendar, proiecte, echipamente și echipă.
            </p>
            <ul className="space-y-2 mb-6">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button className="w-full" size="lg" onClick={handleActivate} disabled={loading}>
              {loading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Se procesează...</>
              ) : (
                <>Activează Premium — {formatPrice(currentPrice)}/{intervalLabel}</>
              )}
            </Button>
            {pricing.isPromo2026Active && (
              <p className="text-[11px] text-center text-muted-foreground mt-2">Blochează prețul promo cât timp rămâi abonat</p>
            )}
          </CardContent>
        </Card>

        <div className="text-center space-y-2">
          <Link to="/settings/billing" className="text-sm text-primary hover:underline">
            Vezi Billing
          </Link>
          <p className="text-xs text-muted-foreground">
            Ai nevoie de ajutor?{' '}
            <a href="mailto:support@kapturio.com" className="text-primary hover:underline">
              Contactează-ne
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
