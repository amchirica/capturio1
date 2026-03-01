import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function StudioPage() {
  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <h1 className="text-xl lg:text-2xl font-bold tracking-tight mb-1">Studio</h1>
      <p className="text-sm text-muted-foreground mb-6">Configurările studioului tău</p>
      <Card className="max-w-lg">
        <CardContent className="p-4 space-y-4">
          <div>
            <Label>Nume studio</Label>
            <Input defaultValue="Studio Foto" className="mt-1.5" />
          </div>
          <div>
            <Label>Email studio</Label>
            <Input placeholder="contact@studio.ro" className="mt-1.5" />
          </div>
          <div>
            <Label>Telefon</Label>
            <Input placeholder="+40 7xx xxx xxx" className="mt-1.5" />
          </div>
          <div>
            <Label>Oraș</Label>
            <Input placeholder="Cluj-Napoca" className="mt-1.5" />
          </div>
          <div>
            <Label>Monedă</Label>
            <Select defaultValue="ron">
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ron">RON</SelectItem>
                <SelectItem value="eur">EUR</SelectItem>
                <SelectItem value="usd">USD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => toast.success('Setări salvate!')}>Salvează</Button>
        </CardContent>
      </Card>
    </div>
  );
}
