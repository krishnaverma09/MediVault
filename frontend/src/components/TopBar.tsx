import { Menu, Plus, Share2, Stethoscope, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TopBarProps {
  onMenuToggle: () => void;
  isDoctor: boolean;
  menuOpen: boolean;
}

export default function TopBar({ onMenuToggle, isDoctor, menuOpen }: TopBarProps) {
  const navigate = useNavigate();
  const PortalIcon = isDoctor ? Stethoscope : UserRound;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-hamburger"
          onClick={onMenuToggle}
          aria-label="Toggle sidebar"
          aria-controls="portal-sidebar"
          aria-expanded={menuOpen}
        >
          <Menu size={18} aria-hidden="true" />
        </button>
        <span className="topbar-workspace">
          <PortalIcon size={17} aria-hidden="true" />
          {isDoctor ? 'Doctor portal' : 'Patient portal'}
        </span>
      </div>

      {!isDoctor && (
        <div className="topbar-actions">
          <button type="button" className="btn-outline" onClick={() => navigate('/documents/upload')}>
            <Plus size={15} aria-hidden="true" />
            <span>Upload record</span>
          </button>
          <button type="button" className="btn-primary" onClick={() => navigate('/documents')}>
            <Share2 size={15} aria-hidden="true" />
            <span>Share with doctor</span>
          </button>
        </div>
      )}
    </header>
  );
}
