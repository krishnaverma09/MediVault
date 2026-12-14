import { API_URL } from '../config/api';
import { useState, useEffect, useRef } from 'react';
import { X, FileText, Copy, Check } from 'lucide-react';
import type { MedicalRecord } from '../types';

interface ShareModalProps {
  record: MedicalRecord;
  onClose: () => void;
}

type Permission = 'VIEW' | 'DOWNLOAD' | 'FULL_ACCESS';

const permLabels: { value: Permission; label: string }[] = [
  { value: 'VIEW',        label: 'View only' },
  { value: 'DOWNLOAD',    label: 'View + download' },
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function ShareModal({ record, onClose }: ShareModalProps) {
  const [doctorEmail, setDoctorEmail] = useState('');
  const [permission, setPermission] = useState<Permission>('VIEW');
  const [expires, setExpires] = useState('');
  const [sharing, setSharing] = useState(false);
  const [shares, setShares] = useState<Array<{ _id: string; doctorId: { name: string; email: string } }>>([]);
  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);

  const token = localStorage.getItem('medivault_token');

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const closeDialog = () => {
    dialogRef.current?.close();
    onClose();
  };

  const handleShare = async () => {
    if (!doctorEmail.trim()) {
      setError("Please enter the doctor's email.");
      return;
    }
    setError('');
    setSharing(true);

    try {
      const response = await fetch(`${API_URL}/api/documents/share`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: record._id, doctorEmail: doctorEmail.trim(), permission,
          expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : undefined }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Sharing failed');
      await loadShares();
      setShareLink(`${window.location.origin}/documents`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sharing failed');
    } finally {
      setSharing(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
    }
  };

  async function loadShares() {
    const response = await fetch(`${API_URL}/api/documents/shares/${record._id}`, { headers: { Authorization: `Bearer ${token}` } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Unable to load shares');
    setShares(result.data || []);
  }

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/documents/shares/${record._id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.message); return result.data; })
      .then(data => { if (active) setShares(data || []); })
      .catch(err => { if (active) setError(err.message || 'Unable to load shares'); });
    return () => { active = false; };
  }, [record._id, token]);

  const revokeShare = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/api/documents/share/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Unable to revoke access');
      await loadShares();
      setShareLink('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Revocation failed'); }
  };

  const fileName = record.originalName;
  const fileSize = formatBytes(record.size);

  return (
    <dialog
      ref={dialogRef}
      className="share-overlay"
      aria-labelledby="share-dialog-title"
      onClick={e => { if (e.target === e.currentTarget) closeDialog(); }}
      onCancel={e => { e.preventDefault(); closeDialog(); }}
    >
      <div className="share-dialog">
        <header className="share-dialog-header">
          <div>
            <h2 id="share-dialog-title">Share record with doctor</h2>
            <p>{fileName}</p>
          </div>
          <button type="button" className="btn-outline" onClick={closeDialog} aria-label="Close share dialog">
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        <div className="share-dialog-body">
          <div className="share-file">
            <div className="document-icon" aria-hidden="true"><FileText size={18} /></div>
            <div className="record-info">
              <strong title={fileName}>{fileName}</strong>
              <span>{fileSize} · Medical Record</span>
            </div>
            <span className="badge badge-rejected">PDF</span>
          </div>

          {error && <div className="error-banner" role="alert">{error}</div>}

          {shares.length > 0 && (
            <div>
              <strong>Doctors with access</strong>
              <ul className="share-grants">
                {shares.map(share => (
                  <li key={share._id}>
                    <span>{share.doctorId?.name} ({share.doctorId?.email})</span>
                    <button type="button" className="btn-sm btn-danger" onClick={() => revokeShare(share._id)}>Revoke access</button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="share-doctor-email">Doctor's email</label>
            <input
              id="share-doctor-email"
              type="email"
              value={doctorEmail}
              onChange={e => setDoctorEmail(e.target.value)}
              placeholder="doctor@hospital.com"
            />
          </div>

          <fieldset className="share-permissions">
            <legend>Permission level</legend>
            <div className="perm-options">
              {permLabels.map(option => (
                <button
                  type="button"
                  key={option.value}
                  className="btn-outline"
                  aria-pressed={permission === option.value}
                  onClick={() => setPermission(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="form-group">
            <label htmlFor="share-expiry">Expires (optional)</label>
            <input
              id="share-expiry"
              type="date"
              min={new Date().toLocaleDateString("en-CA")}
              value={expires}
              onChange={e => setExpires(e.target.value)}
            />
          </div>

          {shareLink && (
            <div className="share-generated">
              <code>{shareLink}</code>
              <button type="button" className="btn-link" onClick={handleCopy}>
                {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}
        </div>

        <footer className="share-dialog-footer">
          <button type="button" className="btn-outline" onClick={closeDialog}>Cancel</button>
          <button type="button" className="btn-primary" onClick={handleShare} disabled={sharing}>
            {sharing ? 'Sending…' : 'Send to doctor'}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
