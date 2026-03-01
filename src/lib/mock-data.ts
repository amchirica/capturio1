export type LeadStatus = 'nou' | 'contactat' | 'ofertat' | 'follow_up' | 'negociere' | 'confirmat' | 'in_desfasurare' | 'livrat' | 'pierdut';
export type LeadSource = 'instagram' | 'facebook' | 'google' | 'recomandare' | 'site' | 'altele';
export type ProjectCategory = 'nunta' | 'botez' | 'corporate' | 'produs' | 'portret' | 'eveniment' | 'content' | 'imobiliar' | 'altele';
export type ProjectFormat = 'foto' | 'video' | 'foto_video';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: LeadSource;
  category: ProjectCategory;
  format: ProjectFormat;
  projectType: string;
  projectDate: string;
  city: string;
  location: string;
  estimatedGuests: number;
  estimatedBudget: number;
  notes: string;
  status: LeadStatus;
  lastContactedAt: string;
  nextFollowUpAt: string;
  lostReason: string;
  createdAt: string;
}

export const statusLabels: Record<LeadStatus, string> = {
  nou: 'Nou', contactat: 'Contactat', ofertat: 'Ofertat', follow_up: 'Follow-up',
  negociere: 'Negociere', confirmat: 'Confirmat', in_desfasurare: 'În desfășurare',
  livrat: 'Livrat', pierdut: 'Pierdut',
};

export const statusColors: Record<LeadStatus, string> = {
  nou: 'bg-info/15 text-info',
  contactat: 'bg-info/15 text-info',
  ofertat: 'bg-warning/15 text-warning',
  follow_up: 'bg-primary/15 text-primary',
  negociere: 'bg-purple-500/15 text-purple-400',
  confirmat: 'bg-success/15 text-success',
  in_desfasurare: 'bg-info/15 text-info',
  livrat: 'bg-success/15 text-success',
  pierdut: 'bg-muted text-muted-foreground',
};

export const sourceLabels: Record<LeadSource, string> = {
  instagram: 'Instagram', facebook: 'Facebook', google: 'Google',
  recomandare: 'Recomandare', site: 'Website', altele: 'Altele',
};

export const categoryLabels: Record<ProjectCategory, string> = {
  nunta: 'Nuntă', botez: 'Botez', corporate: 'Corporate', produs: 'Produs',
  portret: 'Portret', eveniment: 'Eveniment', content: 'Content', imobiliar: 'Imobiliar', altele: 'Altele',
};

export const formatLabels: Record<ProjectFormat, string> = {
  foto: 'Foto', video: 'Video', foto_video: 'Foto + Video',
};

export const mockLeads: Lead[] = [
  {
    id: '1', name: 'Maria & Andrei', phone: '+40 745 123 456', email: 'maria.andrei@email.com',
    source: 'instagram', category: 'nunta', format: 'foto_video', projectType: 'Nuntă completă',
    projectDate: '2026-06-15', city: 'Cluj-Napoca', location: 'Casa Tiff', estimatedGuests: 150,
    estimatedBudget: 3500, notes: 'Vor pachet premium cu drone', status: 'ofertat',
    lastContactedAt: '2026-02-25', nextFollowUpAt: '2026-03-02', lostReason: '', createdAt: '2026-02-20',
  },
  {
    id: '2', name: 'Elena Dumitrescu', phone: '+40 722 987 654', email: 'elena.d@email.com',
    source: 'recomandare', category: 'botez', format: 'foto', projectType: 'Botez',
    projectDate: '2026-04-20', city: 'București', location: 'Restaurant Noblesse', estimatedGuests: 80,
    estimatedBudget: 1800, notes: 'Vrea și album foto', status: 'nou',
    lastContactedAt: '', nextFollowUpAt: '2026-03-01', lostReason: '', createdAt: '2026-02-28',
  },
  {
    id: '3', name: 'TechStart SRL', phone: '+40 731 555 888', email: 'office@techstart.ro',
    source: 'google', category: 'corporate', format: 'video', projectType: 'Video prezentare companie',
    projectDate: '2026-03-25', city: 'Timișoara', location: 'Sediu client', estimatedGuests: 0,
    estimatedBudget: 5000, notes: 'Video 3 minute, stil cinematic', status: 'negociere',
    lastContactedAt: '2026-02-27', nextFollowUpAt: '2026-03-03', lostReason: '', createdAt: '2026-02-15',
  },
  {
    id: '4', name: 'Ana & Mihai', phone: '+40 744 222 333', email: 'ana.mihai@gmail.com',
    source: 'facebook', category: 'nunta', format: 'foto_video', projectType: 'Nuntă + Trash the dress',
    projectDate: '2026-08-10', city: 'Iași', location: 'Castelul Sturdza', estimatedGuests: 200,
    estimatedBudget: 4500, notes: 'Doresc pachet complet cu after movie', status: 'confirmat',
    lastContactedAt: '2026-02-20', nextFollowUpAt: '', lostReason: '', createdAt: '2026-01-10',
  },
  {
    id: '5', name: 'Florin Ionescu', phone: '+40 755 111 444', email: 'florin@email.com',
    source: 'site', category: 'portret', format: 'foto', projectType: 'Sedință foto portret',
    projectDate: '2026-03-08', city: 'Cluj-Napoca', location: 'Studio', estimatedGuests: 1,
    estimatedBudget: 500, notes: 'Poze pentru LinkedIn', status: 'contactat',
    lastContactedAt: '2026-02-26', nextFollowUpAt: '2026-03-01', lostReason: '', createdAt: '2026-02-24',
  },
];
