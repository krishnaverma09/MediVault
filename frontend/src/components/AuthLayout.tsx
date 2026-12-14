import type { ReactNode } from 'react';
import Brand from './Brand';
import VaultIllustration from './VaultIllustration';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  isDoctor?: boolean;
  children: ReactNode;
}

export default function AuthLayout({ title, subtitle, isDoctor = false, children }: AuthLayoutProps) {
  return (
    <main className={isDoctor ? 'auth-page theme-doctor' : 'auth-page'}>
      <div className="auth-layout">
        <div className="auth-visual vault-hero" aria-hidden="true">
          <VaultIllustration isDoctor={isDoctor} />
        </div>
        <div className="auth-content">
          <Brand />
          <header className="auth-heading">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </header>
          {children}
        </div>
      </div>
    </main>
  );
}
