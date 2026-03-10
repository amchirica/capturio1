export type LeadStatus = 'nou' | 'contactat' | 'ofertat' | 'follow_up' | 'negociere' | 'confirmat' | 'in_desfasurare' | 'livrat' | 'pierdut';
export type LeadSource = 'instagram' | 'facebook' | 'google' | 'recomandare' | 'site' | 'altele';
export type ProjectCategory = 'nunta' | 'botez' | 'corporate' | 'produs' | 'portret' | 'eveniment' | 'content' | 'imobiliar' | 'altele';
export type ProjectFormat = 'foto' | 'video' | 'foto_video';

export const statusLabels: Record<LeadStatus, string> = {
  nou: 'New', contactat: 'Contacted', ofertat: 'Quoted', follow_up: 'Follow-up',
  negociere: 'Negotiation', confirmat: 'Confirmed', in_desfasurare: 'In Progress',
  livrat: 'Delivered', pierdut: 'Lost',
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
  recomandare: 'Referral', site: 'Website', altele: 'Other',
};

export const categoryLabels: Record<ProjectCategory, string> = {
  nunta: 'Wedding', botez: 'Christening', corporate: 'Corporate', produs: 'Product',
  portret: 'Portrait', eveniment: 'Event', content: 'Content', imobiliar: 'Real Estate', altele: 'Other',
};

export const formatLabels: Record<ProjectFormat, string> = {
  foto: 'Photo', video: 'Video', foto_video: 'Photo + Video',
};

export const equipmentCategories: Record<string, string> = {
  camera: 'Camera', obiectiv: 'Lens', lumina: 'Light', audio: 'Audio',
  gimbal: 'Gimbal', drona: 'Drone', accesorii: 'Accessories', storage: 'Storage',
};

export const equipmentStatuses: Record<string, string> = {
  disponibil: 'Available', rezervat: 'Reserved', in_service: 'In Service', indisponibil: 'Unavailable',
};

export const paymentStatuses: Record<string, string> = {
  neachitat: 'Unpaid', partial: 'Partial', achitat: 'Paid', intarziat: 'Overdue',
};

export const teamRoles: Record<string, string> = {
  fotograf: 'Photographer', videograf: 'Videographer', editor: 'Editor',
  second_shooter: 'Second Shooter', freelancer: 'Freelancer', owner: 'Owner',
};
