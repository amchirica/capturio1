/** Default seed templates for new workspaces (in Romanian, for RO market) */
export const defaultTemplates = [
  {
    name: 'Initial Response',
    category: 'initial_response',
    channel: 'whatsapp',
    content: `Bună {{first_name}}! 👋

Mulțumim pentru mesaj! Suntem {{studio_name}} și ne-ar face plăcere să discutăm despre proiectul tău.

Ai un moment în următoarele zile să vorbim despre detalii?`,
    is_default: true,
  },
  {
    name: 'Request Details',
    category: 'request_details',
    channel: 'whatsapp',
    content: `Bună {{first_name}},

Ca să pregătim cea mai bună ofertă, ne-ar ajuta câteva detalii:

📅 Data evenimentului?
📍 Locația?
👥 Număr estimat de invitați?
📸 Ce servicii te interesează? (foto/video/ambele)

Mulțumim! 🙏`,
    is_default: true,
  },
  {
    name: 'Send Quote',
    category: 'send_quote',
    channel: 'whatsapp',
    content: `Bună {{first_name}}! 📸

Ți-am pregătit oferta personalizată:
💰 Total: {{offer_total}} {{offer_currency}}

Dacă ai întrebări sau vrei să ajustăm ceva, spune-ne cu încredere.

Cu drag,
{{studio_name}}`,
    is_default: true,
  },
  {
    name: 'Follow-up 48h',
    category: 'follow_up_48h',
    channel: 'whatsapp',
    content: `Bună {{first_name}}! 🌟

Am vrut doar să verificăm dacă ai apucat să te uiți peste oferta noastră. 

Dacă ai orice întrebare, suntem aici. Datele populare se ocupă repede, deci nu ezita! 😊

{{studio_name}}`,
    is_default: true,
  },
  {
    name: 'Follow-up 7 Days',
    category: 'follow_up_7d',
    channel: 'whatsapp',
    content: `Bună {{first_name}},

Revin cu un mesaj scurt – am trimis o ofertă acum câteva zile și nu am primit răspuns.

Dacă ai ales altcineva, nicio problemă! Dacă încă te gândești, sunt aici pentru orice întrebare.

Toate cele bune! 🙌
{{studio_name}}`,
    is_default: true,
  },
  {
    name: 'Project Confirmation',
    category: 'confirmation',
    channel: 'whatsapp',
    content: `{{first_name}}, excelent! 🎉

Suntem bucuroși că vom lucra împreună! Iată detaliile confirmate:
📅 Data: {{project_date}}
📍 Orașul: {{city}}

Te rog să confirmi primirea acestui mesaj. Vom reveni cu detalii logistice mai aproape de dată.

Cu entuziasm,
{{studio_name}}`,
    is_default: true,
  },
  {
    name: 'Reminder 2 Days Before',
    category: 'reminder',
    channel: 'whatsapp',
    content: `Bună {{first_name}}! 👋

Un reminder prietenos – ne vedem în curând!
📅 {{project_date}}

Dacă ai schimbări de ultim moment sau întrebări logistice, scrie-ne.

Abia așteptăm! 📸
{{studio_name}}`,
    is_default: true,
  },
  {
    name: 'After Delivery',
    category: 'after_delivery',
    channel: 'whatsapp',
    content: `{{first_name}}, salut! 🎬

Sperăm că ți-au plăcut materialele! A fost o plăcere să lucrăm la acest proiect.

Dacă ai feedback sau vrei ajustări, spune-ne. Ne-ar face plăcere și o recomandare dacă ești mulțumit(ă)! ⭐

Mulțumim!
{{studio_name}}`,
    is_default: true,
  },
  {
    name: 'Review Request',
    category: 'review_request',
    channel: 'whatsapp',
    content: `Bună {{first_name}}! 😊

Dacă ai fost mulțumit(ă) de colaborarea noastră, ne-ar ajuta enorm un review pe Google sau o recomandare pe social media.

Fiecare cuvânt contează pentru noi! 🙏

Mulțumim mult,
{{studio_name}}`,
    is_default: true,
  },
];
