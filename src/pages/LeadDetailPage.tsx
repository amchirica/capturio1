import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Phone, MessageSquare, Mail, StickyNote, MapPin, Calendar, Users, Wallet, Pencil, Save, X, Trash2, Copy, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { statusLabels, statusColors, categoryLabels, formatLabels, sourceLabels, LeadStatus, ProjectCategory, ProjectFormat, LeadSource } from '@/lib/mock-data';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { SendMessageModal } from '@/components/SendMessageModal';
import { buildWhatsAppLink } from '@/lib/messaging';
import { useWorkspace } from '@/hooks/useWorkspace';

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { workspaceId } = useWorkspace();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});
  const [messageOpen, setMessageOpen] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [showFollowUpPicker, setShowFollowUpPicker] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.from('leads').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      setLead(data);
      if (data) setForm(data);
      setLoading(false);
    });
  }, [id]);

  const fetchActivities = () => {
    if (!id) return;
    supabase
      .from('activities')
      .select('*')
      .eq('entity_id', id)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setActivities(data || []));
  };

  useEffect(() => { fetchActivities(); }, [id]);

  const set = (k: string, v: string | number) => setForm((prev: any) => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('leads').update({
      name: form.name, phone: form.phone, email: form.email,
      category: form.category, format: form.format, source: form.source,
      project_type: form.project_type, project_date: form.project_date || null,
      city: form.city, location: form.location,
      estimated_guests: Number(form.estimated_guests) || 0,
      estimated_budget: Number(form.estimated_budget) || 0,
      notes: form.notes, status: form.status,
      next_follow_up_at: form.next_follow_up_at || null,
    }).eq('id', id!);
    setSaving(false);
    if (error) { toast.error('Error: ' + error.message); return; }
    toast.success('Lead updated!');
    setLead(form);
    setEditing(false);
  };

  const handleDelete = async () => {
    const { error } = await supabase.from('leads').delete().eq('id', id!);
    if (error) { toast.error('Error: ' + error.message); return; }
    toast.success('Lead deleted!');
    navigate('/leads');
  };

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
        <p className="text-muted-foreground">Lead not found</p>
        <Link to="/leads"><Button variant="secondary" className="mt-4">Back to leads</Button></Link>
      </div>
    );
  }

  const details = [
    { icon: Phone, label: 'Phone', value: lead.phone || '-', field: 'phone' },
    { icon: Mail, label: 'Email', value: lead.email || '-', field: 'email' },
    { icon: MapPin, label: 'City', value: lead.city || '-', field: 'city' },
    { icon: MapPin, label: 'Location', value: lead.location || '-', field: 'location' },
    { icon: Calendar, label: 'Project date', value: lead.project_date || '-', field: 'project_date' },
    { icon: Users, label: 'Guests', value: lead.estimated_guests > 0 ? `~${lead.estimated_guests}` : '-', field: 'estimated_guests' },
    { icon: Wallet, label: 'Est. budget', value: Number(lead.estimated_budget) > 0 ? `${Number(lead.estimated_budget).toLocaleString()} RON` : '-', field: 'estimated_budget' },
    { icon: Clock, label: 'Next follow-up', value: lead.next_follow_up_at ? new Date(lead.next_follow_up_at).toLocaleDateString('en-GB') : 'Not set', field: 'next_follow_up_at' },
  ];

  const allStatuses: LeadStatus[] = ['nou', 'contactat', 'ofertat', 'follow_up', 'negociere', 'confirmat', 'in_desfasurare', 'livrat', 'pierdut'];

  const activityLabels: Record<string, string> = {
    message_copied: 'Message copied',
    whatsapp_opened: 'WhatsApp opened',
    email_opened: 'Email opened',
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')} className="shrink-0"><ArrowLeft className="h-5 w-5" /></Button>
        <div className="min-w-0 flex-1">
          {editing ? (
            <Input value={form.name} onChange={e => set('name', e.target.value)} className="text-xl font-bold" />
          ) : (
            <h1 className="text-xl font-bold tracking-tight truncate">{lead.name}</h1>
          )}
          <div className="flex items-center gap-2 mt-0.5">
            {editing ? (
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger className="w-auto h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {allStatuses.map(s => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', statusColors[lead.status as LeadStatus])}>
                {statusLabels[lead.status as LeadStatus] || lead.status}
              </span>
            )}
            {!editing && (
              <span className="text-xs text-muted-foreground">
                {categoryLabels[lead.category as keyof typeof categoryLabels] || lead.category} · {formatLabels[lead.format as keyof typeof formatLabels] || lead.format}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1.5">
          {editing ? (
            <>
              <Button size="sm" onClick={handleSave} disabled={saving}><Save className="h-4 w-4 mr-1" />{saving ? 'Saving...' : 'Save'}</Button>
              <Button size="sm" variant="ghost" onClick={() => { setForm(lead); setEditing(false); }}><X className="h-4 w-4" /></Button>
            </>
          ) : (
            <>
              <Button size="sm" variant="secondary" onClick={() => setEditing(true)}><Pencil className="h-4 w-4 mr-1" />Edit</Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete lead?</AlertDialogTitle>
                    <AlertDialogDescription>This action is permanent and cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {!editing && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1 flex-wrap">
          <Button size="sm" variant="default" onClick={() => setMessageOpen(true)}><MessageSquare className="h-4 w-4 mr-1.5" />Send Message</Button>
          {lead.phone && <Button size="sm" variant="secondary" onClick={() => window.open(`tel:${lead.phone}`)}><Phone className="h-4 w-4 mr-1.5" />Call</Button>}
          {lead.phone && <Button size="sm" variant="secondary" onClick={() => window.open(buildWhatsAppLink(lead.phone))}><MessageSquare className="h-4 w-4 mr-1.5" />WhatsApp</Button>}
          {lead.email && lead.email !== '-' && <Button size="sm" variant="secondary" onClick={() => window.open(`mailto:${lead.email}`)}><Mail className="h-4 w-4 mr-1.5" />Email</Button>}
          <Button size="sm" variant="outline" onClick={() => setShowFollowUpPicker(!showFollowUpPicker)}><Clock className="h-4 w-4 mr-1.5" />Follow-up</Button>
        </div>
      )}

      {/* Quick Follow-up Picker */}
      {showFollowUpPicker && !editing && (
        <div className="mb-6 p-3 rounded-lg bg-secondary/50 border border-border space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Set next follow-up:</p>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Tomorrow', days: 1 },
              { label: 'In 2 days', days: 2 },
              { label: 'In 3 days', days: 3 },
              { label: 'In 1 week', days: 7 },
            ].map(opt => (
              <Button key={opt.days} size="sm" variant="secondary" className="text-xs h-7" onClick={async () => {
                const date = new Date(Date.now() + opt.days * 86400000).toISOString();
                await supabase.from('leads').update({ next_follow_up_at: date }).eq('id', id!);
                setLead((prev: any) => ({ ...prev, next_follow_up_at: date }));
                setForm((prev: any) => ({ ...prev, next_follow_up_at: date }));
                setShowFollowUpPicker(false);
                toast.success(`Follow-up set for ${opt.label.toLowerCase()}`);
              }}>
                {opt.label}
              </Button>
            ))}
            <Input type="date" className="h-7 w-auto text-xs" onChange={async (e) => {
              if (!e.target.value) return;
              const date = new Date(e.target.value).toISOString();
              await supabase.from('leads').update({ next_follow_up_at: date }).eq('id', id!);
              setLead((prev: any) => ({ ...prev, next_follow_up_at: date }));
              setForm((prev: any) => ({ ...prev, next_follow_up_at: date }));
              setShowFollowUpPicker(false);
              toast.success('Follow-up date set!');
            }} />
            {lead.next_follow_up_at && (
              <Button size="sm" variant="ghost" className="text-xs h-7 text-destructive" onClick={async () => {
                await supabase.from('leads').update({ next_follow_up_at: null }).eq('id', id!);
                setLead((prev: any) => ({ ...prev, next_follow_up_at: null }));
                setForm((prev: any) => ({ ...prev, next_follow_up_at: null }));
                setShowFollowUpPicker(false);
                toast.success('Follow-up removed');
              }}>
                Clear
              </Button>
            )}
          </div>
          {lead.next_follow_up_at && (
            <p className="text-[11px] text-muted-foreground">Current: {new Date(lead.next_follow_up_at).toLocaleDateString('en-GB')}</p>
          )}
        </div>
      )}

      {/* Send Message Modal */}
      <SendMessageModal
        open={messageOpen}
        onOpenChange={setMessageOpen}
        lead={lead}
        onActivityLogged={fetchActivities}
      />

      {/* Contact Details */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Contact Details</h2>
          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Phone</Label><Input className="mt-1" value={form.phone || ''} onChange={e => set('phone', e.target.value)} /></div>
                <div><Label className="text-xs">Email</Label><Input className="mt-1" value={form.email || ''} onChange={e => set('email', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">City</Label><Input className="mt-1" value={form.city || ''} onChange={e => set('city', e.target.value)} /></div>
                <div><Label className="text-xs">Location</Label><Input className="mt-1" value={form.location || ''} onChange={e => set('location', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Project date</Label><Input type="date" className="mt-1" value={form.project_date || ''} onChange={e => set('project_date', e.target.value)} /></div>
                <div><Label className="text-xs">Guests</Label><Input type="number" className="mt-1" value={form.estimated_guests || ''} onChange={e => set('estimated_guests', e.target.value)} /></div>
              </div>
              <div><Label className="text-xs">Estimated budget (RON)</Label><Input type="number" className="mt-1" value={form.estimated_budget || ''} onChange={e => set('estimated_budget', e.target.value)} /></div>
              <div><Label className="text-xs">Next follow-up</Label><Input type="date" className="mt-1" value={form.next_follow_up_at ? form.next_follow_up_at.split('T')[0] : ''} onChange={e => set('next_follow_up_at', e.target.value ? new Date(e.target.value).toISOString() : '')} /></div>
            </div>
          ) : (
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
          )}
        </CardContent>
      </Card>

      {/* Project Info */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-3">Project Info</h2>
          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Category</Label>
                  <Select value={form.category || 'altele'} onValueChange={v => set('category', v)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.entries(categoryLabels) as [ProjectCategory, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Format</Label>
                  <Select value={form.format || 'foto'} onValueChange={v => set('format', v)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.entries(formatLabels) as [ProjectFormat, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-xs">Source</Label>
                <Select value={form.source || 'altele'} onValueChange={v => set('source', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(sourceLabels) as [LeadSource, string][]).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">Project type</Label><Input className="mt-1" value={form.project_type || ''} onChange={e => set('project_type', e.target.value)} /></div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Project type</span><span className="font-medium">{lead.project_type || '-'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Source</span><span className="font-medium">{sourceLabels[lead.source as keyof typeof sourceLabels] || lead.source}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Created</span><span className="font-medium">{new Date(lead.created_at).toLocaleDateString('en-GB')}</span></div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <h2 className="text-sm font-semibold mb-2 flex items-center gap-2"><StickyNote className="h-4 w-4" />Notes</h2>
          {editing ? (
            <Textarea rows={3} value={form.notes || ''} onChange={e => set('notes', e.target.value)} placeholder="Add notes..." />
          ) : (
            <p className="text-sm text-muted-foreground">{lead.notes || 'No notes'}</p>
          )}
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      {activities.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2"><Clock className="h-4 w-4" />Activity Log</h2>
            <div className="space-y-2">
              {activities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-xs">
                  <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                  <div>
                    <p className="text-foreground">
                      {activityLabels[act.action_type] || act.action_type}
                      {act.template_name && <span className="text-muted-foreground"> ({act.template_name})</span>}
                    </p>
                    <p className="text-muted-foreground">{new Date(act.created_at).toLocaleString('en-GB')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
