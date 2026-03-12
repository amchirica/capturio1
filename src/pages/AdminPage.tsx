import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  BarChart3, Users, UserPlus, FolderKanban, FileText, CreditCard,
  Activity, Trash2, Download, RefreshCw, Shield, Clock, TrendingUp,
  MessageSquare, CheckSquare, Camera, Copy, AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';

export default function AdminPage() {
  const { user } = useAuth();
  const { workspaceId, workspace, loading: wsLoading } = useWorkspace();
  const [stats, setStats] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ table: string; id: string; name: string } | null>(null);

  // Table data for data management
  const [tableData, setTableData] = useState<Record<string, any[]>>({});
  const [selectedTable, setSelectedTable] = useState('leads');

  const tables = [
    { key: 'leads', label: 'Leads', icon: UserPlus },
    { key: 'projects', label: 'Projects', icon: FolderKanban },
    { key: 'quotes', label: 'Quotes', icon: FileText },
    { key: 'payments', label: 'Payments', icon: CreditCard },
    { key: 'tasks', label: 'Tasks', icon: CheckSquare },
    { key: 'equipment', label: 'Equipment', icon: Camera },
    { key: 'templates', label: 'Templates', icon: Copy },
    { key: 'contracts', label: 'Contracts', icon: FileText },
  ];

  useEffect(() => {
    if (!workspaceId) return;
    fetchAll();
  }, [workspaceId]);

  const fetchAll = async () => {
    if (!workspaceId) return;
    setLoading(true);

    const [
      leadsRes, projectsRes, quotesRes, paymentsRes,
      tasksRes, equipmentRes, templatesRes, contractsRes,
      membersRes, activitiesRes, teamRes,
    ] = await Promise.all([
      supabase.from('leads').select('*').eq('workspace_id', workspaceId),
      supabase.from('projects').select('*').eq('workspace_id', workspaceId),
      supabase.from('quotes').select('*').eq('workspace_id', workspaceId),
      supabase.from('payments').select('*').eq('workspace_id', workspaceId),
      supabase.from('tasks').select('*').eq('workspace_id', workspaceId),
      supabase.from('equipment').select('*').eq('workspace_id', workspaceId),
      supabase.from('templates').select('*').eq('workspace_id', workspaceId),
      supabase.from('contracts').select('*').eq('workspace_id', workspaceId),
      supabase.from('workspace_members').select('*').eq('workspace_id', workspaceId),
      supabase.from('activities').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }).limit(50),
      supabase.from('team_members').select('*').eq('workspace_id', workspaceId),
    ]);

    const leads = leadsRes.data || [];
    const projects = projectsRes.data || [];
    const quotes = quotesRes.data || [];
    const payments = paymentsRes.data || [];
    const tasks = tasksRes.data || [];
    const equipment = equipmentRes.data || [];
    const templates = templatesRes.data || [];
    const contracts = contractsRes.data || [];
    const team = teamRes.data || [];

    const pipelineValue = leads
      .filter((l: any) => !['pierdut', 'livrat', 'lost', 'delivered'].includes(l.status))
      .reduce((s: number, l: any) => s + Number(l.estimated_budget || 0), 0);

    const totalRevenue = payments
      .filter((p: any) => p.status === 'achitat' || p.status === 'paid')
      .reduce((s: number, p: any) => s + Number(p.amount || 0), 0);

    const pendingPayments = payments
      .filter((p: any) => p.status !== 'achitat' && p.status !== 'paid')
      .reduce((s: number, p: any) => s + Number(p.amount || 0), 0);

    setStats({
      leads: leads.length,
      projects: projects.length,
      quotes: quotes.length,
      payments: payments.length,
      tasks: tasks.length,
      equipment: equipment.length,
      templates: templates.length,
      contracts: contracts.length,
      team: team.length,
      pipelineValue,
      totalRevenue,
      pendingPayments,
      conversionRate: leads.length > 0
        ? Math.round((leads.filter((l: any) => ['confirmat', 'confirmed', 'in_desfasurare', 'in_progress', 'livrat', 'delivered'].includes(l.status)).length / leads.length) * 100)
        : 0,
    });

    setTableData({
      leads, projects, quotes, payments, tasks, equipment, templates, contracts,
    });

    setMembers(membersRes.data || []);
    setActivities(activitiesRes.data || []);
    setLoading(false);
  };

  const handleDeleteRecord = async () => {
    if (!deleteConfirm) return;
    const { table, id } = deleteConfirm;

    if (table === 'quotes') {
      await supabase.from('quote_items').delete().eq('quote_id', id);
    }

    const { error } = await supabase.from(table as any).delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Deleted', description: `Record deleted from ${table}.` });
      fetchAll();
    }
    setDeleteConfirm(null);
  };

  const handleExportCSV = (table: string) => {
    const data = tableData[table];
    if (!data || data.length === 0) {
      toast({ title: 'No data', description: 'Nothing to export.' });
      return;
    }
    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(','),
      ...data.map((row: any) =>
        headers.map(h => {
          const val = row[h];
          return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : (val ?? '');
        }).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${table}-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Exported', description: `${table} exported as CSV.` });
  };

  const isOwner = workspace?.owner_id === user?.id;

  if (wsLoading || loading) {
    return (
      <div className="p-4 lg:p-8 space-y-4">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  const actionTypeLabels: Record<string, string> = {
    message_copied: 'Message copied',
    whatsapp_opened: 'WhatsApp opened',
  };

  const overviewMetrics = [
    { label: 'Total Leads', value: stats?.leads || 0, icon: UserPlus, color: 'text-info' },
    { label: 'Projects', value: stats?.projects || 0, icon: FolderKanban, color: 'text-success' },
    { label: 'Quotes', value: stats?.quotes || 0, icon: FileText, color: 'text-primary' },
    { label: 'Contracts', value: stats?.contracts || 0, icon: FileText, color: 'text-accent-foreground' },
    { label: 'Tasks', value: stats?.tasks || 0, icon: CheckSquare, color: 'text-warning' },
    { label: 'Team Members', value: stats?.team || 0, icon: Users, color: 'text-primary' },
    { label: 'Equipment', value: stats?.equipment || 0, icon: Camera, color: 'text-muted-foreground' },
    { label: 'Templates', value: stats?.templates || 0, icon: Copy, color: 'text-info' },
  ];

  const financialMetrics = [
    { label: 'Pipeline Value', value: `${(stats?.pipelineValue || 0).toLocaleString()} ${workspace?.currency || 'RON'}`, icon: TrendingUp, color: 'text-primary' },
    { label: 'Total Revenue', value: `${(stats?.totalRevenue || 0).toLocaleString()} ${workspace?.currency || 'RON'}`, icon: CreditCard, color: 'text-success' },
    { label: 'Pending Payments', value: `${(stats?.pendingPayments || 0).toLocaleString()} ${workspace?.currency || 'RON'}`, icon: Clock, color: 'text-warning' },
    { label: 'Conversion Rate', value: `${stats?.conversionRate || 0}%`, icon: BarChart3, color: 'text-info' },
  ];

  const getTableColumns = (table: string): string[] => {
    const columnMap: Record<string, string[]> = {
      leads: ['name', 'email', 'phone', 'status', 'category', 'city', 'created_at'],
      projects: ['name', 'client_name', 'status', 'project_date', 'total_value', 'created_at'],
      quotes: ['title', 'client_name', 'status', 'currency', 'created_at'],
      payments: ['client_name', 'amount', 'status', 'due_date', 'created_at'],
      tasks: ['title', 'status', 'priority', 'assigned_to', 'due_date'],
      equipment: ['name', 'category', 'brand', 'status', 'value'],
      templates: ['name', 'category', 'channel', 'is_default'],
      contracts: ['title', 'client_name', 'status', 'total_value', 'created_at'],
    };
    return columnMap[table] || ['id'];
  };

  const getDisplayName = (row: any) => {
    return row.name || row.title || row.client_name || row.id?.slice(0, 8) || '—';
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Admin Panel
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Workspace overview and data management
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchAll}>
          <RefreshCw className="h-4 w-4 mr-1.5" />
          Refresh
        </Button>
      </div>

      {/* Workspace Info */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Workspace</p>
              <p className="font-semibold">{workspace?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Plan</p>
              <Badge variant={workspace?.plan === 'premium' ? 'default' : 'secondary'}>
                {workspace?.plan?.toUpperCase() || 'FREE'}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <Badge variant={workspace?.subscription_status === 'active' ? 'default' : 'outline'}>
                {workspace?.subscription_status || '—'}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Currency</p>
              <p className="font-medium">{workspace?.currency || 'RON'}</p>
            </div>
            {workspace?.trial_end && (
              <div>
                <p className="text-xs text-muted-foreground">Trial End</p>
                <p className="font-medium">{format(new Date(workspace.trial_end), 'MMM d, yyyy')}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">Members</p>
              <p className="font-medium">{members.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
          <TabsTrigger value="data">Data Management</TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Records</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {overviewMetrics.map((m) => (
                <Card key={m.label}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <m.icon className={cn('h-5 w-5', m.color)} />
                    </div>
                    <p className="text-2xl font-bold tracking-tight">{m.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Financials</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {financialMetrics.map((m) => (
                <Card key={m.label}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <m.icon className={cn('h-5 w-5', m.color)} />
                    </div>
                    <p className="text-2xl font-bold tracking-tight">{m.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* MEMBERS TAB */}
        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Workspace Members</CardTitle>
            </CardHeader>
            <CardContent>
              {members.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No members found.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="font-mono text-xs">{m.user_id.slice(0, 12)}…</TableCell>
                        <TableCell>
                          <Badge variant={m.role === 'owner' ? 'default' : 'secondary'}>{m.role}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(m.created_at), 'MMM d, yyyy')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ACTIVITY LOG TAB */}
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Recent Activity ({activities.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No activity yet.</p>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {activities.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                      <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">
                          <span className="font-medium">
                            {actionTypeLabels[a.action_type] || a.action_type}
                          </span>
                          {a.template_name && (
                            <span className="text-muted-foreground"> — {a.template_name}</span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.entity_type} · {format(new Date(a.created_at), 'MMM d, yyyy HH:mm')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* DATA MANAGEMENT TAB */}
        <TabsContent value="data" className="space-y-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {tables.map((t) => (
              <Button
                key={t.key}
                variant={selectedTable === t.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedTable(t.key)}
              >
                <t.icon className="h-4 w-4 mr-1.5" />
                {t.label}
                <Badge variant="secondary" className="ml-1.5 text-[10px]">
                  {tableData[t.key]?.length || 0}
                </Badge>
              </Button>
            ))}
          </div>

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">{tables.find(t => t.key === selectedTable)?.label} ({tableData[selectedTable]?.length || 0})</CardTitle>
              <Button variant="outline" size="sm" onClick={() => handleExportCSV(selectedTable)}>
                <Download className="h-4 w-4 mr-1.5" />
                Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              {(!tableData[selectedTable] || tableData[selectedTable].length === 0) ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No records.</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {getTableColumns(selectedTable).map((col) => (
                          <TableHead key={col} className="text-xs whitespace-nowrap">
                            {col.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                          </TableHead>
                        ))}
                        {isOwner && <TableHead className="w-10" />}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tableData[selectedTable].slice(0, 100).map((row: any) => (
                        <TableRow key={row.id}>
                          {getTableColumns(selectedTable).map((col) => (
                            <TableCell key={col} className="text-sm max-w-[200px] truncate">
                              {col === 'created_at' || col === 'due_date' || col === 'project_date'
                                ? (row[col] ? format(new Date(row[col]), 'MMM d, yyyy') : '—')
                                : col === 'is_default'
                                ? (row[col] ? 'Yes' : 'No')
                                : (row[col] ?? '—')}
                            </TableCell>
                          ))}
                          {isOwner && (
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive"
                                onClick={() => setDeleteConfirm({
                                  table: selectedTable,
                                  id: row.id,
                                  name: getDisplayName(row),
                                })}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete confirm dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Deletion
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <strong>{deleteConfirm?.name}</strong> from <strong>{deleteConfirm?.table}</strong>? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteRecord}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
