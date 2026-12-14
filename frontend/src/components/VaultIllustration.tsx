import { ShieldPlus, Stethoscope } from 'lucide-react';

export default function VaultIllustration({ isDoctor = false }: { isDoctor?: boolean }) {
  const Icon = isDoctor ? Stethoscope : ShieldPlus;
  return (
    <div className="vault-art" aria-hidden="true">
      <div className="vault-orbit" />
      <div className="vault-file">
        <div className="vault-file-tab" />
        <span /><span /><span />
      </div>
      <div className="vault-shield"><Icon size={36} strokeWidth={1.55} /></div>
    </div>
  );
}
