import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, UserPlus, Users, Bell, FileText, Calendar as CalIcon,
  FolderKanban, CheckSquare, Camera, UsersRound, CreditCard, Copy,
  Settings, LogOut, Home, Menu, Aperture, FileSignature,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Lead-uri', icon: UserPlus, href: '/leads' },
  { label: 'Clienți', icon: Users, href: '/clients' },
  { label: 'Follow-up', icon: Bell, href: '/followups' },
  { label: 'Oferte', icon: FileText, href: '/quotes' },
  { label: 'Calendar', icon: CalIcon, href: '/calendar' },
  { label: 'Proiecte', icon: FolderKanban, href: '/projects' },
  { label: 'Taskuri', icon: CheckSquare, href: '/tasks' },
  { label: 'Echipament', icon: Camera, href: '/equipment' },
  { label: 'Echipă', icon: UsersRound, href: '/team' },
  { label: 'Plăți', icon: CreditCard, href: '/payments' },
  { label: 'Contracte', icon: FileSignature, href: '/contracts' },
  { label: 'Templates', icon: Copy, href: '/templates' },
];

const bottomNav = [
  { label: 'Acasă', icon: Home, href: '/dashboard' },
  { label: 'Lead-uri', icon: UserPlus, href: '/leads' },
  { label: 'Calendar', icon: CalIcon, href: '/calendar' },
  { label: 'Proiecte', icon: FolderKanban, href: '/projects' },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Aperture className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(href + '/');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] flex-col border-r border-border bg-sidebar shrink-0">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-border">
          <Aperture className="h-7 w-7 text-primary" />
          <span className="text-lg font-bold tracking-tight text-foreground">Kapturio Copilot</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-accent text-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border p-3 space-y-0.5">
          <Link
            to="/settings/profile"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isActive('/settings')
                ? 'bg-accent text-accent-foreground'
                : 'text-sidebar-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            <Settings className="h-5 w-5" />
            Setări
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-secondary hover:text-foreground w-full transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Ieși din cont
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-0 min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-sidebar shrink-0">
          <div className="flex items-center gap-2">
            <Aperture className="h-6 w-6 text-primary" />
            <span className="font-bold tracking-tight">Kapturio Copilot</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigate('/settings/profile')}>
            <Settings className="h-5 w-5" />
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto pb-20 lg:pb-0">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-sidebar border-t border-border flex items-center justify-around px-1 py-1.5 z-50">
        {bottomNav.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors min-w-[52px]',
              isActive(item.href) ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[11px] font-medium text-muted-foreground min-w-[52px]">
              <Menu className="h-5 w-5" />
              Meniu
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="bg-card border-border rounded-t-2xl pb-8">
            <div className="grid grid-cols-3 gap-2 pt-4">
              {navItems
                .filter((i) => !bottomNav.find((b) => b.href === i.href))
                .map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-colors',
                      isActive(item.href) ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-secondary'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              <Link
                to="/settings/profile"
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary"
              >
                <Settings className="h-5 w-5" />
                Setări
              </Link>
              <button
                onClick={() => { setMoreOpen(false); handleLogout(); }}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary"
              >
                <LogOut className="h-5 w-5" />
                Ieși
              </button>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
