import { Plus } from 'lucide-react';

export default function Brand() {
  return (
    <div className="brand">
      <span className="brand-icon" aria-hidden="true"><Plus size={21} strokeWidth={3.5} /></span>
      <span>MediVault</span>
    </div>
  );
}
