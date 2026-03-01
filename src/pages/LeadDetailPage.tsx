import { useParams, Link, useNavigate } from 'react-router-dom';
import { mockLeads, statusLabels, statusColors, categoryLabels, formatLabels, sourceLabels } from '@/lib/mock-data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Phone, MessageSquare, Mail, Bell, FileText, FolderKanban, StickyNote, MapPin, Calendar, Users, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lead = mockLeads.find((l) => l.id === id);

  if (!lead) {
    return (
      <div className="p-4 lg:p-8 animate-fade-in text-center py-20">
        <p className="text-muted-foreground">Lead-ul nu a fost găsit</p>
        <Link to="/leads"><Button variant="secondary" className="mt-4">Înapoi la lead-uri</Button></Link>
      </div>
    );
  }

  const details = [
    { icon: Phone, label: 'Telefon', value: lead.phone },
    { icon: Mail, label: 'Email', value: lead.email },
    { icon: MapPin, label: 'Oraș', value: lead.city },
    { icon: MapPin, label: 'Locație', value: lead.location },
    { icon: Calendar, label: 'Data proiect', value: lead.projectDate },
    { icon: Users, label: 'Participanți', value: lead.estimatedGuests > 0 ? `~${lead.estimatedGuests}` : '-' },
    { icon: Wallet, label: 'Buget estimat', value: lead.estimatedBudget > 0 ? `${lead.estimatedBudget.toLocaleString()} RON` : '-' },
  ];

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight truncate">{lead.name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', statusColors[lead.status])}>
              {statusLabels[lead.status]}
            </span>
            <span className="text-xs text-muted-foreground">
              {categoryLabels[lead.category]} · {formatLabels[lead.format]}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions - Sticky on mobile */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        <Button size="sm" variant="secondary" onClick={() => window.open(`tel:${lead.phone}`)}>
          <Phone className="h-4 w-4 mr-1.5" />Sună
        </Button>
        <Button size="sm" variant="secondary" onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\s/g, '')}`)}>
          <MessageSquare className="h-4 w-4 mr-1.5" />WhatsApp
        </Button>
        <Button size="sm" variant="secondary" onClick={() => window.open(`mailto:${lead.email}`)}>
          <Mail className="h-4 w-4 mr-1.5" />Email
        </Button>
        <Button size="sm" variant="secondary">
          <Bell className="h-4 w-4 mr-1.5" />Follow-up
        </Button>
        <Button size="sm" variant="secondary">
          <FileText className="h-4 w-4 mr-1.5" />Ofertă
        </Button>
        <Button size="sm" variant="secondary">
          <FolderKanban className="h-4 w-4 mr-1.5" />Confirmă
        </Button>
      </div>

      {/* Details */}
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

      {/* Source & Project Info */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Informații proiect</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tip proiect</span>
              <span className="font-medium">{lead.projectType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sursă</span>
              <span className="font-medium">{sourceLabels[lead.source]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Creat la</span>
              <span className="font-medium">{lead.createdAt}</span>
            </div>
            {lead.lastContactedAt && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ultimul contact</span>
                <span className="font-medium">{lead.lastContactedAt}</span>
              </div>
            )}
            {lead.nextFollowUpAt && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Următorul follow-up</span>
                <span className="font-medium text-primary">{lead.nextFollowUpAt}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {lead.notes && (
        <Card>
          <CardContent className="p-4">
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <StickyNote className="h-4 w-4" />Notițe
            </h2>
            <p className="text-sm text-muted-foreground">{lead.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
