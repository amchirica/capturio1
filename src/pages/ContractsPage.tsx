import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { FileSignature, Plus, Trash2, Edit2, Eye, Check, Send, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { format } from 'date-fns';

const contractStatuses: Record<string, string> = {
  draft: 'Draft',
  trimis: 'Trimis',
  semnat: 'Semnat',
  anulat: 'Anulat',
};

const contractStatusColors: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  trimis: 'bg-warning/15 text-warning',
  semnat: 'bg-success/15 text-success',
  anulat: 'bg-destructive/15 text-destructive',
};

const defaultTemplate = `CONTRACT DE PRESTĂRI SERVICII FOTO/VIDEO

Între:
Prestator: [STUDIO_NAME]
Client: [CLIENT_NAME]

Eveniment: [EVENT_TYPE]
Data eveniment: [EVENT_DATE]
Locație: [LOCATION]

Valoare contract: [TOTAL_VALUE] RON

Servicii incluse:
- [SERVICES]

Termeni și condiții:
1. Avansul de 30% este necesar pentru confirmarea rezervării.
2. Restul sumei se achită cu cel puțin 7 zile înainte de eveniment.
3. Livrarea materialelor se face în termen de 30-60 de zile lucrătoare.
4. Clientul este de acord cu utilizarea materialelor în portofoliul prestatorului.

Semnătură prestator: ____________________
Semnătură client: ____________________

Data: [TODAY]`;

const emptyForm = {
  title: 'Contract prestări servicii',
  client_name: '', client_email: '', content: defaultTemplate,
  status: 'draft', total_value: '', event_date: '', notes: '',
  project_id: '', lead_id: '', signer_name: '',
};

