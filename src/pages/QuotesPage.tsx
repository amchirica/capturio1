import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileText, Plus, Trash2, Copy, Pencil, MessageSquare, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { SendMessageModal } from '@/components/SendMessageModal';

const quoteStatuses: Record<string, string> = {
  draft: 'Draft',
  trimisa: 'Sent',
  vizualizata: 'Viewed',
  acceptata: 'Accepted',
  respinsa: 'Rejected',
};

const quoteStatusColors: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  trimisa: 'bg-info/15 text-info',
  vizualizata: 'bg-warning/15 text-warning',
  acceptata: 'bg-success/15 text-success',
  respinsa: 'bg-destructive/15 text-destructive',
};

const itemTypes: Record<string, string> = {
  pachet: 'Package', extra: 'Extra', serviciu: 'Service', custom: 'Custom',
};

interface QuoteItem {
  id?: string;
  name: string;
  description: string;
  quantity: number;
  unit_price: number;
  item_type: string;
}

const emptyForm = {
  client_name: '', title: '', lead_id: '', status: 'draft',
  discount_percent: '', discount_amount: '', notes: '', valid_until: '',
};

const emptyItem: QuoteItem = { name: '', description: '', quantity: 1, unit_price: 0, item_type: 'pachet' };

export default function QuotesPage() {
  const { workspaceId } = useWorkspace();
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [sendQuote, setSendQuote] = useState<any>(null);
  const [sendLead, setSendLead] = useState<any>(null);
  const [deleteQuote, setDeleteQuote] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [form, setForm] = useState({ ...emptyForm });
  const [items, setItems] = useState<QuoteItem[]>([{ ...emptyItem }]);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchData = async () => {
    if (!workspaceId) return;
    const [quotesRes, leadsRes] = await Promise.all([
      supabase.from('quotes').select('*, quote_items(*)').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      supabase.from('leads').select('id, name, phone, email').eq('workspace_id', workspaceId).order('name'),
    ]);
    setQuotes(quotesRes.data || []);
    setLeads(leadsRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [workspaceId]);

  const openNew = () => { setEditingQuoteId(null); setForm({ ...emptyForm }); setItems([{ ...emptyItem }]); setOpen(true); };

  const openEdit = (quote: any) => {
    setEditingQuoteId(quote.id);
    setForm({
      client_name: quote.client_name || '', title: quote.title || '', lead_id: quote.lead_id || '',
      status: quote.status || 'draft', discount_percent: quote.discount_percent ? String(quote.discount_percent) : '',
      discount_amount: quote.discount_amount ? String(quote.discount_amount) : '',
      notes: quote.notes || '', valid_until: quote.valid_until || '',
    });
    const qItems = (quote.quote_items || []).map((i: any) => ({
      id: i.id, name: i.name || '', description: i.description || '',
      quantity: i.quantity || 1, unit_price: Number(i.unit_price) || 0, item_type: i.item_type || 'pachet',
    }));
    setItems(qItems.length > 0 ? qItems : [{ ...emptyItem }]);
    setOpen(true);
  };

  const openSendQuote = (quote: any) => {
    const lead = leads.find(l => l.id === quote.lead_id);
    if (!lead) {
      toast.error('No lead linked to this quote. Link a lead first.');
      return;
    }
    const total = getQuoteTotal(quote);
    setSendQuote({ id: quote.id, title: quote.title, total, currency: quote.currency || 'RON' });
    setSendLead(lead);
  };

  const handleDelete = async () => {
    if (!deleteQuote || !workspaceId) return;
    setDeleteLoading(true);
    
    // Delete quote items first (FK constraint)
    const { error: itemsError } = await supabase.from('quote_items').delete().eq('quote_id', deleteQuote.id);
    if (itemsError) {
      setDeleteLoading(false);
      toast.error('Failed to delete quote items: ' + itemsError.message);
      return;
    }
    
    // Delete the quote
    const { error } = await supabase.from('quotes').delete().eq('id', deleteQuote.id).eq('workspace_id', workspaceId);
    setDeleteLoading(false);
    setDeleteQuote(null);
    
    if (error) {
      toast.error('Failed to delete quote: ' + error.message);
      return;
    }
    
    toast.success('Quote deleted successfully');
    fetchData();
  };

  const addItem = () => setItems(prev => [...prev, { ...emptyItem, item_type: 'extra' }]);
  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));
  const updateItem = (idx: number, field: string, value: any) => {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  const subtotal = items.reduce((s, item) => s + item.quantity * item.unit_price, 0);
  const discountPct = Number(form.discount_percent) || 0;
  const discountAmt = Number(form.discount_amount) || 0;
  const total = subtotal - (subtotal * discountPct / 100) - discountAmt;

  const handleSave = async () => {
    if (!workspaceId || !form.client_name) { toast.error('Client name is required'); return; }
    if (items.every(i => !i.name)) { toast.error('Add at least one item to the quote'); return; }
    setSaving(true);

    const quoteData = {
      workspace_id: workspaceId, client_name: form.client_name, title: form.title,
      lead_id: form.lead_id || null, status: form.status,
      discount_percent: discountPct, discount_amount: discountAmt,
      notes: form.notes, valid_until: form.valid_until || null,
    };

    let quoteId: string;
    if (editingQuoteId) {
      const { error } = await supabase.from('quotes').update(quoteData).eq('id', editingQuoteId);
      if (error) { setSaving(false); toast.error(error.message); return; }
      quoteId = editingQuoteId;
      await supabase.from('quote_items').delete().eq('quote_id', quoteId);
    } else {
      const { data: quote, error } = await supabase.from('quotes').insert(quoteData).select().single();
      if (error || !quote) { setSaving(false); toast.error(error?.message || 'Error'); return; }
      quoteId = quote.id;
    }

    const validItems = items.filter(i => i.name);
    if (validItems.length > 0) {
      await supabase.from('quote_items').insert(
        validItems.map(i => ({ quote_id: quoteId, name: i.name, description: i.description, quantity: i.quantity, unit_price: i.unit_price, item_type: i.item_type }))
      );
    }

    setSaving(false);
    toast.success(editingQuoteId ? 'Quote updated!' : 'Quote created!');
    setForm({ ...emptyForm }); setItems([{ ...emptyItem }]); setEditingQuoteId(null); setOpen(false);
    fetchData();
  };

  const generateText = (quote: any) => {
    const qItems = quote.quote_items || [];
    const sub = qItems.reduce((s: number, i: any) => s + i.quantity * Number(i.unit_price), 0);
    const dp = Number(quote.discount_percent) || 0;
    const da = Number(quote.discount_amount) || 0;
    const t = sub - (sub * dp / 100) - da;
    let text = `📸 QUOTE: ${quote.title || 'Photo-video services'}\n\nClient: ${quote.client_name}\n\n`;
    qItems.forEach((i: any) => {
      text += `• ${i.name} — ${i.quantity} x ${Number(i.unit_price).toLocaleString()} RON = ${(i.quantity * Number(i.unit_price)).toLocaleString()} RON\n`;
      if (i.description) text += `  ${i.description}\n`;
    });
    text += `\nSubtotal: ${sub.toLocaleString()} RON\n`;
    if (dp > 0) text += `Discount: -${dp}%\n`;
    if (da > 0) text += `Discount: -${da.toLocaleString()} RON\n`;
    text += `TOTAL: ${t.toLocaleString()} RON\n`;
    if (quote.notes) text += `\nNotes: ${quote.notes}\n`;
    if (quote.valid_until) text += `Valid until: ${quote.valid_until}\n`;
    return text;
  };

  const copyQuote = (quote: any) => { navigator.clipboard.writeText(generateText(quote)); toast.success('Quote copied!'); };

  const getQuoteTotal = (quote: any) => {
    const qItems = quote.quote_items || [];
    const sub = qItems.reduce((s: number, i: any) => s + i.quantity * Number(i.unit_price), 0);
    const dp = Number(quote.discount_percent) || 0;
    const da = Number(quote.discount_amount) || 0;
    return sub - (sub * dp / 100) - da;
  };

  if (loading) return <div className="p-4 lg:p-8 space-y-3"><Skeleton className="h-8 w-48" />{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Quotes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{quotes.length} quotes</p>
        </div>
        <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />New Quote</Button>
      </div>

      {/* Quote Builder Dialog */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingQuoteId(null); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingQuoteId ? 'Edit Quote' : 'New Quote'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Client *</Label><Input className="mt-1" value={form.client_name} onChange={e => set('client_name', e.target.value)} placeholder="Maria & Andrei" /></div>
              <div><Label>Quote title</Label><Input className="mt-1" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Wedding Premium Package" /></div>
            </div>

            {leads.length > 0 && (
              <div>
                <Label>Linked lead</Label>
                <Select value={form.lead_id} onValueChange={v => {
                  set('lead_id', v);
                  const lead = leads.find(l => l.id === v);
                  if (lead && !form.client_name) set('client_name', lead.name);
                }}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select lead (optional)" /></SelectTrigger>
                  <SelectContent>{leads.map(l => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}

            {editingQuoteId && (
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(quoteStatuses).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-semibold">Quote Items</Label>
                <Button size="sm" variant="ghost" onClick={addItem} className="h-7 text-xs"><Plus className="h-3 w-3 mr-1" />Add</Button>
              </div>
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div key={idx} className="border border-border rounded-lg p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 space-y-2">
                        <Input value={item.name} onChange={e => updateItem(idx, 'name', e.target.value)} placeholder="Wedding photo package" className="text-sm" />
                        <Input value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} placeholder="Description (optional)" className="text-xs" />
                      </div>
                      {items.length > 1 && (
                        <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0 text-destructive" onClick={() => removeItem(idx)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-[10px]">Type</Label>
                        <Select value={item.item_type} onValueChange={v => updateItem(idx, 'item_type', v)}>
                          <SelectTrigger className="h-8 text-xs mt-0.5"><SelectValue /></SelectTrigger>
                          <SelectContent>{Object.entries(itemTypes).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div><Label className="text-[10px]">Quantity</Label><Input type="number" className="h-8 text-xs mt-0.5" value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value) || 1)} /></div>
                      <div><Label className="text-[10px]">Unit price</Label><Input type="number" className="h-8 text-xs mt-0.5" value={item.unit_price} onChange={e => updateItem(idx, 'unit_price', Number(e.target.value) || 0)} /></div>
                    </div>
                    <p className="text-xs text-muted-foreground text-right">{(item.quantity * item.unit_price).toLocaleString()} RON</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Discount %</Label><Input type="number" className="mt-1 h-8 text-xs" value={form.discount_percent} onChange={e => set('discount_percent', e.target.value)} placeholder="0" /></div>
              <div><Label className="text-xs">Fixed discount</Label><Input type="number" className="mt-1 h-8 text-xs" value={form.discount_amount} onChange={e => set('discount_amount', e.target.value)} placeholder="0" /></div>
            </div>

            <div className="bg-secondary rounded-lg p-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>{subtotal.toLocaleString()} RON</span></div>
              {(discountPct > 0 || discountAmt > 0) && (
                <div className="flex justify-between text-sm text-destructive"><span>Discount</span><span>-{(subtotal - total).toLocaleString()} RON</span></div>
              )}
              <div className="flex justify-between text-base font-bold mt-1 pt-1 border-t border-border"><span>TOTAL</span><span>{total.toLocaleString()} RON</span></div>
            </div>

            <div><Label className="text-xs">Valid until</Label><Input type="date" className="mt-1 h-8 text-xs" value={form.valid_until} onChange={e => set('valid_until', e.target.value)} /></div>
            <div><Label className="text-xs">Quote notes</Label><Textarea className="mt-1 text-xs" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} placeholder="Special conditions, additional info..." /></div>

            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Saving...' : editingQuoteId ? 'Update quote' : 'Save quote'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteQuote} onOpenChange={(v) => { if (!v) setDeleteQuote(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Quote
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete the quote <strong>"{deleteQuote?.title || 'Untitled'}"</strong> for <strong>{deleteQuote?.client_name}</strong>?
            </p>
            <p className="text-xs text-muted-foreground">
              This action cannot be undone. All quote items will also be deleted.
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setDeleteQuote(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} disabled={deleteLoading}>
                {deleteLoading ? 'Deleting...' : 'Delete Quote'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Send Quote Modal */}
      {sendLead && (
        <SendMessageModal
          open={!!sendQuote}
          onOpenChange={(o) => { if (!o) { setSendQuote(null); setSendLead(null); } }}
          lead={sendLead}
          quote={sendQuote}
          suggestedCategory="send_quote"
        />
      )}

      {/* Quotes list */}
      {quotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4"><FileText className="h-8 w-8 text-muted-foreground" /></div>
          <p className="text-muted-foreground text-sm mb-1">No quotes yet</p>
          <p className="text-muted-foreground/60 text-xs mb-4">Create your first quote for a client</p>
          <Button size="sm" onClick={openNew}><Plus className="h-4 w-4 mr-1.5" />New Quote</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {quotes.map(q => (
            <Card key={q.id} className="hover:bg-secondary/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">{q.title || 'Quote'} — {q.client_name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{(q.quote_items || []).length} items · Created: {new Date(q.created_at).toLocaleDateString('en-GB')}</p>
                  </div>
                  <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ml-2', quoteStatusColors[q.status] || 'bg-muted text-muted-foreground')}>
                    {quoteStatuses[q.status] || q.status}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-sm font-bold">{getQuoteTotal(q).toLocaleString()} RON</p>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => openSendQuote(q)}><MessageSquare className="h-3.5 w-3.5 mr-1" />Send</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => openEdit(q)}><Pencil className="h-3.5 w-3.5 mr-1" />Edit</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => copyQuote(q)}><Copy className="h-3.5 w-3.5 mr-1" />Copy</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => setDeleteQuote(q)}><Trash2 className="h-3.5 w-3.5 mr-1" />Delete</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
