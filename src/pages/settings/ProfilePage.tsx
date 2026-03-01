import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle().then(({ data }) => {
      if (data) setProfile({ name: data.name || '', email: data.email || '', phone: data.phone || '' });
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({ name: profile.name, phone: profile.phone }).eq('user_id', user.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Profil actualizat!');
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-1">Profil</h1>
      <p className="text-sm text-muted-foreground mb-6">Informațiile contului tău</p>
      <Card className="max-w-lg">
        <CardContent className="p-4 space-y-4">
          <div><Label>Nume</Label><Input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className="mt-1.5" /></div>
          <div><Label>Email</Label><Input value={profile.email} disabled className="mt-1.5" /></div>
          <div><Label>Telefon</Label><Input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+40 7xx xxx xxx" className="mt-1.5" /></div>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Se salvează...' : 'Salvează'}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
