import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Phone, MessageSquare, Mail, StickyNote, MapPin, Calendar, Users, Wallet, Pencil, Save, X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { statusLabels, statusColors, categoryLabels, formatLabels, sourceLabels, LeadStatus, ProjectCategory, ProjectFormat, LeadSource } from '@/lib/mock-data';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    if (!id) return;
    supabase.from('leads').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      setLead(data);
      if (data) setForm(data);
      setLoading(false);
    });
  }, [id]);

  const set = (k: string, v: string | number) => setForm((prev: any) => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('leads').update({
      name: form.name,
      phone: form.phone,
      email: form.email,
      category: form.category,
      format: form.format,
      source: form.source,
      project_type: form.project_type,
      project_date: form.project_date || null,
      city: form.city,
      location: form.location,
      estimated_guests: Number(form.estimated_guests) || 0,
      estimated_budget: Number(form.estimated_budget) || 0,
      notes: form.notes,
      status: form.status,
    }).eq('id', id!);
    setSaving(false);
    if (error) { toast.error('Eroare: ' + error.message); return; }
    toast.success('Lead actualizat!');
    setLead(form);
    setEditing(false);
  };

  const handleDelete = async () => {
    const { error } = await supabase.from('leads').delete().eq('id', id!);
    if (error) { toast.error('Eroare: ' + error.message); return; }
    toast.success('Lead șters!');
    navigate('/leads');
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-8 animate-fade-in space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="p-4 lg:p-8 animate-fade-in text-center py-20">
        <p className="text-muted-foreground">Lead-ul nu a fost găsit</p>
        <Link to="/leads"><Button variant="secondary" className="mt-4">Înapoi la lead-uri</Button></Link>
      </div>
    );
  }

  const details = [
    { icon: Phone, label: 'Telefon', value: lead.phone || '-', field: 'phone' },
    { icon: Mail, label: 'Email', value: lead.email || '-', field: 'email' },
    { icon: MapPin, label: 'Oraș', value: lead.city || '-', field: 'city' },
    { icon: MapPin, label: 'Locație', value: lead.location || '-', field: 'location' },
    { icon: Calendar, label: 'Data proiect', value: lead.project_date || '-', field: 'project_date' },
    { icon: Users, label: 'Participanți', value: lead.estimated_guests > 0 ? `~${lead.estimated_guests}` : '-', field: 'estimated_guests' },
    { icon: Wallet, label: 'Buget estimat', value: Number(lead.estimated_budget) > 0 ? `${Number(lead.estimated_budget).toLocaleString()} RON` : '-', field: 'estimated_budget' },
  ];

  const allStatuses: LeadStatus[] = ['nou', 'contactat', 'ofertat', 'follow_up', 'negociere', 'confirmat', 'in_desfasurare', 'livrat', 'pierdut'];

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')} className="shrink-0"><ArrowLeft className="h-5 w-5" /></Button>
        <div className="min-w-0 flex-1">
          {editing ? (
            <Input value={form.name} onChange={e => set('name', e.target.value)} className="text-xl font-bold" />
          ) : (
            <h1 className="text-xl font-bold tracking-tight truncate">{lead.name}</h1>
          )}
          <div className="flex items-center gap-2 mt-0.5">
            {editing ? (
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger className="w-auto h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {allStatuses.map(s => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', statusColors[lead.status as LeadStatus])}>
                {statusLabels[lead.status as LeadStatus] || lead.status}
              </span>
            )}
            {!editing && (
              <span className="text-xs text-muted-foreground">
                {categoryLabels[lead.category as keyof typeof categoryLabels] || lead.category} · {formatLabels[lead.format as keyof typeof formatLabels] || lead.format}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1.5">
          {editing ? (
            <>
              <Button size="sm" onClick={handleSave} disabled={saving}><Save className="h-4 w-4 mr-1" />{saving ? 'Se salvează...' : 'Salvează'}</Button>
              <Button size="sm" variant="ghost" onClick={() => { setForm(lead); setEditing(false); }}><X className="h-4 w-4" /></Button>
            </>
          ) : (
            <>
              <Button size="sm" variant="secondary" onClick={() => setEditing(true)}><Pencil className="h-4 w-4 mr-1" />Editează</Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Șterge lead-ul?</AlertDialogTitle>
                    <AlertDialogDescription>Această acțiune este permanentă și nu poate fi anulată.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Anulează</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Șterge</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {!editing && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {lead.phone && <Button size="sm" variant="secondary" onClick={() => window.open(`tel:${lead.phone}`)}><Phone className="h-4 w-4 mr-1.5" />Sună</Button>}
          {lead.phone && <Button size="sm" variant="secondary" onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\s/g, '')}`)}><MessageSquare className="h-4 w-4 mr-1.5" />WhatsApp</Button>}
          {lead.email && <Button size="sm" variant="secondary" onClick={() => window.open(`mailto:${lead.email}`)}><Mail className="h-4 w-4 mr-1.5" />Email</Button>}
        </div>
      )}

      {/* Contact Details */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Detalii contact</h2>
          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Telefon</Label><Input className="mt-1" value={form.phone || ''} onChange={e => set('phone', e.target.value)} /></div>
                <div><Label className="text-xs">Email</Label><Input className="mt-1" value={form.email || ''} onChange={e => set('email', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Oraș</Label><Input className="mt-1" value={form.city || ''} onChange={e => set('city', e.target.value)} /></div>
                <div><Label className="text-xs">Locație</Label><Input className="mt-1" value={form.location || ''} onChange={e => set('location', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Data proiect</Label><Input type="date" className="mt-1" value={form.project_date || ''} onChange={e => set('project_date', e.target.value)} /></div>
                <div><Label className="text-xs">Participanți</Label><Input type="number" className="mt-1" value={form.estimated_guests || ''} onChange={e => set('estimated_guests', e.target.value)} /></div>
              </div>
              <div><Label className="text-xs">Buget estimat (RON)</Label><Input type="number" className="mt-1" value={form.estimated_budget || ''} onChange={e => set('estimated_budget', e.target.value)} /></div>
            </div>
          ) : (
            <div className="space-y-3">
              {details.map((d) => (
                <div key={d.label} className="flex items-center gap-3">
                  <d.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{d.label}</p>
                    <p className="text-sm font-medium truncate">{d.value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Project Info */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Informații proiect</h2>
          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Categorie</Label>
                  <Select value={form.category || 'altele'} onValueChange={v => set('category', v)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.entries(categoryLabels) as [ProjectCategory, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Format</Label>
                  <Select value={form.format || 'foto'} onValueChange={v => set('format', v)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.entries(formatLabels) as [ProjectFormat, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-xs">Sursă</Label>
                <Select value={form.source || 'altele'} onValueChange={v => set('source', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(sourceLabels) as [LeadSource, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Tip proiect</Label><Input className="mt-1" value={form.project_type || ''} onChange={e => set('project_type', e.target.value)} /></div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Tip proiect</span><span className="font-medium">{lead.project_type || '-'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Sursă</span><span className="font-medium">{sourceLabels[lead.source as keyof typeof sourceLabels] || lead.source}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Creat la</span><span className="font-medium">{new Date(lead.created_at).toLocaleDateString('ro-RO')}</span></div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-2 flex items-center gap-2"><StickyNote className="h-4 w-4" />Notițe</h2>
          {editing ? (
            <Textarea rows={3} value={form.notes || ''} onChange={e => set('notes', e.target.value)} placeholder="Adaugă notițe..." />
          ) : (
            <p className="text-sm text-muted-foreground">{lead.notes || 'Fără notițe'}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
