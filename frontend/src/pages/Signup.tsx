import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRound, Stethoscope } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { API_URL, apiFetch } from '../config/api';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Signup failed');
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Choose how you’ll use MediVault." isDoctor={role === 'doctor'}>
      {error && <div className="error-banner" role="alert">{error}</div>}

      <fieldset className="auth-role-field">
        <legend>I am a…</legend>
        <div className="auth-role-options">
          {([
            { value: 'patient', icon: <UserRound size={21} />, title: 'Patient', desc: 'Manage my health records' },
            { value: 'doctor', icon: <Stethoscope size={21} />, title: 'Doctor', desc: 'Access shared patient records' },
          ] as const).map(option => (
            <button key={option.value} type="button" className="auth-role-option" aria-pressed={role === option.value} onClick={() => setRole(option.value)}>
              <span aria-hidden="true">{option.icon}</span>
              <strong>{option.title}</strong>
              <small>{option.desc}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <form onSubmit={handleSignup} className="auth-form">
        <div className="form-group">
          <label htmlFor="name">Full name</label>
          <input id="name" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Jane Doe" required />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading && <span className="auth-spinner" aria-hidden="true" />}
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}
