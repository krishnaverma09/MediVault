import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle, FileText, QrCode } from 'lucide-react';
import Brand from '../components/Brand';
import VaultIllustration from '../components/VaultIllustration';

const features = [
  {
    icon: FileText,
    title: 'Secure record storage',
    description: 'Store your medical documents in one place and access them when you need them.',
  },
  {
    icon: CheckCircle,
    title: 'Consent-based sharing',
    description: 'Give doctors time-limited access to selected records and revoke it at any time.',
  },
  {
    icon: QrCode,
    title: 'Emergency QR access',
    description: 'Make selected health information available in an emergency by scanning a QR code.',
  },
];

const steps = [
  { title: 'Create an account', description: 'Register as a patient or doctor.' },
  { title: 'Upload records', description: 'Add your medical documents to your patient portal.' },
  { title: 'Share and manage', description: 'Choose which doctors can access your records and for how long.' },
];

export default function Landing() {
  const navigate = useNavigate();

  const scrollToFeatures = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('features')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  };

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-inner">
          <Brand />
          <nav className="landing-actions" aria-label="Account">
            <button type="button" className="btn-outline" onClick={() => navigate('/login')}>Login</button>
            <button type="button" className="btn-primary" onClick={() => navigate('/signup')}>Get Started</button>
          </nav>
        </div>
      </header>

      <main className="landing-inner landing-main">
        <section className="landing-hero vault-hero">
          <div className="landing-hero-copy">
            <h1>Your health records,<br /> <span>secure and accessible</span></h1>
            <p>Keep your medical records together and choose what you share with your doctors.</p>
            <div className="landing-actions">
              <button type="button" className="btn-primary" onClick={() => navigate('/signup')}>
                Get Started Free <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button type="button" className="btn-outline" onClick={scrollToFeatures}>Learn More</button>
            </div>
          </div>
          <VaultIllustration />
        </section>

        <section id="features" className="landing-section" aria-labelledby="landing-features">
          <h2 id="landing-features">Manage your medical records</h2>
          <div className="landing-features">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="card landing-feature">
                <div className="landing-feature-icon" aria-hidden="true"><Icon size={22} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section landing-steps" aria-labelledby="landing-steps">
          <h2 id="landing-steps">How it works</h2>
          <ol>
            {steps.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-cta">
          <h2>Ready to take control of your health data?</h2>
          <button type="button" className="btn-primary" onClick={() => navigate('/signup')}>
            Get Started Free <ArrowRight size={16} aria-hidden="true" />
          </button>
        </section>
      </main>

      <footer className="landing-footer">MediVault &copy; {new Date().getFullYear()}</footer>
    </div>
  );
}
