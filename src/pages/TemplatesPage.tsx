import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Copy, Plus, Pencil, Trash2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useSubscription } from '@/hooks/useSubscription';

const templateTypes: Record<string, string> = {
  mesaj: 'Mesaj', oferta: 'Ofertă', whatsapp: 'WhatsApp', email: 'Email',
};

const FREE_TEMPLATE_LIMIT = 2;

export default function TemplatesPage() {
  const { workspaceId } = useWorkspace();
  const { isPremium } = useSubscription();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', type: 'mesaj', content: '' });

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const { data } = await supabase.from('templates').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const openEdit = (item: any) => {
    setEditId(item.id);
    setForm({ name: item.name, type: item.type, content: item.content || '' });
    setOpen(true);
  };

  const openNew = () => {
    if (!isPremium && items.length >= FREE_TEMPLATE_LIMIT) {
      toast.error(`Limita de ${FREE_TEMPLATE_LIMIT} templates pentru planul Free. Activează Premium pentru nelimitat.`);
      return;
    }
    setEditId(null);
    setForm({ name: '', type: 'mesaj', content: '' });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!workspaceId || !form.name) { toast.error('Numele este obligatoriu'); return; }
    if (!editId && !isPremium && items.length >= FREE_TEMPLATE_LIMIT) {
      toast.error(`Limita de ${FREE_TEMPLATE_LIMIT} templates pentru planul Free.`);
      return;
    }
    setSaving(true);
    const payload = { name: form.name, type: form.type, content: form.content };
    const { error } = editId
      ? await supabase.from('templates').update(payload).eq('id', editId)
      : await supabase.from('templates').insert({ ...payload, workspace_id: workspaceId });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editId ? 'Template actualizat!' : 'Template adăugat!');
    setOpen(false);
    fetchData();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from('templates').delete().eq('id', deleteId);
    if (error) { toast.error(error.message); return; }
    toast.success('Template șters!');
    setDeleteId(null);
    fetchData();
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  const atLimit = !isPremium && items.length >= FREE_TEMPLATE_LIMIT;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Templates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {items.length} șabloane
            {!isPremium && <span className="ml-1.5 text-warning">· max {FREE_TEMPLATE_LIMIT} în Free</span>}
          </p>
        </div>
        <Button size="sm" onClick={openNew} disabled={atLimit}>
          {atLimit ? <><Lock className="h-4 w-4 mr-1.5" />Limită atinsă</> : <><Plus className="h-4 w-4 mr-1.5" />Template nou</>}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Editează template' : 'Template nou'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nume *</Label><Input className="mt-1" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Răspuns inițial" /></div>
            <div><Label>Tip</Label>
              <Select value={form.type} onValueChange={v => set('type', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(templateTypes).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Conținut</Label><Textarea className="mt-1" value={form.content} onChange={e => set('content', e.target.value)} rows={6} placeholder="Bună {{first_name}}, ..." /></div>
            <p className="text-xs text-muted-foreground">Variabile: {'{{first_name}}'}, {'{{project_type}}'}, {'{{project_date}}'}, {'{{city}}'}, {'{{studio_name}}'}</p>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Se salvează...' : 'Salvează'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ștergi template-ul?</AlertDialogTitle>
            <AlertDialogDescription>Această acțiune nu poate fi anulată.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anulează</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Șterge</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><Copy className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">Niciun template încă</p>
          <Button size="sm" className="mt-3" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Creează template</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-sm">{item.name}</p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{templateTypes[item.type] || item.type}</span>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(item)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => setDeleteId(item.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{item.content}</p>
                <Button size="sm" variant="ghost" className="mt-2 h-7 text-xs" onClick={() => { navigator.clipboard.writeText(item.content); toast.success('Copiat!'); }}>
                  <Copy className="h-3 w-3 mr-1" />Copiază
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
