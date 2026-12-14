import { useState, useEffect, type ReactNode } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight, CalendarDays, ClipboardList, FileText, FolderOpen, Link2,
  Pill, QrCode, ScanLine, Share2, ShieldCheck, Stethoscope, Users,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import VaultIllustration from '../components/VaultIllustration';
import ShareModal from '../components/ShareModal';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import type { User, MedicalRecord } from '../types';
import { API_URL, apiFetch } from '../config/api';
import '../styles/dashboard.css';

interface EmergencyProfile {
  emergencyAccessEnabled: boolean;
  emergencyProfile?: {
    bloodGroup?: string;
    allergies?: string[];
    emergencyContacts?: Array<{ name: string; relation: string; phone: string }>;
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatBytes(bytes: number) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

type RecordCategory = 'lab' | 'imaging' | 'prescription' | 'discharge' | 'other';

function detectCategory(name: string): RecordCategory {
  const n = name.toLowerCase();
  if (n.includes('xray') || n.includes('x-ray') || n.includes('mri') || n.includes('ct') || n.includes('scan') || n.includes('ultrasound') || n.includes('imaging')) return 'imaging';
  if (n.includes('prescription') || n.includes('rx') || n.includes('medication') || n.includes('medicine')) return 'prescription';
  if (n.includes('discharge') || n.includes('summary')) return 'discharge';
  if (n.includes('lab') || n.includes('blood') || n.includes('test') || n.includes('report')) return 'lab';
  return 'other';
}

const categoryConfig: Record<RecordCategory, { icon: React.ReactNode; bg: string; color: string; badge: 'blue' | 'purple' | 'green' | 'amber' | 'gray'; label: string }> = {
  lab:          { icon: <FileText size={18} />,      bg: 'var(--blue-50)',   color: 'var(--blue)',   badge: 'blue',   label: 'Lab Report' },
  imaging:      { icon: <ScanLine size={18} />,      bg: 'var(--purple-50)', color: 'var(--purple)', badge: 'purple', label: 'Imaging' },
  prescription: { icon: <Pill size={18} />,          bg: 'var(--green-50)',  color: 'var(--green)',  badge: 'green',  label: 'Prescription' },
  discharge:    { icon: <ClipboardList size={18} />, bg: 'var(--amber-50)',  color: 'var(--amber)',  badge: 'amber',  label: 'Discharge' },
  other:        { icon: <FileText size={18} />,      bg: 'var(--blue-50)',   color: 'var(--blue)',   badge: 'blue',   label: 'Record' },
};

function StatCard({ label, value, icon, tone }: {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone: 'blue' | 'violet' | 'teal' | 'amber';
}) {
  return (
    <div className={`dashboard-stat dashboard-stat--${tone}`}>
      <div className="dashboard-stat-icon" aria-hidden="true">{icon}</div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function RecordsPanel({ records, loading, onShareRecord }: {
  records: MedicalRecord[];
  loading: boolean;
  onShareRecord?: (record: MedicalRecord) => void;
}) {
  const isDoctor = !onShareRecord;
  return (
    <section className="dashboard-panel dashboard-records" aria-labelledby="dashboard-records-title" aria-busy={loading}>
      <div className="dashboard-panel-heading">
        <h2 id="dashboard-records-title">{isDoctor ? 'Patient Records' : 'Recent records'}</h2>
        <Link className="dashboard-text-link" to="/documents">View all <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>

      {loading ? (
        <div className="dashboard-record-skeletons" aria-hidden="true">
          {Array.from({ length: isDoctor ? 3 : 4 }, (_, index) => (
            <LoadingSkeleton key={index} height={46} radius={8} />
          ))}
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={24} />}
          title="No records yet"
          subtitle={isDoctor ? 'Records shared by patients will appear here.' : 'Upload your first medical record to get started.'}
          action={onShareRecord && <Link className="dashboard-record-action" to="/documents/upload">Upload record</Link>}
        />
      ) : (
        <>
          <div className="dashboard-record-columns" aria-hidden="true">
            <span>File name</span>
            <span>Category</span>
          </div>
          <ul className="dashboard-record-list">
            {records.slice(0, 5).map(record => {
              const category = categoryConfig[detectCategory(record.originalName)];

              return (
                <li key={record._id} className="dashboard-record">
                  <div className="dashboard-record-file">
                    <div className="dashboard-record-icon" style={{ background: category.bg, color: category.color }} aria-hidden="true">
                      {category.icon}
                    </div>
                    <div className="dashboard-record-detail">
                      <p title={record.originalName}>{record.originalName}</p>
                      <div className="dashboard-record-meta">
                        {isDoctor && record.user?.name && `Patient: ${record.user.name} · `}
                        {formatBytes(record.size)}
                        {!isDoctor && ' · PDF'}
                      </div>
                    </div>
                  </div>
                  <div className="dashboard-record-category"><Badge variant={category.badge} label={category.label} /></div>
                  {onShareRecord ? (
                    <button
                      type="button"
                      className="dashboard-record-action"
                      onClick={() => onShareRecord(record)}
                      title="Share this record"
                      aria-label={`Share this record: ${record.originalName}`}
                    >
                      <Share2 size={15} aria-hidden="true" />
                      <span>Share</span>
                    </button>
                  ) : (
                    <Link className="dashboard-record-action" to="/documents">
                      <span>View</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

function EmergencyCard({ profile }: { profile: NonNullable<EmergencyProfile['emergencyProfile']> }) {
  return (
    <section className="dashboard-panel dashboard-emergency" aria-labelledby="dashboard-emergency-title">
      <div className="dashboard-emergency-header">
        <div className="dashboard-emergency-icon" aria-hidden="true"><QrCode size={23} /></div>
        <span className="dashboard-emergency-status">Active</span>
      </div>
      <h2 id="dashboard-emergency-title">Emergency QR profile</h2>
      <dl>
        <div><dt>Blood group</dt><dd>{profile.bloodGroup || '—'}</dd></div>
        {Boolean(profile.allergies?.length) && <div><dt>Allergies</dt><dd>{profile.allergies?.join(', ')}</dd></div>}
        {profile.emergencyContacts?.[0] && <div><dt>Emergency contact</dt><dd>{profile.emergencyContacts[0].name}</dd></div>}
      </dl>
      <Link className="dashboard-text-link" to="/emergency-access">View QR <ArrowRight size={15} aria-hidden="true" /></Link>
    </section>
  );
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [emergency, setEmergency] = useState<EmergencyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState({ activeShares: 0, doctors: 0, consultations: 0 });
  const [shareRecord, setShareRecord] = useState<MedicalRecord | null>(null);

  const navigate = useNavigate();
  const token = localStorage.getItem('medivault_token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await apiFetch(`${API_URL}/api/user/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const profileData = await profileRes.json().catch(() => ({}));
        if (!profileRes.ok) throw new Error(profileData.message || 'Failed to load profile');
        const userData: User = profileData.user || profileData.data || profileData;
        setUser(userData);

        const recordsRes = await apiFetch(`${API_URL}/api/records`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const recordsData = await recordsRes.json().catch(() => ({}));
        if (recordsRes.ok) setRecords(recordsData.data || recordsData);

        // Fetch emergency profile for patient
        if (userData.role !== 'doctor') {
          const summaryRes = await apiFetch(`${API_URL}/api/records/summary`, { headers: { Authorization: `Bearer ${token}` } });
          if (summaryRes.ok) setSummary(await summaryRes.json());
          const emergRes = await apiFetch(`${API_URL}/api/emergency/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (emergRes.ok) {
            const emergData = await emergRes.json().catch(() => ({}));
            setEmergency(emergData.data || emergData);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'An error occurred';
        setError(msg);
        if (msg.includes('Token') || msg.includes('Not authorized')) {
          localStorage.removeItem('medivault_token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    if (!token) { navigate('/login'); return; }
    fetchData();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('medivault_token');
    navigate('/login');
  };

  if (error && !user) return <div className="error-banner" role="alert">{error} <a href="/login">Return to login</a></div>;

  if (!user) {
    return <div className="loading-screen">Loading MediVault…</div>;
  }

  const isDoctor = user.role === 'doctor';
  const firstName = user.name.split(' ')[0];
  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const emergencyProfile = !isDoctor && emergency?.emergencyAccessEnabled && emergency.emergencyProfile;

  return (
    <>
      <AppShell user={user} onLogout={handleLogout} pageTitle="Dashboard">
        <div className="dashboard">
          {error && <div className="error-banner" role="alert">{error}</div>}

          <section className="dashboard-hero vault-hero" aria-labelledby="dashboard-welcome">
            <div className="dashboard-hero-copy">
              <p className="dashboard-date"><CalendarDays size={16} aria-hidden="true" />{todayStr}</p>
              <h1 id="dashboard-welcome">Welcome, {isDoctor ? `Dr. ${firstName}` : firstName}</h1>
              <p className="dashboard-intro">
                {isDoctor ? 'Review the medical records your patients have shared with you.' : 'Keep track of your records, shared access, and consultations.'}
              </p>
            </div>
            <VaultIllustration isDoctor={isDoctor} />
          </section>

          <dl className="dashboard-stats" aria-label={isDoctor ? 'Practice overview' : 'Health records overview'}>
            {isDoctor ? (
              <>
                <StatCard label="Shared with me" value={records.length} icon={<FolderOpen size={20} />} tone="blue" />
                <StatCard label="Patients" value={new Set(records.map(record => record.user?.name)).size} icon={<Users size={20} />} tone="violet" />
                <StatCard label="My role" value="Doctor" icon={<Stethoscope size={20} />} tone="teal" />
                <StatCard label="Account status" value="Active" icon={<ShieldCheck size={20} />} tone="amber" />
              </>
            ) : (
              <>
                <StatCard label="Total records" value={records.length} icon={<FolderOpen size={20} />} tone="blue" />
                <StatCard label="Active share links" value={summary.activeShares} icon={<Link2 size={20} />} tone="violet" />
                <StatCard label="Doctors with access" value={summary.doctors} icon={<Stethoscope size={20} />} tone="teal" />
                <StatCard label="Consultations" value={summary.consultations} icon={<CalendarDays size={20} />} tone="amber" />
              </>
            )}
          </dl>

          <div className={`dashboard-detail-grid${emergencyProfile ? ' dashboard-detail-grid--split' : ''}`}>
            <RecordsPanel records={records} loading={loading} onShareRecord={isDoctor ? undefined : setShareRecord} />
            {emergencyProfile && <EmergencyCard profile={emergencyProfile} />}
          </div>
        </div>
      </AppShell>

      {shareRecord && (
        <ShareModal record={shareRecord} onClose={() => setShareRecord(null)} />
      )}
    </>
  );
}
