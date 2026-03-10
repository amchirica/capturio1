/**
 * Messaging utilities: phone normalization, WhatsApp links, variable replacement
 */

/** Normalize Romanian phone numbers to international format */
export function normalizePhone(phone: string): string {
  if (!phone) return '';
  // Remove all non-digit chars except leading +
  let cleaned = phone.replace(/[^\d+]/g, '');
  // Romanian number starting with 07 -> +40
  if (cleaned.startsWith('07')) {
    cleaned = '+40' + cleaned.slice(1);
  }
  // If starts with 40 without +, add +
  if (cleaned.startsWith('40') && !cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  // If no + at start, just add it
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  return cleaned;
}

/** Build wa.me link with precomposed text */
export function buildWhatsAppLink(phone: string, text?: string): string {
  const normalized = normalizePhone(phone).replace('+', '');
  const base = `https://wa.me/${normalized}`;
  if (text) return `${base}?text=${encodeURIComponent(text)}`;
  return base;
}

/** Template variable definitions */
export interface TemplateVariables {
  // Lead/client
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  city?: string;
  project_category?: string;
  project_format?: string;
  project_date?: string;
  // Studio
  studio_name?: string;
  studio_phone?: string;
  studio_email?: string;
  // Quote
  package_name?: string;
  offer_total?: string;
  offer_currency?: string;
  offer_link?: string;
  deposit_amount?: string;
}

/** Replace {{variable}} placeholders in template content */
export function replaceVariables(content: string, vars: TemplateVariables): string {
  return content.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    const value = vars[key as keyof TemplateVariables];
    if (value !== undefined && value !== null && value !== '') return value;
    return '—'; // Missing variable marker
  });
}

/** Extract first name from a full name */
export function extractFirstName(fullName: string): string {
  if (!fullName) return '';
  // Handle "Maria & Andrei" pattern
  const parts = fullName.split(/\s*[&,]\s*/);
  return parts[0].split(' ')[0];
}

/** Extract last name from a full name */
export function extractLastName(fullName: string): string {
  if (!fullName) return '';
  const parts = fullName.split(' ');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

/** Build variables from lead and workspace data */
export function buildVariablesFromLead(
  lead: any,
  workspace?: any,
  quote?: any,
): TemplateVariables {
  const vars: TemplateVariables = {
    first_name: extractFirstName(lead?.name || ''),
    last_name: extractLastName(lead?.name || ''),
    phone: lead?.phone || '',
    email: lead?.email || '',
    city: lead?.city || '',
    project_category: lead?.category || '',
    project_format: lead?.format || '',
    project_date: lead?.project_date || '',
  };

  if (workspace) {
    vars.studio_name = workspace.name || '';
    vars.studio_phone = workspace.phone || '';
    vars.studio_email = workspace.email || '';
  }

  if (quote) {
    vars.package_name = quote.title || '';
    vars.offer_total = quote.total?.toLocaleString() || '';
    vars.offer_currency = quote.currency || 'RON';
    vars.deposit_amount = quote.deposit?.toLocaleString() || '';
    vars.offer_link = quote.link || '';
  }

  return vars;
}

/** Template categories */
export const templateCategories: Record<string, string> = {
  general: 'General',
  initial_response: 'Initial Response',
  request_details: 'Request Details',
  send_quote: 'Send Quote',
  follow_up_48h: 'Follow-up 48h',
  follow_up_7d: 'Follow-up 7 Days',
  confirmation: 'Confirmation',
  reminder: 'Reminder',
  after_delivery: 'After Delivery',
  review_request: 'Review Request',
};

/** Template channels */
export const templateChannels: Record<string, string> = {
  whatsapp: 'WhatsApp',
  email: 'Email',
};
