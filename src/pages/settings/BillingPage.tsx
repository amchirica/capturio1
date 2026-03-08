import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Sparkles, Loader2, ExternalLink, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSubscription } from '@/hooks/useSubscription';
import { useWorkspace } from '@/hooks/useWorkspace';
import { usePricing } from '@/hooks/usePricing';
import { formatPrice } from '@/lib/pricing';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';

type BillingInterval = 'month' | 'year';

export default function BillingPage() {
  const { plan, subscriptionStatus, isTrialing, trialDaysLeft, isPremium, stripeCustomerId, refetch } = useSubscription();
  const { workspaceId } = useWorkspace();
  const pricing = usePricing();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [memberCount, setMemberCount] = useState(1);
  const [interval, setInterval] = useState<BillingInterval>('month');

  useEffect(() => {
    if (searchParams.get('checkout') === 'success') {
      toast.success('Abonament activat cu succes!');
      setTimeout(() => refetch(), 2000);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!workspaceId) return;
    supabase.from('workspace_members').select('*', { count: 'exact', head: true }).eq('workspace_id', workspaceId)
      .then(({ count }) => setMemberCount(count || 1));
  }, [workspaceId]);

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-checkout', {
        body: { return_url: window.location.origin + '/settings/billing', interval },
      });
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err: any) {
      toast.error(err.message || 'Eroare la checkout');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-portal', {
        body: { return_url: window.location.origin + '/settings/billing' },
      });
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err: any) {
      toast.error(err.message || 'Eroare la portal');
    } finally {
      setPortalLoading(false);
    }
  };

  const statusLabel: Record<string, string> = {
    active: 'Abonament activ',
    trialing: 'Trial activ',
    past_due: 'Plată restantă',
    canceled: 'Anulat',
    unpaid: 'Neachitat',
    incomplete: 'Incomplet',
    incomplete_expired: 'Expirat',
  };

  const statusColor: Record<string, string> = {
    active: 'bg-primary/15 text-primary',
    trialing: 'bg-primary/15 text-primary',
    past_due: 'bg-destructive/15 text-destructive',
    canceled: 'bg-muted text-muted-foreground',
    unpaid: 'bg-destructive/15 text-destructive',
  };

  const currentPrice = interval === 'year' ? pricing.yearlyPrice : pricing.monthlyPrice;
  const totalEstimate = memberCount * currentPrice;
  const intervalLabel = interval === 'year' ? 'an' : 'lună';

  const freeFeatures = ['5 lead-uri active', '3 follow-up-uri/zi', 'Calendar basic', '1 utilizator'];
  const premiumFeatures = [
    'Lead-uri nelimitate', 'Follow-up nelimitat', 'Oferte & contracte', 'Calendar complet',
    'Proiecte & taskuri', 'Echipament & echipă', 'Templates nelimitate', 'Colaboratori multipli', 'Suport prioritar',
  ];

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-1">Abonament</h1>
      <p className="text-sm text-muted-foreground mb-6">Gestionează planul tău Kapturio Copilot</p>

      {/* Status card */}
      <Card className="mb-6 max-w-2xl">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-lg">Status</h3>
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', statusColor[subscriptionStatus] || 'bg-muted text-muted-foreground')}>
                {statusLabel[subscriptionStatus] || subscriptionStatus}
              </span>
            </div>
            {isTrialing && (
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">{trialDaysLeft}</p>
                <p className="text-xs text-muted-foreground">{trialDaysLeft === 1 ? 'zi rămasă' : 'zile rămase'}</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Utilizatori activi: <strong className="text-foreground">{memberCount}</strong></span>
            {isPremium && (
              <span>
                Total {intervalLabel} estimat: <strong className="text-foreground">{formatPrice(totalEstimate)}</strong>
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Plătești doar pentru utilizatorii activi.</p>
        </CardContent>
      </Card>

      {/* Monthly/Yearly toggle */}
      <div className="flex items-center gap-2 mb-4 max-w-2xl">
        <div className="inline-flex rounded-lg border border-border p-0.5 bg-muted/50">
          <button
            onClick={() => setInterval('month')}
            className={cn(
              'px-4 py-1.5 text-sm font-medium rounded-md transition-colors',
              interval === 'month' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
            )}
          >
            Lunar
          </button>
          <button
            onClick={() => setInterval('year')}
            className={cn(
              'px-4 py-1.5 text-sm font-medium rounded-md transition-colors',
              interval === 'year' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
            )}
          >
            Anual
          </button>
        </div>
        {interval === 'year' && (
          <span className="text-xs text-primary font-medium">Economisești ~17%</span>
        )}
      </div>

      {/* Promo banner */}
      {pricing.isPromo2026Active && (
        <div className="max-w-2xl mb-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 flex items-center gap-3">
          <Tag className="h-5 w-5 text-primary shrink-0" />
          <div>
            <p className="text-sm font-semibold text-primary">{pricing.promoLabel}: -25% pentru abonamente noi</p>
            <p className="text-xs text-muted-foreground">{pricing.promoDescription}. Blochează prețul promo cât timp rămâi abonat.</p>
          </div>
        </div>
      )}

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        <Card className={cn(!isPremium ? 'border-primary/30' : 'border-border')}>
          <CardContent className="p-5">
            <h3 className="font-bold text-lg mb-3">Free</h3>
            <p className="text-3xl font-bold mb-4">0 <span className="text-sm font-normal text-muted-foreground">EUR/{intervalLabel}</span></p>
            <ul className="space-y-2 mb-5">
              {freeFeatures.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-muted-foreground shrink-0" />{f}</li>
              ))}
            </ul>
            {!isPremium && <Button variant="secondary" className="w-full" disabled>Plan curent</Button>}
          </CardContent>
        </Card>

        <Card className={cn(isPremium ? 'border-primary/30' : 'border-border')}>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="font-bold text-lg">Premium</h3>
              {isPremium && (
                <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium">Activ</span>
              )}
              {pricing.isPromo2026Active && !isPremium && (
                <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium">{pricing.promoLabel}</span>
              )}
            </div>

            {/* Price display */}
            <div className="mb-4">
              {pricing.isPromo2026Active ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-lg line-through text-muted-foreground">
                    {formatPrice(interval === 'year' ? pricing.yearlyPriceStandard : pricing.monthlyPriceStandard)}
                  </span>
                  <span className="text-3xl font-bold text-primary">
                    {formatPrice(interval === 'year' ? pricing.yearlyPricePromo : pricing.monthlyPricePromo)}
                  </span>
                  <span className="text-sm font-normal text-muted-foreground">/{intervalLabel}/utilizator</span>
                </div>
              ) : (
                <p className="text-3xl font-bold">
                  {formatPrice(currentPrice)} <span className="text-sm font-normal text-muted-foreground">/{intervalLabel}/utilizator</span>
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {memberCount} {memberCount === 1 ? 'utilizator' : 'utilizatori'} × {formatPrice(currentPrice)} = <strong>{formatPrice(totalEstimate)}/{intervalLabel}</strong>
              </p>
            </div>

            <ul className="space-y-2 mb-5">
              {premiumFeatures.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary shrink-0" />{f}</li>
              ))}
            </ul>

            {subscriptionStatus === 'active' ? (
              <Button variant="secondary" className="w-full" onClick={handlePortal} disabled={portalLoading}>
                {portalLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ExternalLink className="h-4 w-4 mr-2" />}
                Gestionează abonamentul
              </Button>
            ) : (
              <Button className="w-full" onClick={handleCheckout} disabled={checkoutLoading}>
                {checkoutLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Activează Premium
              </Button>
            )}

            {pricing.isPromo2026Active && (
              <p className="text-[11px] text-center text-muted-foreground mt-2">Preț promoțional pentru abonamente noi în 2026</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
