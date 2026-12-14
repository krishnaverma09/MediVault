import { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import type { User } from '../types';

interface AppShellProps {
  user: User;
  onLogout: () => void;
  pageTitle: string;
  pageSubtitle?: string;
  pageIcon?: ReactNode;
  children: ReactNode;
}

export default function AppShell({ user, onLogout, pageTitle, pageSubtitle, pageIcon, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isDoctor = user.role === 'doctor';

  return (
    <div className={isDoctor ? 'app-shell theme-doctor' : 'app-shell'}>
      <Sidebar
        user={user}
        onLogout={onLogout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="app-content">
        <TopBar
          isDoctor={isDoctor}
          menuOpen={sidebarOpen}
          onMenuToggle={() => setSidebarOpen(s => !s)}
        />
        <main className="app-main" aria-label={pageSubtitle ? undefined : pageTitle}>
          <div className="app-page">
            {pageSubtitle && (
              <header className="portal-heading">
                <div>
                  <h1>{pageTitle}</h1>
                  <p>{pageSubtitle}</p>
                </div>
                {pageIcon && <div className="portal-heading-icon" aria-hidden="true">{pageIcon}</div>}
              </header>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
