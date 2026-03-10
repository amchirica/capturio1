import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { statusLabels, categoryLabels, LeadStatus } from '@/lib/mock-data';
import { Link } from 'react-router-dom';
import { Check, Clock, RotateCcw, Phone, MessageSquare, ChevronRight, Bell, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useSubscription } from '@/hooks/useSubscription';
import { SendMessageModal } from '@/components/SendMessageModal';
import { buildWhatsAppLink } from '@/lib/messaging';

type Tab = 'overdue' | 'today' | 'tomorrow' | 'upcoming';

const tabs: { label: string; value: Tab }[] = [
  { label: 'Overdue', value: 'overdue' },
  { label: 'Today', value: 'today' },
  { label: 'Tomorrow', value: 'tomorrow' },
  { label: 'Upcoming', value: 'upcoming' },
];

const FREE_DAILY_LIMIT = 3;

export default function FollowUpsPage() {
  const [tab, setTab] = useState<Tab>('overdue');
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionsToday, setActionsToday] = useState(0);
  const { workspaceId } = useWorkspace();
  const { isPremium } = useSubscription();
  const [messageLead, setMessageLead] = useState<any>(null);

  useEffect(() => {
    if (!workspaceId) return;
    supabase.from('leads').select('*').eq('workspace_id', workspaceId).not('next_follow_up_at', 'is', null).order('next_follow_up_at').then(({ data }) => {
      setLeads(data || []);
      setLoading(false);
    });
  }, [workspaceId]);

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const tomorrowStr = new Date(now.getTime() + 86400000).toISOString().split('T')[0];

  const filtered = leads.filter((l) => {
    const d = l.next_follow_up_at?.split('T')[0] || '';
    if (tab === 'overdue') return d < todayStr;
    if (tab === 'today') return d === todayStr;
    if (tab === 'tomorrow') return d === tomorrowStr;
    return d > tomorrowStr;
  });

  const overdueCount = leads.filter(l => (l.next_follow_up_at?.split('T')[0] || '') < todayStr).length;

  const checkLimit = () => {
    if (!isPremium && actionsToday >= FREE_DAILY_LIMIT) {
      toast.error(`Daily limit of ${FREE_DAILY_LIMIT} follow-up actions on Free plan. Upgrade to Premium for unlimited.`);
      return false;
    }
    return true;
  };

  const markDone = async (leadId: string) => {
    if (!checkLimit()) return;
    await supabase.from('leads').update({ next_follow_up_at: null }).eq('id', leadId);
    setLeads(prev => prev.filter(l => l.id !== leadId));
    setActionsToday(c => c + 1);
    toast.success('Marked as done!');
  };

  const snooze = async (leadId: string) => {
    if (!checkLimit()) return;
    const newDate = new Date(Date.now() + 2 * 86400000).toISOString();
    await supabase.from('leads').update({ next_follow_up_at: newDate }).eq('id', leadId);
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, next_follow_up_at: newDate } : l));
    setActionsToday(c => c + 1);
    toast.info('Snoozed +2 days');
  };

  const atLimit = !isPremium && actionsToday >= FREE_DAILY_LIMIT;

  if (loading) {
    return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>;
  }

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="mb-4">
        <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Follow-up</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Never miss an important lead
          {!isPremium && <span className="ml-1.5 text-warning">· {FREE_DAILY_LIMIT - actionsToday} actions left today</span>}
        </p>
      </div>

      {atLimit && (
        <div className="mb-4 p-3 rounded-lg bg-warning/10 border border-warning/20 flex items-center gap-2">
          <Lock className="h-4 w-4 text-warning shrink-0" />
          <p className="text-xs text-warning">You've reached the daily limit of {FREE_DAILY_LIMIT} actions. <Link to="/settings/billing" className="underline font-medium">Upgrade to Premium</Link></p>
        </div>
      )}

      <div className="flex gap-1.5 mb-6">
        {tabs.map((t) => (
          <button key={t.value} onClick={() => setTab(t.value)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-colors', tab === t.value ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80')}>
            {t.label}
            {t.value === 'overdue' && overdueCount > 0 && (
              <span className="ml-1.5 bg-destructive text-destructive-foreground rounded-full px-1.5 text-[10px]">{overdueCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Message Modal */}
      <SendMessageModal
        open={!!messageLead}
        onOpenChange={(o) => { if (!o) setMessageLead(null); }}
        lead={messageLead}
        suggestedCategory="follow_up_48h"
      />

      <div className="space-y-2">
        {filtered.map((lead) => (
          <Card key={lead.id} className="hover:bg-secondary/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Link to={`/leads/${lead.id}`} className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{lead.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {categoryLabels[lead.category as keyof typeof categoryLabels] || lead.category} · {statusLabels[lead.status as LeadStatus] || lead.status}
                  </p>
                </Link>
                <div className="text-xs text-muted-foreground shrink-0 ml-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" />{lead.next_follow_up_at?.split('T')[0]}
                </div>
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <Button size="sm" variant="secondary" className="h-7 text-xs" disabled={atLimit} onClick={() => markDone(lead.id)}>
                  <Check className="h-3.5 w-3.5 mr-1" />Done
                </Button>
                <Button size="sm" variant="secondary" className="h-7 text-xs" disabled={atLimit} onClick={() => snooze(lead.id)}>
                  <RotateCcw className="h-3.5 w-3.5 mr-1" />Snooze
                </Button>
                <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => setMessageLead(lead)}>
                  <MessageSquare className="h-3.5 w-3.5 mr-1" />Message
                </Button>
                {lead.phone && <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => window.open(`tel:${lead.phone}`)}><Phone className="h-3.5 w-3.5" /></Button>}
                <Link to={`/leads/${lead.id}`} className="ml-auto"><ChevronRight className="h-4 w-4 text-muted-foreground" /></Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-3"><Bell className="h-6 w-6 text-muted-foreground" /></div>
            <p className="text-sm text-muted-foreground">No {tab === 'overdue' ? 'overdue' : tab === 'today' ? 'today' : tab === 'tomorrow' ? 'tomorrow' : 'upcoming'} follow-ups</p>
          </div>
        )}
      </div>
    </div>
  );
}
