import { LucideIcon, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReactNode } from 'react';

interface PageShellProps {
  title: string;
  icon: LucideIcon;
  description: string;
  ctaText?: string;
  onCta?: () => void;
  children?: ReactNode;
}

export function PageShell({ title, icon: Icon, description, ctaText, onCta, children }: PageShellProps) {
  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
        </div>
        {ctaText && (
          <Button size="sm" onClick={onCta}>
            <Plus className="h-4 w-4 mr-1.5" />
            {ctaText}
          </Button>
        )}
      </div>
      {children || (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Icon className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm mb-1">Nicio înregistrare încă</p>
          <p className="text-muted-foreground/60 text-xs mb-4">Adaugă prima înregistrare pentru a începe</p>
          {ctaText && (
            <Button size="sm" onClick={onCta}>
              <Plus className="h-4 w-4 mr-1.5" />
              {ctaText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
