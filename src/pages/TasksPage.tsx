import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { CheckSquare, Plus, Trash2, Edit2, Circle, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { format } from 'date-fns';

const taskStatuses: Record<string, string> = { todo: 'De făcut', in_progress: 'În lucru', done: 'Finalizat' };
const taskPriorities: Record<string, string> = { low: 'Scăzută', normal: 'Normală', high: 'Urgentă' };
const priorityColors: Record<string, string> = { low: 'text-muted-foreground', normal: 'text-info', high: 'text-destructive' };
const statusIcons: Record<string, typeof Circle> = { todo: Circle, in_progress: Clock, done: CheckCircle2 };

const emptyForm = { title: '', description: '', status: 'todo', priority: 'normal', assigned_to: '', due_date: '', project_id: '' };

export default function TasksPage() {
  const { workspaceId } = useWorkspace();
  const [items, setItems] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [filter, setFilter] = useState('all');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const [{ data: tasks }, { data: proj }] = await Promise.all([
      supabase.from('tasks').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      supabase.from('projects').select('id, name').eq('workspace_id', workspaceId).order('name'),
    ]);
    setItems(tasks || []);
    setProjects(proj || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const openNew = () => { setEditItem(null); setForm({ ...emptyForm }); setOpen(true); };
  const openEdit = (item: any) => {
    setEditItem(item);
    setForm({ title: item.title, description: item.description || '', status: item.status, priority: item.priority, assigned_to: item.assigned_to || '', due_date: item.due_date || '', project_id: item.project_id || '' });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!workspaceId || !form.title) { toast.error('Titlul este obligatoriu'); return; }
    setSaving(true);
    const payload = { workspace_id: workspaceId, title: form.title, description: form.description, status: form.status, priority: form.priority, assigned_to: form.assigned_to, due_date: form.due_date || null, project_id: form.project_id || null };

    if (editItem) {
      const { error } = await supabase.from('tasks').update(payload).eq('id', editItem.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Task actualizat!');
    } else {
      const { error } = await supabase.from('tasks').insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Task creat!');
    }
    setSaving(false); setOpen(false); fetchData();
  };

  const toggleDone = async (item: any) => {
    const newStatus = item.status === 'done' ? 'todo' : 'done';
    await supabase.from('tasks').update({ status: newStatus }).eq('id', item.id);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success('Task șters'); fetchData();
  };

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter);
  const counts = { all: items.length, todo: items.filter(i => i.status === 'todo').length, in_progress: items.filter(i => i.status === 'in_progress').length, done: items.filter(i => i.status === 'done').length };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Taskuri</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{items.length} taskuri</p>
        </div>
        <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Task nou</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto">
        {[['all', 'Toate'], ['todo', 'De făcut'], ['in_progress', 'În lucru'], ['done', 'Finalizate']].map(([k, label]) => (
          <Button key={k} variant={filter === k ? 'default' : 'secondary'} size="sm" className="text-xs shrink-0" onClick={() => setFilter(k)}>
            {label} ({counts[k as keyof typeof counts]})
          </Button>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editItem ? 'Editează task' : 'Task nou'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Titlu *</Label><Input className="mt-1" value={form.title} onChange={e => set('title', e.target.value)} placeholder="ex: Editare album nuntă" /></div>
            <div><Label>Descriere</Label><Textarea className="mt-1" value={form.description} onChange={e => set('description', e.target.value)} rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(taskStatuses).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Prioritate</Label>
                <Select value={form.priority} onValueChange={v => set('priority', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(taskPriorities).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Asignat la</Label><Input className="mt-1" value={form.assigned_to} onChange={e => set('assigned_to', e.target.value)} placeholder="Nume" /></div>
              <div><Label>Deadline</Label><Input type="date" className="mt-1" value={form.due_date} onChange={e => set('due_date', e.target.value)} /></div>
            </div>
            <div><Label>Proiect asociat</Label>
              <Select value={form.project_id} onValueChange={v => set('project_id', v === 'none' ? '' : v)}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Fără" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Fără</SelectItem>
                  {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Se salvează...' : editItem ? 'Actualizează' : 'Creează task'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><CheckSquare className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">{filter === 'all' ? 'Niciun task încă' : 'Niciun task cu acest status'}</p>
          {filter === 'all' && <Button size="sm" className="mt-3" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />Task nou</Button>}
        </div>
      ) : (
        <div className="space-y-1.5">
          {filtered.map(item => {
            const Icon = statusIcons[item.status] || Circle;
            const projectName = projects.find(p => p.id === item.project_id)?.name;
            return (
              <Card key={item.id} className="group">
                <CardContent className="p-3 flex items-center gap-3">
                  <button onClick={() => toggleDone(item)} className="shrink-0">
                    <Icon className={cn('h-5 w-5 transition-colors', item.status === 'done' ? 'text-success' : item.status === 'in_progress' ? 'text-info' : 'text-muted-foreground hover:text-foreground')} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm font-medium truncate', item.status === 'done' && 'line-through text-muted-foreground')}>{item.title}</p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                      {item.priority !== 'normal' && <span className={priorityColors[item.priority]}>{taskPriorities[item.priority]}</span>}
                      {item.assigned_to && <span>{item.assigned_to}</span>}
                      {item.due_date && <span>{format(new Date(item.due_date), 'dd.MM')}</span>}
                      {projectName && <span className="text-primary/70">{projectName}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(item)}><Edit2 className="h-3 w-3" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="h-3 w-3" /></Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>Șterge task-ul?</AlertDialogTitle><AlertDialogDescription>Ireversibil.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Anulează</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(item.id)}>Șterge</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
