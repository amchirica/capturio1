import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
  UserPlus, Bell, FolderKanban, Clock, TrendingUp, CreditCard,
  Camera, Plus, ArrowRight, CheckSquare, Calendar,
} from 'lucide-react';
import { mockLeads, statusLabels, statusColors, categoryLabels } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const metrics = [
  { label: 'Lead-uri noi (7 zile)', value: '2', icon: UserPlus, href: '/leads', color: 'text-info' },
  { label: 'Follow-up restante', value: '3', icon: Bell, href: '/followups', color: 'text-primary' },
  { label: 'Proiecte confirmate', value: '1', icon: FolderKanban, href: '/projects', color: 'text-success' },
  { label: 'De livrat', value: '0', icon: Clock, href: '/projects', color: 'text-warning' },
  { label: 'Valoare pipeline', value: '15.300 RON', icon: TrendingUp, href: '/leads', color: 'text-primary' },
  { label: 'Avansuri în așteptare', value: '2.250 RON', icon: CreditCard, href: '/payments', color: 'text-warning' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const recentLeads = mockLeads.slice(0, 4);

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-xl lg:text-2xl font-bold tracking-tight">
          Salut, {user?.name} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Tot business-ul tău foto-video, într-un singur loc.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        {metrics.map((m) => (
          <Link key={m.label} to={m.href}>
            <Card className="hover:bg-secondary/50 transition-colors cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <m.icon className={cn('h-5 w-5', m.color)} />
                </div>
                <p className="text-2xl font-bold tracking-tight">{m.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Acțiuni rapide</h2>
        <div className="flex flex-wrap gap-2">
          <Link to="/leads/new">
            <Button size="sm" variant="secondary"><Plus className="h-4 w-4 mr-1.5" />Lead nou</Button>
          </Link>
          <Link to="/followups">
            <Button size="sm" variant="secondary"><Bell className="h-4 w-4 mr-1.5" />Follow-ups</Button>
          </Link>
          <Link to="/calendar">
            <Button size="sm" variant="secondary"><Calendar className="h-4 w-4 mr-1.5" />Calendar</Button>
          </Link>
          <Link to="/tasks">
            <Button size="sm" variant="secondary"><CheckSquare className="h-4 w-4 mr-1.5" />Taskuri</Button>
          </Link>
          <Link to="/equipment">
            <Button size="sm" variant="secondary"><Camera className="h-4 w-4 mr-1.5" />Echipament</Button>
          </Link>
        </div>
      </div>

      {/* Recent Leads */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Lead-uri recente</h2>
          <Link to="/leads" className="text-xs text-primary hover:underline flex items-center gap-1">
            Toate <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="space-y-2">
          {recentLeads.map((lead) => (
            <Link key={lead.id} to={`/leads/${lead.id}`}>
              <Card className="hover:bg-secondary/50 transition-colors cursor-pointer">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{lead.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {categoryLabels[lead.category]} · {lead.city}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', statusColors[lead.status])}>
                      {statusLabels[lead.status]}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Proiecte viitoare</h2>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-3">
            <FolderKanban className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Niciun proiect viitor</p>
          <Link to="/leads">
            <Button size="sm" variant="secondary" className="mt-3">
              <Plus className="h-4 w-4 mr-1.5" />Adaugă un lead
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
