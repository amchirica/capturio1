import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { usePricing } from '@/hooks/usePricing';
import { formatPrice } from '@/lib/pricing';
import {
  LayoutDashboard, UserPlus, Users, Bell, FileText, Calendar as CalIcon,
  FolderKanban, CheckSquare, Camera, UsersRound, CreditCard, Copy,
  Settings, LogOut, Home, Menu, FileSignature, Lock, Sparkles, Loader2, Shield,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const premiumModules = ['/followups', '/quotes', '/calendar', '/projects', '/tasks', '/equipment', '/team', '/payments', '/contracts', '/templates'];

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard', premium: false },
  { label: 'Leads', icon: UserPlus, href: '/leads', premium: false },
  { label: 'Clients', icon: Users, href: '/clients', premium: false },
  { label: 'Follow-up', icon: Bell, href: '/followups', premium: false },
  { label: 'Quotes', icon: FileText, href: '/quotes', premium: false },
  { label: 'Calendar', icon: CalIcon, href: '/calendar', premium: false },
  { label: 'Projects', icon: FolderKanban, href: '/projects', premium: false },
  { label: 'Tasks', icon: CheckSquare, href: '/tasks', premium: true },
  { label: 'Equipment', icon: Camera, href: '/equipment', premium: true },
  { label: 'Team', icon: UsersRound, href: '/team', premium: true },
  { label: 'Payments', icon: CreditCard, href: '/payments', premium: true },
  { label: 'Contracts', icon: FileSignature, href: '/contracts', premium: true },
  { label: 'Templates', icon: Copy, href: '/templates', premium: true },
];

const bottomNav = [
  { label: 'Home', icon: Home, href: '/dashboard' },
  { label: 'Leads', icon: UserPlus, href: '/leads' },
  { label: 'Calendar', icon: CalIcon, href: '/calendar' },
  { label: 'Projects', icon: FolderKanban, href: '/projects' },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const { isPremium, isTrialing, trialDaysLeft, accessLevel, loading: subLoading, subscriptionStatus } = useSubscription();
  const pricing = usePricing();
  const location = useLocation();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  if (isLoading || subLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const allowedWhenLocked = ['/paywall', '/settings/billing', '/settings/profile', '/settings/studio'];
  const isAllowedRoute = allowedWhenLocked.some(r => location.pathname.startsWith(r));
  if (accessLevel === 'paywall' && !isAllowedRoute) {
    return <Navigate to="/paywall" replace />;
  }

  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(href + '/');

  const isLocked = (item: { premium: boolean; href: string }) =>
    item.premium && !isPremium;

  const handleNavClick = (item: { premium: boolean; href: string }) => {
    if (isLocked(item)) { navigate('/paywall'); return; }
    navigate(item.href);
  };

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const trialPriceText = pricing.isPromo2026Active
    ? `Activate Premium at ${formatPrice(pricing.monthlyPrice)}/mo (promo 2026)`
    : `Activate Premium at ${formatPrice(pricing.monthlyPrice)}/mo`;

  const trialBanner = isTrialing && trialDaysLeft > 0 && (
    <div className="bg-primary/10 border-b border-primary/20 px-4 py-2 flex items-center justify-between text-sm">
      <span className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <span>Premium trial active — <strong>{trialDaysLeft} {trialDaysLeft === 1 ? 'day left' : 'days left'}</strong></span>
      </span>
      <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => navigate('/settings/billing')}>
        {trialPriceText}
      </Button>
    </div>
  );

  const pastDueBanner = subscriptionStatus === 'past_due' && (
    <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-2 flex items-center justify-between text-sm">
      <span className="text-destructive">Payment failed, please update your payment method</span>
      <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => navigate('/settings/billing')}>
        Update
      </Button>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      <aside className="hidden lg:flex lg:w-[260px] flex-col border-r border-border bg-sidebar shrink-0">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-border">
          <Logo size={28} />
          <span className="text-lg font-bold tracking-tight text-foreground">Kapturio Copilot</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => handleNavClick(item)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors w-full text-left',
                isActive(item.href) ? 'bg-accent text-accent-foreground' : 'text-sidebar-foreground hover:bg-secondary hover:text-foreground',
                isLocked(item) && 'opacity-60'
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isLocked(item) && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
          ))}
        </nav>
        <div className="border-t border-border p-3 space-y-0.5">
          <Link
            to="/admin"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isActive('/admin') ? 'bg-accent text-accent-foreground' : 'text-sidebar-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            <Shield className="h-5 w-5" />
            Admin
          </Link>
          <Link
            to="/settings/profile"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isActive('/settings') ? 'bg-accent text-accent-foreground' : 'text-sidebar-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            <Settings className="h-5 w-5" />
            Settings
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-secondary hover:text-foreground w-full transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-0 min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-sidebar shrink-0">
          <div className="flex items-center gap-2">
            <Logo size={24} />
            <span className="font-bold tracking-tight">Kapturio Copilot</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigate('/settings/profile')}>
            <Settings className="h-5 w-5" />
          </Button>
        </header>

        {trialBanner}
        {pastDueBanner}

        <div className="flex-1 overflow-y-auto pb-20 lg:pb-0">{children}</div>
      </main>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-sidebar border-t border-border flex items-center justify-around px-1 py-1.5 z-50">
        {bottomNav.map((item) => {
          const navItem = navItems.find(n => n.href === item.href);
          const locked = navItem?.premium && !isPremium;
          return (
            <button
              key={item.href}
              onClick={() => { if (locked) navigate('/paywall'); else navigate(item.href); }}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors min-w-[52px]',
                isActive(item.href) ? 'text-primary' : 'text-muted-foreground',
                locked && 'opacity-60'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[11px] font-medium text-muted-foreground min-w-[52px]">
              <Menu className="h-5 w-5" />
              Menu
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="bg-card border-border rounded-t-2xl pb-8">
            <div className="grid grid-cols-3 gap-2 pt-4">
              {navItems
                .filter((i) => !bottomNav.find((b) => b.href === i.href))
                .map((item) => (
                  <button
                    key={item.href}
                    onClick={() => { setMoreOpen(false); if (isLocked(item)) navigate('/paywall'); else navigate(item.href); }}
                    className={cn(
                      'flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-colors relative',
                      isActive(item.href) ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-secondary',
                      isLocked(item) && 'opacity-60'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                    {isLocked(item) && <Lock className="h-3 w-3 absolute top-2 right-2 text-muted-foreground" />}
                  </button>
                ))}
              <Link
                to="/settings/profile"
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary"
              >
                <Settings className="h-5 w-5" />
                Settings
              </Link>
              <button
                onClick={() => { setMoreOpen(false); handleLogout(); }}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary"
              >
                <LogOut className="h-5 w-5" />
                Log out
              </button>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
