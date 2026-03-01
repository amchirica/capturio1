import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Phone, MessageSquare, Mail, Bell, FileText, FolderKanban, StickyNote, MapPin, Calendar, Users, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { statusLabels, statusColors, categoryLabels, formatLabels, sourceLabels, LeadStatus } from '@/lib/mock-data';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase.from('leads').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      setLead(data);
      setLoading(false);
    });
  }, [id]);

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
    { icon: Phone, label: 'Telefon', value: lead.phone || '-' },
    { icon: Mail, label: 'Email', value: lead.email || '-' },
    { icon: MapPin, label: 'Oraș', value: lead.city || '-' },
    { icon: MapPin, label: 'Locație', value: lead.location || '-' },
    { icon: Calendar, label: 'Data proiect', value: lead.project_date || '-' },
    { icon: Users, label: 'Participanți', value: lead.estimated_guests > 0 ? `~${lead.estimated_guests}` : '-' },
    { icon: Wallet, label: 'Buget estimat', value: Number(lead.estimated_budget) > 0 ? `${Number(lead.estimated_budget).toLocaleString()} RON` : '-' },
  ];

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')} className="shrink-0"><ArrowLeft className="h-5 w-5" /></Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight truncate">{lead.name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', statusColors[lead.status as LeadStatus])}>
              {statusLabels[lead.status as LeadStatus] || lead.status}
            </span>
            <span className="text-xs text-muted-foreground">
              {categoryLabels[lead.category as keyof typeof categoryLabels] || lead.category} · {formatLabels[lead.format as keyof typeof formatLabels] || lead.format}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {lead.phone && <Button size="sm" variant="secondary" onClick={() => window.open(`tel:${lead.phone}`)}><Phone className="h-4 w-4 mr-1.5" />Sună</Button>}
        {lead.phone && <Button size="sm" variant="secondary" onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\s/g, '')}`)}><MessageSquare className="h-4 w-4 mr-1.5" />WhatsApp</Button>}
        {lead.email && <Button size="sm" variant="secondary" onClick={() => window.open(`mailto:${lead.email}`)}><Mail className="h-4 w-4 mr-1.5" />Email</Button>}
      </div>

      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Detalii contact</h2>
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
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Informații proiect</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Tip proiect</span><span className="font-medium">{lead.project_type || '-'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Sursă</span><span className="font-medium">{sourceLabels[lead.source as keyof typeof sourceLabels] || lead.source}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Creat la</span><span className="font-medium">{new Date(lead.created_at).toLocaleDateString('ro-RO')}</span></div>
          </div>
        </CardContent>
      </Card>

      {lead.notes && (
        <Card>
          <CardContent className="p-4">
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2"><StickyNote className="h-4 w-4" />Notițe</h2>
            <p className="text-sm text-muted-foreground">{lead.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
