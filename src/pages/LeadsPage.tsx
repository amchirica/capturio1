import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { statusLabels, statusColors, categoryLabels, formatLabels, LeadStatus } from '@/lib/mock-data';
import { Plus, Search, Phone, MessageSquare, ChevronRight, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useSubscription } from '@/hooks/useSubscription';
import { normalizePhone, buildWhatsAppLink } from '@/lib/messaging';

const FREE_LEAD_LIMIT = 5;

const statusFilters: { label: string; value: LeadStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'New', value: 'nou' },
  { label: 'Contacted', value: 'contactat' },
  { label: 'Quoted', value: 'ofertat' },
  { label: 'Follow-up', value: 'follow_up' },
  { label: 'Negotiation', value: 'negociere' },
  { label: 'Confirmed', value: 'confirmat' },
];

export default function LeadsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all');
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();
  const { isPremium } = useSubscription();

  const activeLeads = leads.filter(l => l.status !== 'pierdut').length;
  const atLimit = !isPremium && activeLeads >= FREE_LEAD_LIMIT;

  useEffect(() => {
    if (!workspaceId) return;
    supabase.from('leads').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }).then(({ data }) => {
      setLeads(data || []);
      setLoading(false);
    });
  }, [workspaceId]);

  const filtered = leads.filter((l) => {
    if (filter !== 'all' && l.status !== filter) return false;
    if (search && !l.name.toLowerCase().includes(search.toLowerCase()) && !(l.city || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="p-4 lg:p-8 animate-fade-in space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Leads</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {leads.length} total leads
            {!isPremium && <span className="ml-1.5 text-primary font-medium">· {Math.max(0, FREE_LEAD_LIMIT - activeLeads)} of {FREE_LEAD_LIMIT} slots left</span>}
          </p>
        </div>
        {atLimit ? (
          <Link to="/settings/billing">
            <Button size="sm" variant="secondary"><Lock className="h-4 w-4 mr-1.5" />Upgrade</Button>
          </Link>
        ) : (
          <Link to="/leads/new">
            <Button size="sm"><Plus className="h-4 w-4 mr-1.5" />New Lead</Button>
          </Link>
        )}
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search leads..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-3 mb-4 scrollbar-none">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0',
              filter === f.value ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((lead) => (
          <Card key={lead.id} className="hover:bg-secondary/50 transition-colors cursor-pointer" onClick={() => navigate(`/leads/${lead.id}`)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{lead.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {categoryLabels[lead.category as keyof typeof categoryLabels] || lead.category} · {formatLabels[lead.format as keyof typeof formatLabels] || lead.format} · {lead.city || '-'}
                  </p>
                </div>
                <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ml-2', statusColors[lead.status as LeadStatus])}>
                  {statusLabels[lead.status as LeadStatus] || lead.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{lead.project_date || '-'}</span>
                  {Number(lead.estimated_budget) > 0 && <span>{Number(lead.estimated_budget).toLocaleString()} RON</span>}
                </div>
                <div className="flex items-center gap-1">
                  {lead.phone && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); window.open(`tel:${lead.phone}`); }}>
                      <Phone className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  {lead.phone && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); window.open(buildWhatsAppLink(lead.phone)); }}>
                      <MessageSquare className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-sm">No leads found</p>
            <Link to="/leads/new">
              <Button size="sm" variant="secondary" className="mt-3"><Plus className="h-4 w-4 mr-1.5" />Add first lead</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
