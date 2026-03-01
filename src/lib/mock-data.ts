export type LeadStatus = 'nou' | 'contactat' | 'ofertat' | 'follow_up' | 'negociere' | 'confirmat' | 'in_desfasurare' | 'livrat' | 'pierdut';
export type LeadSource = 'instagram' | 'facebook' | 'google' | 'recomandare' | 'site' | 'altele';
export type ProjectCategory = 'nunta' | 'botez' | 'corporate' | 'produs' | 'portret' | 'eveniment' | 'content' | 'imobiliar' | 'altele';
export type ProjectFormat = 'foto' | 'video' | 'foto_video';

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

export const equipmentCategories: Record<string, string> = {
  camera: 'Cameră', obiectiv: 'Obiectiv', lumina: 'Lumină', audio: 'Audio',
  gimbal: 'Gimbal', drona: 'Dronă', accesorii: 'Accesorii', storage: 'Storage',
};

export const equipmentStatuses: Record<string, string> = {
  disponibil: 'Disponibil', rezervat: 'Rezervat', in_service: 'În service', indisponibil: 'Indisponibil',
};

export const paymentStatuses: Record<string, string> = {
  neachitat: 'Neachitat', partial: 'Parțial', achitat: 'Achitat', intarziat: 'Întârziat',
};

export const teamRoles: Record<string, string> = {
  fotograf: 'Fotograf', videograf: 'Videograf', editor: 'Editor',
  second_shooter: 'Second Shooter', freelancer: 'Freelancer', owner: 'Owner',
};
