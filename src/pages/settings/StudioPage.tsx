import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

export default function StudioPage() {
  const { workspaceId, workspace } = useWorkspace();
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', currency: 'RON' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (workspace) {
      setForm({
        name: workspace.name || '', email: workspace.email || '', phone: workspace.phone || '',
        city: workspace.city || '', currency: workspace.currency || 'RON',
      });
    }
  }, [workspace]);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!workspaceId) return;
    setSaving(true);
    const { error } = await supabase.from('workspaces').update({
      name: form.name, email: form.email, phone: form.phone, city: form.city, currency: form.currency,
    }).eq('id', workspaceId);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Setări salvate!');
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-1">Studio</h1>
      <p className="text-sm text-muted-foreground mb-6">Configurările studioului tău</p>
      <Card className="max-w-lg">
        <CardContent className="p-4 space-y-4">
          <div><Label>Nume studio</Label><Input value={form.name} onChange={e => set('name', e.target.value)} className="mt-1.5" /></div>
          <div><Label>Email studio</Label><Input value={form.email} onChange={e => set('email', e.target.value)} placeholder="contact@studio.ro" className="mt-1.5" /></div>
          <div><Label>Telefon</Label><Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+40 7xx xxx xxx" className="mt-1.5" /></div>
          <div><Label>Oraș</Label><Input value={form.city} onChange={e => set('city', e.target.value)} placeholder="Cluj-Napoca" className="mt-1.5" /></div>
          <div><Label>Monedă</Label>
            <Select value={form.currency} onValueChange={v => set('currency', v)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="RON">RON</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Se salvează...' : 'Salvează'}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
