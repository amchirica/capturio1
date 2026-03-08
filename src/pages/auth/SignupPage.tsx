import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Aperture } from 'lucide-react';
import { toast } from 'sonner';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, user } = useAuth();
  const navigate = useNavigate();

  if (user) { navigate('/dashboard', { replace: true }); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Parolele nu coincid'); return; }
    setLoading(true);
    try {
      await signup(name, email, password);
      toast.success('Cont creat cu succes!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Eroare la crearea contului');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Aperture className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Creează cont Kapturio Copilot</h1>
          <p className="text-sm text-muted-foreground mt-1.5">Tot business-ul tău foto-video, într-un singur loc.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nume complet</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ion Popescu" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@studio.ro" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="password">Parolă</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="confirm">Confirmă parola</Label>
            <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" required className="mt-1.5" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Se creează...' : 'Creează cont'}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Ai deja cont?{' '}
          <Link to="/login" className="text-primary hover:underline font-medium">Intră în cont</Link>
        </p>
      </div>
    </div>
  );
}
