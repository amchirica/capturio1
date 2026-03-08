import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Sparkles, Loader2, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSubscription } from '@/hooks/useSubscription';
import { useWorkspace } from '@/hooks/useWorkspace';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';

export default function BillingPage() {
  const { plan, subscriptionStatus, isTrialing, trialDaysLeft, isPremium, stripeCustomerId, refetch } = useSubscription();
  const { workspaceId } = useWorkspace();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [memberCount, setMemberCount] = useState(1);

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
        body: { return_url: window.location.origin + '/settings/billing' },
      });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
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
      if (data?.url) window.location.href = data.url;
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
            {isPremium && <span>Total lunar estimat: <strong className="text-foreground">{memberCount * 7}€</strong></span>}
          </div>
        </CardContent>
      </Card>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        <Card className={cn(!isPremium ? 'border-primary/30' : 'border-border')}>
          <CardContent className="p-5">
            <h3 className="font-bold text-lg mb-3">Free</h3>
            <p className="text-3xl font-bold mb-4">0 <span className="text-sm font-normal text-muted-foreground">EUR/lună</span></p>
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
            </div>
            <p className="text-3xl font-bold mb-4">7 <span className="text-sm font-normal text-muted-foreground">EUR/lună/utilizator</span></p>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
