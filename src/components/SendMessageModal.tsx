import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Copy, MessageSquare, Mail, Check } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useSubscription } from '@/hooks/useSubscription';
import { useAuth } from '@/contexts/AuthContext';
import {
  replaceVariables,
  buildVariablesFromLead,
  buildWhatsAppLink,
  templateCategories,
  type TemplateVariables,
} from '@/lib/messaging';

interface SendMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: any;
  quote?: any;
  suggestedCategory?: string;
  onActivityLogged?: () => void;
}

export function SendMessageModal({
  open,
  onOpenChange,
  lead,
  quote,
  suggestedCategory,
  onActivityLogged,
}: SendMessageModalProps) {
  const { workspaceId, workspace } = useWorkspace();
  const { isPremium } = useSubscription();
  const { user } = useAuth();
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!open || !workspaceId) return;
    supabase
      .from('templates')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('is_default', { ascending: false })
      .order('name')
      .then(({ data }) => {
        const items = data || [];
        setTemplates(items);
        // Auto-select suggested category template
        if (suggestedCategory) {
          const match = items.find((t: any) => t.category === suggestedCategory);
          if (match) {
            setSelectedId(match.id);
            return;
          }
        }
        if (items.length > 0 && !selectedId) setSelectedId(items[0].id);
      });
  }, [open, workspaceId, suggestedCategory]);

  useEffect(() => {
    const tmpl = templates.find((t) => t.id === selectedId);
    if (!tmpl) { setPreview(''); return; }

    const quoteData = quote
      ? {
          title: quote.title || '',
          total: typeof quote.total === 'number' ? quote.total : 0,
          currency: quote.currency || 'RON',
          deposit: quote.deposit || 0,
          link: quote.link || '',
        }
      : undefined;

    const vars = buildVariablesFromLead(lead, workspace, quoteData);
    setPreview(replaceVariables(tmpl.content, vars));
  }, [selectedId, templates, lead, workspace, quote]);

  const logActivity = async (actionType: string) => {
    if (!workspaceId || !user) return;
    const tmpl = templates.find((t) => t.id === selectedId);
    await supabase.from('activities').insert({
      workspace_id: workspaceId,
      entity_type: quote ? 'offer' : 'lead',
      entity_id: quote?.id || lead?.id,
      action_type: actionType,
      template_id: selectedId || null,
      template_name: tmpl?.name || null,
      user_id: user.id,
    });
    onActivityLogged?.();
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(preview);
    toast.success('Message copied!');
    await logActivity('message_copied');
  };

  const handleWhatsApp = async () => {
    if (!lead?.phone) return;
    const url = buildWhatsAppLink(lead.phone, preview);
    window.open(url, '_blank');
    toast.success('WhatsApp opened!');
    await logActivity('whatsapp_opened');
  };

  const handleEmail = async () => {
    if (!lead?.email || lead.email === '-') return;
    const subject = templates.find((t) => t.id === selectedId)?.name || 'Message';
    window.open(`mailto:${lead.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(preview)}`);
    toast.success('Email opened!');
    await logActivity('email_opened');
  };

  const hasPhone = lead?.phone && lead.phone !== '-';
  const hasEmail = lead?.email && lead.email !== '-' && lead.email.includes('@');
  const selectedTemplate = templates.find((t) => t.id === selectedId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send Message</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Template selection */}
          <div>
            <Label>Template</Label>
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent>
                {templates.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    <span className="flex items-center gap-2">
                      {t.name}
                      <span className="text-[10px] text-muted-foreground">
                        {templateCategories[t.category] || t.category}
                      </span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Preview */}
          {preview && (
            <div>
              <Label className="text-xs text-muted-foreground">Preview</Label>
              <div className="mt-1 p-4 rounded-lg bg-secondary/50 border border-border text-sm whitespace-pre-wrap leading-relaxed">
                {preview}
              </div>
              {preview.includes('—') && (
                <p className="text-[11px] text-warning mt-1">
                  ⚠ Some variables couldn't be replaced (shown as —)
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <Button size="lg" onClick={handleCopy} disabled={!preview} className="w-full">
              <Copy className="h-4 w-4 mr-2" />
              Copy Message
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={handleWhatsApp}
              disabled={!hasPhone || !preview}
              className="w-full"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Open WhatsApp
            </Button>
            {!hasPhone && (
              <p className="text-[11px] text-muted-foreground text-center">
                Add a phone number to send via WhatsApp
              </p>
            )}
            {hasEmail && (
              <Button
                size="lg"
                variant="outline"
                onClick={handleEmail}
                disabled={!preview}
                className="w-full"
              >
                <Mail className="h-4 w-4 mr-2" />
                Send Email
              </Button>
            )}
          </div>

          {/* Recipient info */}
          <div className="text-xs text-muted-foreground text-center space-y-0.5">
            <p>To: <strong>{lead?.name}</strong></p>
            {hasPhone && <p>📱 {lead.phone}</p>}
            {hasEmail && <p>✉️ {lead.email}</p>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
