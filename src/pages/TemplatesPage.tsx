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
import { templateCategories, templateChannels } from '@/lib/messaging';
import { defaultTemplates } from '@/lib/seed-templates';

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
  const [form, setForm] = useState({ name: '', type: 'mesaj', channel: 'whatsapp', category: 'general', content: '' });
  const [seeding, setSeeding] = useState(false);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const { data } = await supabase.from('templates').select('*').eq('workspace_id', workspaceId).order('is_default', { ascending: false }).order('created_at', { ascending: false });
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const seedDefaults = async () => {
    if (!workspaceId) return;
    setSeeding(true);
    const inserts = defaultTemplates.map(t => ({
      ...t,
      workspace_id: workspaceId,
      type: 'whatsapp',
    }));
    const { error } = await supabase.from('templates').insert(inserts);
    setSeeding(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Default templates added!');
    fetchData();
  };

  const openEdit = (item: any) => {
    setEditId(item.id);
    setForm({ name: item.name, type: item.type, channel: item.channel || 'whatsapp', category: item.category || 'general', content: item.content || '' });
    setOpen(true);
  };

  const openNew = () => {
    if (!isPremium && items.filter(i => !i.is_default).length >= FREE_TEMPLATE_LIMIT) {
      toast.error(`Free plan limit: ${FREE_TEMPLATE_LIMIT} custom templates. Upgrade to Premium for unlimited.`);
      return;
    }
    setEditId(null);
    setForm({ name: '', type: 'whatsapp', channel: 'whatsapp', category: 'general', content: '' });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!workspaceId || !form.name) { toast.error('Name is required'); return; }
    if (!editId && !isPremium && items.filter(i => !i.is_default).length >= FREE_TEMPLATE_LIMIT) {
      toast.error(`Free plan limit: ${FREE_TEMPLATE_LIMIT} custom templates.`);
      return;
    }
    setSaving(true);
    const payload = { name: form.name, type: form.type, channel: form.channel, category: form.category, content: form.content };
    const { error } = editId
      ? await supabase.from('templates').update(payload).eq('id', editId)
      : await supabase.from('templates').insert({ ...payload, workspace_id: workspaceId });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editId ? 'Template updated!' : 'Template added!');
    setOpen(false);
    fetchData();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from('templates').delete().eq('id', deleteId);
    if (error) { toast.error(error.message); return; }
    toast.success('Template deleted!');
    setDeleteId(null);
    fetchData();
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  const customCount = items.filter(i => !i.is_default).length;
  const atLimit = !isPremium && customCount >= FREE_TEMPLATE_LIMIT;
  const hasDefaults = items.some(i => i.is_default);

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Templates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {items.length} templates
            {!isPremium && <span className="ml-1.5 text-warning">· max {FREE_TEMPLATE_LIMIT} custom in Free</span>}
          </p>
        </div>
        <div className="flex gap-2">
          {!hasDefaults && (
            <Button size="sm" variant="secondary" onClick={seedDefaults} disabled={seeding}>
              {seeding ? 'Loading...' : 'Load defaults'}
            </Button>
          )}
          <Button size="sm" onClick={openNew} disabled={atLimit}>
            {atLimit ? <><Lock className="h-4 w-4 mr-1.5" />Limit reached</> : <><Plus className="h-4 w-4 mr-1.5" />New template</>}
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Edit template' : 'New template'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Name *</Label><Input className="mt-1" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Initial Response" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Channel</Label>
                <Select value={form.channel} onValueChange={v => set('channel', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(templateChannels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Category</Label>
                <Select value={form.category} onValueChange={v => set('category', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(templateCategories).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Content</Label><Textarea className="mt-1" value={form.content} onChange={e => set('content', e.target.value)} rows={6} placeholder="Hi {{first_name}}, ..." /></div>
            <p className="text-xs text-muted-foreground">Variables: {'{{first_name}}'}, {'{{project_date}}'}, {'{{city}}'}, {'{{studio_name}}'}, {'{{offer_total}}'}, {'{{offer_currency}}'}</p>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete template?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><Copy className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">No templates yet</p>
          <p className="text-muted-foreground/60 text-xs mb-4">Load defaults to get started quickly</p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={seedDefaults} disabled={seeding}>{seeding ? 'Loading...' : 'Load defaults'}</Button>
            <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Create template</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm">{item.name}</p>
                    {item.is_default && <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">Default</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                      {templateChannels[item.channel] || item.channel || item.type}
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                      {templateCategories[item.category] || item.category || 'General'}
                    </span>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(item)}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => setDeleteId(item.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{item.content}</p>
                <Button size="sm" variant="ghost" className="mt-2 h-7 text-xs" onClick={() => { navigator.clipboard.writeText(item.content); toast.success('Copied!'); }}>
                  <Copy className="h-3 w-3 mr-1" />Copy
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
