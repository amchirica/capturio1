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

export default function NewLeadPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Lead adăugat cu succes!');
      navigate('/leads');
    }, 500);
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold tracking-tight">Lead nou</h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <Label>Nume client *</Label>
          <Input placeholder="ex: Maria & Andrei" required className="mt-1.5" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Telefon</Label>
            <Input placeholder="+40 7xx xxx xxx" className="mt-1.5" />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" placeholder="email@client.ro" className="mt-1.5" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Categorie proiect</Label>
            <Select>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="Alege..." /></SelectTrigger>
              <SelectContent>
                {(Object.entries(categoryLabels) as [ProjectCategory, string][]).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Format</Label>
            <Select>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder="Alege..." /></SelectTrigger>
              <SelectContent>
                {(Object.entries(formatLabels) as [ProjectFormat, string][]).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Sursă</Label>
          <Select>
            <SelectTrigger className="mt-1.5"><SelectValue placeholder="Alege..." /></SelectTrigger>
            <SelectContent>
              {(Object.entries(sourceLabels) as [LeadSource, string][]).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Data proiectului</Label>
            <Input type="date" className="mt-1.5" />
          </div>
          <div>
            <Label>Oraș</Label>
            <Input placeholder="ex: Cluj-Napoca" className="mt-1.5" />
          </div>
        </div>
        <div>
          <Label>Locație</Label>
          <Input placeholder="ex: Casa Tiff" className="mt-1.5" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Participanți estimativ</Label>
            <Input type="number" placeholder="0" className="mt-1.5" />
          </div>
          <div>
            <Label>Buget estimat (RON)</Label>
            <Input type="number" placeholder="0" className="mt-1.5" />
          </div>
        </div>
        <div>
          <Label>Notițe</Label>
          <Textarea placeholder="Detalii suplimentare..." className="mt-1.5" rows={3} />
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading}>
            {loading ? 'Se salvează...' : 'Salvează lead'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/leads')}>
            Anulează
          </Button>
        </div>
      </form>
    </div>
  );
}
