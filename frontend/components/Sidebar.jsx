import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Trash2,
  Crown,
  Settings,
  LogOut,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

export default function Sidebar({ children, title = 'Dashboard', actionButton = null }) {
  const { user, logout, fullName, plan } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Load sidebar state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('invoza-sidebar-collapsed');
    if (saved === 'true') setIsCollapsed(true);
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('invoza-sidebar-collapsed', String(newState));
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const isActive = (path) => pathname === path;

  const initials = (fullName || user?.fullName || 'MH')
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-background text-on-background font-body antialiased">
      {/* Fixed Left Sidebar */}
      <aside
        className={`shrink-0 bg-surface border-r border-outline-variant flex flex-col justify-between h-screen fixed top-0 left-0 z-30 overflow-y-auto transition-all duration-300 ${
          isCollapsed ? 'w-[80px]' : 'w-[260px]'
        }`}
      >
        <div className={`flex flex-col gap-8 ${isCollapsed ? 'p-4' : 'p-6'}`}>
          {/* Brand Logo & Toggle */}
          <div className="flex items-center justify-between gap-2 px-1">
            <Link href="/dashboard" className={`flex items-center gap-3 py-1 ${isCollapsed ? 'hidden' : 'flex'}`}>
              <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
                <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <span data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface tracking-tight">Invoza</span>
            </Link>

            {isCollapsed && (
              <button
                onClick={toggleSidebar}
                className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center shadow-xs cursor-pointer hover:bg-primary hover:text-on-primary transition-colors"
                title="Expand Sidebar"
              >
                <PanelLeftOpen className="w-6 h-6 shrink-0" />
              </button>
            )}

            {!isCollapsed && (
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-md text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors cursor-pointer"
                title="Collapse Sidebar"
              >
                <PanelLeftClose className="w-5 h-5 shrink-0" />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
            <Link
              href="/dashboard"
              className={`flex items-center rounded-md transition-colors duration-state-change ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive('/dashboard')
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
              }`}
              title={isCollapsed ? 'Dashboard' : ''}
            >
              <LayoutDashboard className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span data-design-text-token="label-lg" className="font-label text-label-lg whitespace-nowrap">Dashboard</span>}
            </Link>

            <Link
              href="/invoices"
              className={`flex items-center rounded-md transition-colors duration-state-change ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive('/invoices')
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
              }`}
              title={isCollapsed ? 'Invoices' : ''}
            >
              <FileText className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span data-design-text-token="label-lg" className="font-label text-label-lg whitespace-nowrap">Invoices</span>}
            </Link>

            <Link
              href="/create-invoice"
              className={`flex items-center rounded-md transition-colors duration-state-change ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive('/create-invoice')
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
              }`}
              title={isCollapsed ? 'Create Invoice' : ''}
            >
              <PlusCircle className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span data-design-text-token="label-lg" className="font-label text-label-lg whitespace-nowrap">Create Invoice</span>}
            </Link>

            <Link
              href="/trash"
              className={`flex items-center rounded-md transition-colors duration-state-change ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive('/trash')
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
              }`}
              title={isCollapsed ? 'Trash' : ''}
            >
              <Trash2 className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span data-design-text-token="label-lg" className="font-label text-label-lg whitespace-nowrap">Trash</span>}
            </Link>

            <Link
              href="/plans"
              className={`flex items-center rounded-md transition-colors duration-state-change ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive('/plans')
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
              }`}
              title={isCollapsed ? 'Plans' : ''}
            >
              <Crown className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span data-design-text-token="label-lg" className="font-label text-label-lg whitespace-nowrap">Plans</span>}
            </Link>

            <Link
              href="/settings"
              className={`flex items-center rounded-md transition-colors duration-state-change ${
                isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive('/settings')
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'
              }`}
              title={isCollapsed ? 'Settings' : ''}
            >
              <Settings className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span data-design-text-token="label-lg" className="font-label text-label-lg whitespace-nowrap">Settings</span>}
            </Link>
          </nav>
        </div>

        {/* Sidebar Footer: User Profile & Logout */}
        <div className={`border-t border-outline-variant flex flex-col bg-surface ${isCollapsed ? 'p-2 gap-2' : 'p-4 gap-3'}`}>
          <Link
            href="/settings"
            className={`flex items-center rounded-lg hover:bg-surface-subtle transition-colors cursor-pointer ${isCollapsed ? 'justify-center p-2' : 'gap-3 px-2 py-1.5'}`}
            title={isCollapsed ? 'Profile' : ''}
          >
            <div className={`rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 ${isCollapsed ? 'w-10 h-10' : 'w-10 h-10'}`}>
              <span data-design-text-token="label-lg" className="font-label text-label-lg font-bold">{initials}</span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex flex-col">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface font-semibold truncate">{fullName || user?.fullName || 'Muhammad Hassaan Raza'}</span>
                <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-surface-variant font-normal capitalize">{plan || 'Free'} Plan</span>
              </div>
            )}
          </Link>
          <button
            onClick={handleLogout}
            className={`flex items-center rounded-md text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors duration-state-change w-full text-left cursor-pointer ${isCollapsed ? 'justify-center p-3' : 'gap-3 px-3.5 py-2'}`}
            title={isCollapsed ? 'Logout' : ''}
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            {!isCollapsed && <span data-design-text-token="label-md" className="font-label text-label-md">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isCollapsed ? 'ml-[80px]' : 'ml-[260px]'}`}>
        {/* Top Bar */}
        <header className="bg-surface border-b border-outline-variant px-8 py-4 flex items-center justify-between sticky top-0 z-20">
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface">{title}</h1>
          {actionButton || (pathname !== '/create-invoice' && (
            <Link
              href="/create-invoice"
              data-component-id="button-with-icon"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span data-design-text-token="label-lg" className="font-label text-label-lg">Create Invoice</span>
            </Link>
          ))}
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8 flex flex-col gap-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
