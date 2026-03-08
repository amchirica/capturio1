import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Free',
    price: '0',
    current: true,
    features: ['5 lead-uri active', '3 follow-up-uri/zi', 'Calendar basic', '1 utilizator'],
  },
  {
    name: 'Pro',
    price: '7',
    current: false,
    features: ['Lead-uri nelimitate', 'Follow-up nelimitat', 'Quote Builder complet', 'Calendar complet', 'Echipament & echipă', 'Templates', 'Colaboratori multipli', 'Suport prioritar'],
  },
];

export default function BillingPage() {
  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-1">Abonament</h1>
      <p className="text-sm text-muted-foreground mb-6">Gestionează planul tău Kapturio Copilot</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        {plans.map((plan) => (
          <Card key={plan.name} className={cn(plan.current ? 'border-primary/30' : 'border-border')}>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                {plan.name === 'Pro' && <Sparkles className="h-4 w-4 text-primary" />}
                <h3 className="font-bold text-lg">{plan.name}</h3>
                {plan.current && (
                  <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-medium">Activ</span>
                )}
              </div>
              <p className="text-3xl font-bold mb-4">
                {plan.price} <span className="text-sm font-normal text-muted-foreground">EUR/lună</span>
              </p>
              <ul className="space-y-2 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-success shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              {plan.current ? (
                <Button variant="secondary" className="w-full" disabled>Plan curent</Button>
              ) : (
                <Button className="w-full">Upgrade la Pro</Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
