import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CreditCard, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { paymentStatuses } from '@/lib/mock-data';

export default function PaymentsPage() {
  const { workspaceId } = useWorkspace();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ client_name: '', description: '', amount: '', advance_required: '', advance_paid: '', due_date: '', notes: '', status: 'neachitat' });

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const { data } = await supabase.from('payments').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const handleAdd = async () => {
    if (!workspaceId || !form.client_name) { toast.error('Numele clientului este obligatoriu'); return; }
    setSaving(true);
    const { error } = await supabase.from('payments').insert({
      workspace_id: workspaceId, client_name: form.client_name, description: form.description,
      amount: Number(form.amount) || 0, advance_required: Number(form.advance_required) || 0,
      advance_paid: Number(form.advance_paid) || 0, due_date: form.due_date || null, notes: form.notes, status: form.status,
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Plată adăugată!');
    setForm({ client_name: '', description: '', amount: '', advance_required: '', advance_paid: '', due_date: '', notes: '', status: 'neachitat' });
    setOpen(false);
    fetchData();
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Plăți</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items.length} înregistrări</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Adaugă plată</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Plată nouă</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Nume client *</Label><Input className="mt-1" value={form.client_name} onChange={e => set('client_name', e.target.value)} placeholder="Maria & Andrei" /></div>
              <div><Label>Descriere</Label><Input className="mt-1" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Nuntă - pachet complet" /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Sumă totală</Label><Input type="number" className="mt-1" value={form.amount} onChange={e => set('amount', e.target.value)} /></div>
                <div><Label>Avans cerut</Label><Input type="number" className="mt-1" value={form.advance_required} onChange={e => set('advance_required', e.target.value)} /></div>
                <div><Label>Avans primit</Label><Input type="number" className="mt-1" value={form.advance_paid} onChange={e => set('advance_paid', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Scadență</Label><Input type="date" className="mt-1" value={form.due_date} onChange={e => set('due_date', e.target.value)} /></div>
                <div><Label>Status</Label>
                  <Select value={form.status} onValueChange={v => set('status', v)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(paymentStatuses).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Notițe</Label><Textarea className="mt-1" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} /></div>
              <Button onClick={handleAdd} disabled={saving} className="w-full">{saving ? 'Se salvează...' : 'Salvează'}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><CreditCard className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">Nicio plată încă</p>
          <Button size="sm" className="mt-3" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1.5" />Adaugă plată</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-1">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{item.client_name}</p>
                    <p className="text-xs text-muted-foreground">{item.description || '-'}</p>
                  </div>
                  <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0',
                    item.status === 'achitat' ? 'bg-success/15 text-success' :
                    item.status === 'partial' ? 'bg-warning/15 text-warning' :
                    item.status === 'intarziat' ? 'bg-destructive/15 text-destructive' :
                    'bg-muted text-muted-foreground'
                  )}>{paymentStatuses[item.status] || item.status}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                  <span>Total: {Number(item.amount).toLocaleString()} RON</span>
                  <span>Avans: {Number(item.advance_paid).toLocaleString()}/{Number(item.advance_required).toLocaleString()} RON</span>
                  {item.due_date && <span>Scadent: {item.due_date}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
