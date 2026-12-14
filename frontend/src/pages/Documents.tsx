import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, FileText, FolderOpen, Inbox, Plus } from 'lucide-react';
import ShareModal from '../components/ShareModal';
import AppShell from '../components/AppShell';
import type { User, MedicalDocument, ShareDocument } from '../types';
import { API_URL, apiFetch } from '../config/api';

export default function Documents() {
  const [shareDoc, setShareDoc] = useState<MedicalDocument | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [myDocs, setMyDocs] = useState<MedicalDocument[]>([]);
  const [sharedDocs, setSharedDocs] = useState<ShareDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const token = localStorage.getItem('medivault_token');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const profileRes = await apiFetch(`${API_URL}/api/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const profileData = await profileRes.json().catch(() => ({}));
      if (!profileRes.ok) throw new Error(profileData.message || 'Failed to load profile');
      const userData: User = profileData.user || profileData.data || profileData;
      setUser(userData);

      if (userData.role === 'doctor') {
        const docsRes = await apiFetch(`${API_URL}/api/documents/doctor/shared-documents`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const docsData = await docsRes.json().catch(() => ({}));
        if (docsRes.ok) setSharedDocs(docsData.data || []);
      } else {
        const myRes = await apiFetch(`${API_URL}/api/documents/patient/my-documents`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const myData = await myRes.json().catch(() => ({}));
        if (myRes.ok) setMyDocs(myData.data || []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An error occurred';
      setError(msg);
      if (msg.includes('Token')) {
        localStorage.removeItem('medivault_token');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [token, navigate, fetchData]);

  const viewDoctorDoc = async (shareId: string, download = false) => {
    try {
      const response = await apiFetch(`${API_URL}/api/documents/doctor/view/${shareId}${download ? "?download=true" : ""}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Access denied');
      window.open(result.data.fileUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error(err);
      alert('Failed to log access or open document.');
    }
  };

  const viewPatientDoc = async (documentId: string) => {
    try {
      const response = await apiFetch(`${API_URL}/api/documents/patient/view/${documentId}`, { headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to open document');
      window.open(result.data.fileUrl, '_blank', 'noopener,noreferrer');
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to open document'); }
  };

  const downloadDoc = async (shareId: string) => {
    await viewDoctorDoc(shareId, true);
  };

  const handleLogout = () => {
    localStorage.removeItem('medivault_token');
    navigate('/login');
  };

  if (error && !user) return <div className="error-banner" role="alert">{error} <a href="/login">Return to login</a></div>;

  if (loading || !user) return <div className="loading-screen">Loading Documents…</div>;

  const isDoctor = user.role === 'doctor';
  return (
    <AppShell
      user={user}
      onLogout={handleLogout}
      pageTitle={isDoctor ? 'Shared Records' : 'My Records'}
      pageIcon={isDoctor ? <Inbox size={28} /> : <FolderOpen size={28} />}
      pageSubtitle={isDoctor ? 'Documents shared with you by patients' : 'Your uploaded medical documents'}
    >
      {error && <div className="error-banner" role="alert">{error}</div>}

      <section className="card records-card" aria-labelledby="documents-list-title">
        <div className="records-card-heading">
          <h2 id="documents-list-title">{isDoctor ? 'Shared Documents (Secure Inbox)' : 'My Uploaded Documents'}</h2>
          {!isDoctor && (
            <button className="btn-outline" type="button" onClick={() => navigate('/documents/upload')}>
              <Plus size={16} aria-hidden="true" /> Upload New
            </button>
          )}
        </div>
        {isDoctor ? (
          sharedDocs.length === 0 ? (
            <p className="no-data">No documents have been shared with you.</p>
          ) : (
            <ul className="records-list">
              {sharedDocs.map(share => (
                <li key={share.shareId} className="record-item document-row">
                  <div className="document-detail">
                    <div className="document-icon" aria-hidden="true"><FileText size={19} /></div>
                    <div className="record-info">
                      <strong title={share.document?.title}>{share.document?.title || 'Untitled Document'}</strong>
                      <span className="document-type">{share.document?.documentType || 'Report'}</span>
                      <span>Patient: {share.patient?.name} ({share.patient?.email})</span>
                      {share.document?.description && <span>Notes: {share.document.description}</span>}
                      <span>
                        Shared {new Date(share.sharedAt).toLocaleString()} &bull; Permission: <b>{share.permission}</b>
                        {share.expiresAt && ` · Expires ${new Date(share.expiresAt).toLocaleString()}`}
                      </span>
                    </div>
                  </div>
                  <div className="record-actions">
                    <button type="button" className="btn-link" onClick={() => viewDoctorDoc(share.shareId)}>View</button>
                    {(share.permission === 'DOWNLOAD' || share.permission === 'FULL_ACCESS') && (
                      <button type="button" className="btn-sm btn-blue" onClick={() => downloadDoc(share.shareId)}>
                        <Download size={15} aria-hidden="true" /> Download
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : myDocs.length === 0 ? (
          <p className="no-data">You haven't uploaded any documents yet.</p>
        ) : (
          <ul className="records-list">
            {myDocs.map(doc => (
              <li key={doc._id} className="record-item document-row">
                <div className="document-detail">
                  <div className="document-icon" aria-hidden="true"><FileText size={19} /></div>
                  <div className="record-info">
                    <strong title={doc.title}>{doc.title}</strong>
                    <span className="document-type">{doc.documentType}</span>
                    {doc.description && <span>{doc.description}</span>}
                    <span>Uploaded {new Date(doc.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="record-actions">
                  <button type="button" className="btn-link" onClick={() => setShareDoc(doc)}>Share / Manage access</button>
                  <button type="button" className="btn-link" onClick={() => viewPatientDoc(doc._id)}>View</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {shareDoc && <ShareModal record={{ ...shareDoc, originalName: shareDoc.title, size: 0 }} onClose={() => setShareDoc(null)} />}
    </AppShell>
  );
}
