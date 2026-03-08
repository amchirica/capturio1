import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Aperture, Lock, Check, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

export default function PaywallPage() {
  const [loading, setLoading] = useState(false);

  const handleActivate = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-checkout', {
        body: { return_url: window.location.origin + '/settings/billing' },
      });
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err: any) {
      toast.error(err.message || 'Eroare la inițializarea plății');
    } finally {
      setLoading(false);
    }
  };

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

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Aperture className="h-5 w-5 text-primary" />
                <span className="font-bold">Premium</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold">7€</span>
                <span className="text-sm text-muted-foreground">/lună/utilizator</span>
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
                'Activează Premium'
              )}
            </Button>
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
