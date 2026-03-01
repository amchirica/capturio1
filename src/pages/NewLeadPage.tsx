import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { categoryLabels, formatLabels, sourceLabels, ProjectCategory, ProjectFormat, LeadSource } from '@/lib/mock-data';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

export default function NewLeadPage() {
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', category: 'altele', format: 'foto', source: 'altele',
    project_date: '', city: '', location: '', estimated_guests: '', estimated_budget: '', notes: '', project_type: '',
  });

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId) { toast.error('Workspace nu a fost găsit'); return; }
    setLoading(true);
    const { error } = await supabase.from('leads').insert({
      workspace_id: workspaceId,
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
    });
    setLoading(false);
    if (error) { toast.error('Eroare: ' + error.message); return; }
    toast.success('Lead adăugat cu succes!');
    navigate('/leads');
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')}><ArrowLeft className="h-5 w-5" /></Button>
        <h1 className="text-xl font-bold tracking-tight">Lead nou</h1>
      </div>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <Label>Nume client *</Label>
          <Input placeholder="ex: Maria & Andrei" required className="mt-1.5" value={form.name} onChange={e => set('name', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Telefon</Label><Input placeholder="+40 7xx xxx xxx" className="mt-1.5" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
          <div><Label>Email</Label><Input type="email" placeholder="email@client.ro" className="mt-1.5" value={form.email} onChange={e => set('email', e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Categorie proiect</Label>
            <Select value={form.category} onValueChange={v => set('category', v)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.entries(categoryLabels) as [ProjectCategory, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Format</Label>
            <Select value={form.format} onValueChange={v => set('format', v)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.entries(formatLabels) as [ProjectFormat, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Sursă</Label>
          <Select value={form.source} onValueChange={v => set('source', v)}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(Object.entries(sourceLabels) as [LeadSource, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Data proiectului</Label><Input type="date" className="mt-1.5" value={form.project_date} onChange={e => set('project_date', e.target.value)} /></div>
          <div><Label>Oraș</Label><Input placeholder="ex: Cluj-Napoca" className="mt-1.5" value={form.city} onChange={e => set('city', e.target.value)} /></div>
        </div>
        <div><Label>Locație</Label><Input placeholder="ex: Casa Tiff" className="mt-1.5" value={form.location} onChange={e => set('location', e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Participanți estimativ</Label><Input type="number" placeholder="0" className="mt-1.5" value={form.estimated_guests} onChange={e => set('estimated_guests', e.target.value)} /></div>
          <div><Label>Buget estimat (RON)</Label><Input type="number" placeholder="0" className="mt-1.5" value={form.estimated_budget} onChange={e => set('estimated_budget', e.target.value)} /></div>
        </div>
        <div><Label>Notițe</Label><Textarea placeholder="Detalii suplimentare..." className="mt-1.5" rows={3} value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading}>{loading ? 'Se salvează...' : 'Salvează lead'}</Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/leads')}>Anulează</Button>
        </div>
      </form>
    </div>
  );
}
