import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Camera, Plus, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { equipmentCategories, equipmentStatuses } from '@/lib/mock-data';

const emptyForm = { name: '', category: 'camera', brand: '', model: '', serial_number: '', value: '', notes: '' };

export default function EquipmentPage() {
  const { workspaceId } = useWorkspace();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const { data } = await supabase.from('equipment').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const openEdit = (item: any) => {
    setEditId(item.id);
    setForm({ name: item.name, category: item.category, brand: item.brand || '', model: item.model || '', serial_number: item.serial_number || '', value: item.value?.toString() || '', notes: item.notes || '' });
    setOpen(true);
  };

  const openNew = () => { setEditId(null); setForm(emptyForm); setOpen(true); };

  const handleSave = async () => {
    if (!workspaceId || !form.name) { toast.error('Numele este obligatoriu'); return; }
    setSaving(true);
    const payload = {
      name: form.name, category: form.category, brand: form.brand,
      model: form.model, serial_number: form.serial_number, value: Number(form.value) || 0, notes: form.notes,
    };
    const { error } = editId
      ? await supabase.from('equipment').update(payload).eq('id', editId)
      : await supabase.from('equipment').insert({ ...payload, workspace_id: workspaceId });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editId ? 'Echipament actualizat!' : 'Echipament adăugat!');
    setOpen(false);
    fetchData();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from('equipment').delete().eq('id', deleteId);
    if (error) { toast.error(error.message); return; }
    toast.success('Echipament șters!');
    setDeleteId(null);
    fetchData();
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Echipament</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items.length} echipamente</p>
        </div>
        <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Adaugă echipament</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Editează echipament' : 'Echipament nou'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nume *</Label><Input className="mt-1" value={form.name} onChange={e => set('name', e.target.value)} placeholder="ex: Canon R5" /></div>
            <div><Label>Categorie</Label>
              <Select value={form.category} onValueChange={v => set('category', v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(equipmentCategories).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Brand</Label><Input className="mt-1" value={form.brand} onChange={e => set('brand', e.target.value)} placeholder="Canon" /></div>
              <div><Label>Model</Label><Input className="mt-1" value={form.model} onChange={e => set('model', e.target.value)} placeholder="R5" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Serie/Inventar</Label><Input className="mt-1" value={form.serial_number} onChange={e => set('serial_number', e.target.value)} /></div>
              <div><Label>Valoare (RON)</Label><Input type="number" className="mt-1" value={form.value} onChange={e => set('value', e.target.value)} /></div>
            </div>
            <div><Label>Notițe</Label><Textarea className="mt-1" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} /></div>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Se salvează...' : 'Salvează'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ștergi echipamentul?</AlertDialogTitle>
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
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><Camera className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">Niciun echipament încă</p>
          <Button size="sm" className="mt-3" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Adaugă echipament</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{equipmentCategories[item.category] || item.category} · {item.brand} {item.model}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full',
                    item.status === 'disponibil' ? 'bg-success/15 text-success' :
                    item.status === 'rezervat' ? 'bg-warning/15 text-warning' :
                    'bg-muted text-muted-foreground'
                  )}>{equipmentStatuses[item.status] || item.status}</span>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(item)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => setDeleteId(item.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