export default function ContractsPage() {
  const { workspaceId, workspace } = useWorkspace();
  const [items, setItems] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [viewItem, setViewItem] = useState<any>(null);
  const [signOpen, setSignOpen] = useState(false);
  const [signItem, setSignItem] = useState<any>(null);
  const [signerName, setSignerName] = useState('');
  const [editItem, setEditItem] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const [{ data: contracts }, { data: proj }, { data: lds }] = await Promise.all([
      supabase.from('contracts').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      supabase.from('projects').select('id, name, client_name').eq('workspace_id', workspaceId).order('name'),
      supabase.from('leads').select('id, name').eq('workspace_id', workspaceId).order('name'),
    ]);
    setItems(contracts || []);
    setProjects(proj || []);
    setLeads(lds || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const openNew = () => {
    setEditItem(null);
    const content = defaultTemplate
      .replace('[STUDIO_NAME]', workspace?.name || 'Studio')
      .replace('[TODAY]', format(new Date(), 'dd.MM.yyyy'));
    setForm({ ...emptyForm, content });
    setOpen(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({
      title: item.title, client_name: item.client_name, client_email: item.client_email || '',
      content: item.content, status: item.status, total_value: String(item.total_value || ''),
      event_date: item.event_date || '', notes: item.notes || '',
      project_id: item.project_id || '', lead_id: item.lead_id || '', signer_name: item.signer_name || '',
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!workspaceId || !form.client_name) { toast.error('Numele clientului este obligatoriu'); return; }
    setSaving(true);
    const payload = {
      workspace_id: workspaceId, title: form.title, client_name: form.client_name,
      client_email: form.client_email, content: form.content, status: form.status,
      total_value: Number(form.total_value) || 0, event_date: form.event_date || null,
      notes: form.notes, project_id: form.project_id || null, lead_id: form.lead_id || null,
    };

    if (editItem) {
      const { error } = await supabase.from('contracts').update(payload).eq('id', editItem.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Contract actualizat!');
    } else {
      const { error } = await supabase.from('contracts').insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Contract creat!');
    }
    setSaving(false);
    setOpen(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('contracts').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Contract șters');
    fetchData();
  };

  const handleMarkSent = async (item: any) => {
    const { error } = await supabase.from('contracts').update({ status: 'trimis', sent_at: new Date().toISOString() }).eq('id', item.id);
    if (error) { toast.error(error.message); return; }
    toast.success('Contract marcat ca trimis');
    fetchData();
  };

  const handleSign = async () => {
    if (!signItem || !signerName.trim()) { toast.error('Numele semnatarului este obligatoriu'); return; }
    const { error } = await supabase.from('contracts').update({
      status: 'semnat', signed_at: new Date().toISOString(),
      signer_name: signerName, signature_data: `Semnat digital de ${signerName} la ${format(new Date(), 'dd.MM.yyyy HH:mm')}`,
    }).eq('id', signItem.id);
    if (error) { toast.error(error.message); return; }
    toast.success('Contract semnat!');
    setSignOpen(false);
    setSignerName('');
    fetchData();
  };

  const handleCopy = (item: any) => {
    const text = item.content
      .replace('[CLIENT_NAME]', item.client_name)
      .replace('[EVENT_DATE]', item.event_date ? format(new Date(item.event_date), 'dd.MM.yyyy') : '___')
      .replace('[TOTAL_VALUE]', String(item.total_value || '___'))
      .replace('[LOCATION]', '___')
      .replace('[EVENT_TYPE]', '___')
      .replace('[SERVICES]', '___');
    navigator.clipboard.writeText(text);
    toast.success('Contract copiat în clipboard');
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Contracte</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items.length} contracte</p>
        </div>
        <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Contract nou</Button>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editItem ? 'Editează contract' : 'Contract nou'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Titlu</Label><Input className="mt-1" value={form.title} onChange={e => set('title', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Client *</Label><Input className="mt-1" value={form.client_name} onChange={e => set('client_name', e.target.value)} placeholder="Nume client" /></div>
              <div><Label>Email client</Label><Input className="mt-1" value={form.client_email} onChange={e => set('client_email', e.target.value)} placeholder="email@client.ro" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Proiect asociat</Label>
                <Select value={form.project_id} onValueChange={v => {
                  set('project_id', v === 'none' ? '' : v);
                  const proj = projects.find(p => p.id === v);
                  if (proj && !form.client_name) set('client_name', proj.client_name);
                }}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Fără" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Fără</SelectItem>
                    {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Lead asociat</Label>
                <Select value={form.lead_id} onValueChange={v => set('lead_id', v === 'none' ? '' : v)}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Fără" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Fără</SelectItem>
                    {leads.map(l => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Data eveniment</Label><Input type="date" className="mt-1" value={form.event_date} onChange={e => set('event_date', e.target.value)} /></div>
              <div><Label>Valoare (RON)</Label><Input type="number" className="mt-1" value={form.total_value} onChange={e => set('total_value', e.target.value)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(contractStatuses).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Conținut contract</Label><Textarea className="mt-1 font-mono text-xs" value={form.content} onChange={e => set('content', e.target.value)} rows={12} /></div>
            <div><Label>Notițe interne</Label><Textarea className="mt-1" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} /></div>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Se salvează...' : editItem ? 'Actualizează' : 'Creează contract'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewItem} onOpenChange={() => setViewItem(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{viewItem?.title}</DialogTitle></DialogHeader>
          {viewItem && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{viewItem.client_name}</span>
                <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', contractStatusColors[viewItem.status])}>
                  {contractStatuses[viewItem.status]}
                </span>
                {viewItem.signed_at && <span className="text-success text-xs">Semnat la {format(new Date(viewItem.signed_at), 'dd.MM.yyyy HH:mm')}</span>}
              </div>
              {viewItem.signer_name && <p className="text-xs text-muted-foreground">Semnat de: {viewItem.signer_name}</p>}
              <pre className="whitespace-pre-wrap text-xs font-mono bg-secondary/50 p-4 rounded-lg border border-border">{viewItem.content}</pre>
              {viewItem.signature_data && (
                <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
                  <p className="text-xs text-success font-medium">{viewItem.signature_data}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Sign Dialog */}
      <Dialog open={signOpen} onOpenChange={setSignOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Semnare contract</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Contractul „{signItem?.title}" pentru {signItem?.client_name} va fi marcat ca semnat.</p>
            <div><Label>Numele semnatarului *</Label><Input className="mt-1" value={signerName} onChange={e => setSignerName(e.target.value)} placeholder="Nume complet" /></div>
            <Button onClick={handleSign} className="w-full"><Check className="h-4 w-4 mr-1.5" />Semnează contractul</Button>
          </div>
        </DialogContent>
      </Dialog>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><FileSignature className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">Niciun contract încă</p>
          <p className="text-muted-foreground/60 text-xs mb-4">Creează primul tău contract</p>
          <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Contract nou</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <Card key={item.id} className="group">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-sm truncate">{item.title}</p>
                      <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0', contractStatusColors[item.status])}>
                        {contractStatuses[item.status]}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{item.client_name}</span>
                      {item.event_date && <span>{format(new Date(item.event_date), 'dd.MM.yyyy')}</span>}
                      {item.total_value > 0 && <span>{item.total_value} RON</span>}
                      {item.signer_name && <span className="text-success">✓ Semnat de {item.signer_name}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewItem(item)} title="Vizualizează"><Eye className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCopy(item)} title="Copiază"><Copy className="h-3.5 w-3.5" /></Button>
                    {item.status === 'draft' && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleMarkSent(item)} title="Marchează trimis"><Send className="h-3.5 w-3.5" /></Button>
                    )}
                    {(item.status === 'trimis' || item.status === 'draft') && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-success" onClick={() => { setSignItem(item); setSignerName(''); setSignOpen(true); }} title="Semnează">
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)}><Edit2 className="h-3.5 w-3.5" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Șterge contractul?</AlertDialogTitle>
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
