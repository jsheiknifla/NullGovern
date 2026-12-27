import React from 'react';
import { NavLink } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import { LayoutDashboard, Settings, Users, Shield, Briefcase, FileText, FolderOpen, ChevronLeft, ChevronRight, GraduationCap, ClipboardCheck, AlertTriangle, ShieldCheck } from 'lucide-react';
import { clsx } from 'clsx';

const NAVIGATION = [
  { name: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { name: 'Team Management', to: '/team', icon: Users },
  { name: 'Interns', to: '/interns', icon: GraduationCap },
  { name: 'Documents', to: '/documents', icon: FileText },
  { name: 'Doc Library', to: '/documents/list', icon: FolderOpen },
  { name: 'Audit Management', to: '/audits', icon: ClipboardCheck },
  { name: 'Risk Management', to: '/risks', icon: AlertTriangle },
  { name: 'Compliance', to: '/compliance', icon: ShieldCheck },
  { name: 'Organizations', to: '/organizations', icon: Briefcase },
  { name: 'Users', to: '/users', icon: Users },
  { name: 'Roles & Permissions', to: '/rbac', icon: Shield },
  { name: 'Settings', to: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar } = useUiStore();

  return (
    <div
      className={clsx(
        'relative flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 shrink-0',
        sidebarOpen ? 'w-64' : 'w-16',
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-gray-200 dark:border-gray-800 px-4">
        {sidebarOpen ? (
          <span className="font-bold text-lg text-primary-600 dark:text-primary-400 tracking-tight">NullGrids Portal</span>
        ) : (
          <span className="font-bold text-lg text-primary-600 dark:text-primary-400">NG</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-0.5 px-2">
          {NAVIGATION.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group',
                      isActive
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100',
                    )
                  }
                  title={!sidebarOpen ? item.name : undefined}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {sidebarOpen && <span className="text-sm font-medium truncate">{item.name}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 shadow-sm z-10"
      >
        {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>

      {/* Bottom: version */}
      {sidebarOpen && (
        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
          <p className="text-xs text-gray-400">NullGrids Labs · v1.0.0</p>
        </div>
      )}
    </div>
  );
};
