import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { categoryLabels } from '@/lib/mock-data';

const DAYS = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'];
const MONTHS = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];

function getDaysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate(); }
function getFirstDayOfMonth(year: number, month: number) { const d = new Date(year, month, 1).getDay(); return d === 0 ? 6 : d - 1; }

export default function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [leads, setLeads] = useState<any[]>([]);
  const { workspaceId } = useWorkspace();

  useEffect(() => {
    if (!workspaceId) return;
    supabase.from('leads').select('*').eq('workspace_id', workspaceId).not('project_date', 'is', null).then(({ data }) => setLeads(data || []));
  }, [workspaceId]);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;

  const prev = () => { if (month === 0) { setMonth(11); setYear(year - 1); } else setMonth(month - 1); };
  const next = () => { if (month === 11) { setMonth(0); setYear(year + 1); } else setMonth(month + 1); };

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return leads.filter(l => l.project_date === dateStr).map(l => ({
      name: `${categoryLabels[l.category as keyof typeof categoryLabels] || l.category} - ${l.name}`,
      color: l.status === 'confirmat' ? 'bg-success' : l.status === 'ofertat' ? 'bg-warning' : 'bg-primary',
    }));
  };

  return (
    <div className="p-4 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl lg:text-2xl font-bold tracking-tight">Calendar</h1>
      </div>
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="icon" onClick={prev}><ChevronLeft className="h-5 w-5" /></Button>
        <h2 className="text-base font-semibold">{MONTHS[month]} {year}</h2>
        <Button variant="ghost" size="icon" onClick={next}><ChevronRight className="h-5 w-5" /></Button>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d) => <div key={d} className="text-center text-xs text-muted-foreground font-medium py-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} className="bg-background min-h-[72px] lg:min-h-[100px]" />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday = isCurrentMonth && now.getDate() === day;
          const dayEvents = getEventsForDay(day);
          return (
            <div key={day} className={cn('bg-background min-h-[72px] lg:min-h-[100px] p-1.5 relative', isToday && 'bg-accent/30')}>
              <span className={cn('text-xs font-medium inline-flex items-center justify-center h-6 w-6 rounded-full', isToday && 'bg-primary text-primary-foreground')}>{day}</span>
              <div className="mt-0.5 space-y-0.5">
                {dayEvents.map((ev, idx) => (
                  <div key={idx} className={cn('text-[9px] lg:text-[10px] font-medium px-1 py-0.5 rounded truncate text-primary-foreground', ev.color)}>{ev.name}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
