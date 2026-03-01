import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-1">Profil</h1>
      <p className="text-sm text-muted-foreground mb-6">Informațiile contului tău</p>
      <Card className="max-w-lg">
        <CardContent className="p-4 space-y-4">
          <div>
            <Label>Nume</Label>
            <Input defaultValue={user?.name} className="mt-1.5" />
          </div>
          <div>
            <Label>Email</Label>
            <Input defaultValue={user?.email} className="mt-1.5" />
          </div>
          <div>
            <Label>Telefon</Label>
            <Input placeholder="+40 7xx xxx xxx" className="mt-1.5" />
          </div>
          <Button onClick={() => toast.success('Profil actualizat!')}>Salvează</Button>
        </CardContent>
      </Card>
    </div>
  );
}
