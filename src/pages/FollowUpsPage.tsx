import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { mockLeads, statusLabels, categoryLabels } from '@/lib/mock-data';
import { Link } from 'react-router-dom';
import { Check, Clock, RotateCcw, Phone, MessageSquare, ChevronRight, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type Tab = 'restante' | 'azi' | 'maine' | 'viitoare';

const tabs: { label: string; value: Tab }[] = [
  { label: 'Restante', value: 'restante' },
  { label: 'Azi', value: 'azi' },
  { label: 'Mâine', value: 'maine' },
  { label: 'Viitoare', value: 'viitoare' },
];

export default function FollowUpsPage() {
  const [tab, setTab] = useState<Tab>('restante');
  const today = '2026-03-01';

  const followUps = mockLeads.filter((l) => l.nextFollowUpAt);

  const filtered = followUps.filter((l) => {
    if (tab === 'restante') return l.nextFollowUpAt < today;
    if (tab === 'azi') return l.nextFollowUpAt === today;
    if (tab === 'maine') return l.nextFollowUpAt === '2026-03-02';
    return l.nextFollowUpAt > '2026-03-02';
  });

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="mb-4">
        <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Follow-up</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Nu pierde niciun lead important</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 mb-6">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
              tab === t.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            )}
          >
            {t.label}
            {t.value === 'restante' && followUps.filter((l) => l.nextFollowUpAt < today).length > 0 && (
              <span className="ml-1.5 bg-destructive text-destructive-foreground rounded-full px-1.5 text-[10px]">
                {followUps.filter((l) => l.nextFollowUpAt < today).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Follow-up List */}
      <div className="space-y-2">
        {filtered.map((lead) => (
          <Card key={lead.id} className="hover:bg-secondary/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Link to={`/leads/${lead.id}`} className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{lead.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {categoryLabels[lead.category]} · {statusLabels[lead.status]}
                  </p>
                </Link>
                <div className="text-xs text-muted-foreground shrink-0 ml-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {lead.nextFollowUpAt}
                </div>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => toast.success('Marcat ca done!')}>
                  <Check className="h-3.5 w-3.5 mr-1" />Done
                </Button>
                <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => toast.info('Amânat +2 zile')}>
                  <RotateCcw className="h-3.5 w-3.5 mr-1" />Snooze
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => window.open(`tel:${lead.phone}`)}>
                  <Phone className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\s/g, '')}`)}>
                  <MessageSquare className="h-3.5 w-3.5" />
                </Button>
                <Link to={`/leads/${lead.id}`} className="ml-auto">
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-3">
              <Bell className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">Niciun follow-up {tab === 'restante' ? 'restant' : tab === 'azi' ? 'azi' : tab === 'maine' ? 'mâine' : 'viitor'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
