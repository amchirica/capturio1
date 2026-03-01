import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Users, Plus, Phone, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { statusLabels, statusColors, categoryLabels, LeadStatus } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

export default function ClientsPage() {
  const { workspaceId } = useWorkspace();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workspaceId) return;
    supabase.from('leads').select('*').eq('workspace_id', workspaceId).eq('status', 'confirmat').order('created_at', { ascending: false }).then(({ data }) => {
      setClients(data || []);
      setLoading(false);
    });
  }, [workspaceId]);

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Clienți</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Lead-uri confirmate ({clients.length})</p>
        </div>
      </div>
      {clients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><Users className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">Niciun client confirmat încă</p>
          <p className="text-muted-foreground/60 text-xs mb-4">Confirmă un lead pentru a-l transforma în client</p>
          <Link to="/leads"><Button size="sm" variant="secondary"><Plus className="h-4 w-4 mr-1.5" />Vezi lead-uri</Button></Link>
        </div>
      ) : (
        <div className="space-y-2">
          {clients.map(c => (
            <Link key={c.id} to={`/leads/${c.id}`}>
              <Card className="hover:bg-secondary/50 transition-colors cursor-pointer">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{categoryLabels[c.category as keyof typeof categoryLabels] || c.category} · {c.city || '-'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.phone && <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.preventDefault(); window.open(`tel:${c.phone}`); }}><Phone className="h-3.5 w-3.5" /></Button>}
                    {c.email && <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.preventDefault(); window.open(`mailto:${c.email}`); }}><Mail className="h-3.5 w-3.5" /></Button>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
