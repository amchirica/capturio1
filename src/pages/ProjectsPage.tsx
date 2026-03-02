import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { FolderKanban, Plus, Trash2, Edit2, MapPin, Calendar as CalIcon, Banknote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { format } from 'date-fns';

const projectStatuses: Record<string, string> = {
  confirmat: 'Confirmat',
  pregatire: 'Pregătire',
  filmare: 'Filmare',
  editare: 'Editare',
  livrare: 'Livrare',
  livrat: 'Livrat',
  anulat: 'Anulat',
};

const statusColors: Record<string, string> = {
  confirmat: 'bg-primary/15 text-primary',
  pregatire: 'bg-info/15 text-info',
  filmare: 'bg-warning/15 text-warning',
  editare: 'bg-purple-500/15 text-purple-400',
  livrare: 'bg-info/15 text-info',
  livrat: 'bg-success/15 text-success',
  anulat: 'bg-muted text-muted-foreground',
};

const emptyForm = { name: '', client_name: '', status: 'confirmat', project_date: '', location: '', total_value: '', notes: '', lead_id: '' };

export default function ProjectsPage() {
  const { workspaceId } = useWorkspace();
  const [items, setItems] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const [{ data: projects }, { data: leadsData }] = await Promise.all([
      supabase.from('projects').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      supabase.from('leads').select('id, name').eq('workspace_id', workspaceId).order('name'),
    ]);
    setItems(projects || []);
    setLeads(leadsData || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({
      name: item.name, client_name: item.client_name, status: item.status,
      project_date: item.project_date || '', location: item.location || '',
      total_value: String(item.total_value || ''), notes: item.notes || '', lead_id: item.lead_id || '',
    });
    setOpen(true);
  };

  const openNew = () => {
    setEditItem(null);
    setForm({ ...emptyForm });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!workspaceId || !form.name) { toast.error('Numele proiectului este obligatoriu'); return; }
    setSaving(true);
    const payload = {
      workspace_id: workspaceId, name: form.name, client_name: form.client_name, status: form.status,
      project_date: form.project_date || null, location: form.location,
      total_value: Number(form.total_value) || 0, notes: form.notes,
      lead_id: form.lead_id || null,
    };

    if (editItem) {
      const { error } = await supabase.from('projects').update(payload).eq('id', editItem.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Proiect actualizat!');
    } else {
      const { error } = await supabase.from('projects').insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Proiect creat!');
    }
    setSaving(false);
    setOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Proiect șters');
    fetchData();
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Proiecte</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items.length} proiecte</p>
        </div>
        <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Proiect nou</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editItem ? 'Editează proiect' : 'Proiect nou'}</DialogTitle></DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div><Label>Nume proiect *</Label><Input className="mt-1" value={form.name} onChange={e => set('name', e.target.value)} placeholder="ex: Nunta Ana & Mihai" /></div>
            <div><Label>Client</Label><Input className="mt-1" value={form.client_name} onChange={e => set('client_name', e.target.value)} placeholder="Numele clientului" /></div>
            <div><Label>Lead asociat</Label>
              <Select value={form.lead_id} onValueChange={v => {
                set('lead_id', v);
                const lead = leads.find(l => l.id === v);
                if (lead && !form.client_name) set('client_name', lead.name);
              }}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Fără" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Fără</SelectItem>
                  {leads.map(l => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Status</Label>
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(projectStatuses).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Data eveniment</Label><Input type="date" className="mt-1" value={form.project_date} onChange={e => set('project_date', e.target.value)} /></div>
              <div><Label>Valoare (RON)</Label><Input type="number" className="mt-1" value={form.total_value} onChange={e => set('total_value', e.target.value)} /></div>
            </div>
            <div><Label>Locație</Label><Input className="mt-1" value={form.location} onChange={e => set('location', e.target.value)} placeholder="ex: București" /></div>
            <div><Label>Notițe</Label><Textarea className="mt-1" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} /></div>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Se salvează...' : editItem ? 'Actualizează' : 'Creează proiect'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><FolderKanban className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">Niciun proiect încă</p>
          <p className="text-muted-foreground/60 text-xs mb-4">Creează primul tău proiect</p>
          <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Proiect nou</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <Card key={item.id} className="group">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-sm truncate">{item.name}</p>
                      <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0', statusColors[item.status] || 'bg-muted text-muted-foreground')}>
                        {projectStatuses[item.status] || item.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {item.client_name && <span>{item.client_name}</span>}
                      {item.project_date && <span className="flex items-center gap-1"><CalIcon className="h-3 w-3" />{format(new Date(item.project_date), 'dd.MM.yyyy')}</span>}
                      {item.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.location}</span>}
                      {item.total_value > 0 && <span className="flex items-center gap-1"><Banknote className="h-3 w-3" />{item.total_value} RON</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)}><Edit2 className="h-3.5 w-3.5" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Șterge proiectul?</AlertDialogTitle>
                          <AlertDialogDescription>Această acțiune este ireversibilă.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Anulează</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(item.id)}>Șterge</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
