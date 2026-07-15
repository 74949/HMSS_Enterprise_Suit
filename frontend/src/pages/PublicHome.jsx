import {
  Activity,
  ArrowRight,
  BedDouble,
  BrainCircuit,
  Building2,
  FileCheck2,
  HeartPulse,
  LockKeyhole,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import "../styles/public-home.css";

const capabilities = [
  {
    icon: Users,
    title: "Unified patient journey",
    text: "Registration, appointments, consultations, diagnostics, pharmacy, billing and follow-up in one protected workflow.",
  },
  {
    icon: BedDouble,
    title: "Inpatient and emergency care",
    text: "Live bed board, admissions, transfers, nursing observations, triage and verified discharge workflows.",
  },
  {
    icon: Activity,
    title: "Sleep laboratory workspace",
    text: "EDF upload, channel indexing, waveform review, clinician annotations and PSG study management.",
  },
  {
    icon: FileCheck2,
    title: "Claims and TPA operations",
    text: "Pre-authorisation, document review, adjudication, settlement tracking and restricted insurer access.",
  },
  {
    icon: LockKeyhole,
    title: "Security by design",
    text: "Role-based access, identity verification, encryption, audit trails and protected clinical information.",
  },
  {
    icon: BrainCircuit,
    title: "Clinical intelligence foundation",
    text: "A JavaScript platform prepared for validated sleep analytics, decision support and future AI services.",
  },
];

export default function PublicHome({ onLogin }) {
  return (
    <div className="public-home">
      <header className="public-nav">
        <a className="public-brand" href="#home" aria-label="HMSS home">
          <span><HeartPulse /></span>
          <div>
            <b>HMSS</b>
            <small>Hospital Management Software Solution</small>
          </div>
        </a>

        <nav>
          <a href="#platform">Platform</a>
          <a href="#security">Security</a>
          <a href="#clinical">Clinical</a>
          <a href="#contact">Contact</a>
        </nav>

        <button className="public-login-button" onClick={onLogin}>
          Secure login <ArrowRight />
        </button>
      </header>

      <main>
        <section className="public-hero" id="home">
          <div className="public-hero-grid" aria-hidden="true" />
          <div className="public-hero-copy">
            <p className="public-eyebrow">
              <ShieldCheck /> Enterprise healthcare operations
            </p>
            <h1>
              One secure system for
              <span> connected hospital care.</span>
            </h1>
            <p className="public-lead">
              HMSS brings hospital administration, clinical workflows, sleep
              diagnostics, inpatient operations and insurance processes into a
              single role-aware JavaScript platform.
            </p>
            <div className="public-actions">
              <button className="public-primary" onClick={onLogin}>
                Open secure workspace <ArrowRight />
              </button>
              <a className="public-secondary" href="#platform">
                Explore the platform
              </a>
            </div>

            <div className="public-trust-strip">
              <div><ShieldCheck /><span><b>Role-aware</b><small>Restricted access</small></span></div>
              <div><LockKeyhole /><span><b>Protected</b><small>Encrypted workflows</small></span></div>
              <div><Activity /><span><b>Clinical</b><small>PSG-ready platform</small></span></div>
            </div>
          </div>

          <div className="public-hero-panel">
            <div className="public-panel-head">
              <span>Operational overview</span>
              <b>HMSS Central Hospital</b>
            </div>
            <div className="public-panel-kpis">
              <article><Users /><span><b>1,248</b><small>Patient records</small></span></article>
              <article><Stethoscope /><span><b>42</b><small>Clinical users</small></span></article>
              <article><BedDouble /><span><b>78%</b><small>Bed occupancy</small></span></article>
              <article><FileCheck2 /><span><b>26</b><small>Active claims</small></span></article>
            </div>
            <div className="public-care-flow">
              <p>Connected care workflow</p>
              {["Registration", "Consultation", "Diagnostics", "Treatment", "Settlement"].map(
                (item, index) => (
                  <div key={item}>
                    <span>{index + 1}</span>
                    <b>{item}</b>
                    <i>{index < 4 ? "→" : "✓"}</i>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        <section className="public-section" id="platform">
          <div className="public-section-heading">
            <p className="public-eyebrow">Complete hospital platform</p>
            <h2>Designed around real healthcare workflows</h2>
            <p>
              Each workspace is connected through one protected patient journey,
              while users only see functions and information allowed for their role.
            </p>
          </div>
          <div className="public-capability-grid">
            {capabilities.map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <span><Icon /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="public-security" id="security">
          <div>
            <p className="public-eyebrow">Security and accountability</p>
            <h2>Built for controlled clinical access</h2>
            <p>
              HMSS combines identity verification, role-based permissions,
              audit events and protected information handling so that hospital,
              insurer and TPA teams can work without unnecessary data exposure.
            </p>
          </div>
          <div className="public-security-list">
            <div><ShieldCheck /><span><b>Role-based access control</b><small>Access based on assigned duties.</small></span></div>
            <div><LockKeyhole /><span><b>Doctor verification</b><small>OTP-gated sensitive clinical actions.</small></span></div>
            <div><FileCheck2 /><span><b>Traceable decisions</b><small>Claims and clinical action audit history.</small></span></div>
            <div><Building2 /><span><b>Multi-organisation readiness</b><small>Hospital, insurer and TPA workspaces.</small></span></div>
          </div>
        </section>

        <section className="public-clinical" id="clinical">
          <div className="public-clinical-card">
            <Activity />
            <p className="public-eyebrow">Sleep and PSG</p>
            <h2>Clinical waveform review inside the hospital platform</h2>
            <p>
              Phase 9 introduced JavaScript EDF decoding and clinician annotations.
              Phase 10 keeps this workflow connected to billing, pre-authorisation
              and claim documentation.
            </p>
          </div>
          <div className="public-clinical-card">
            <FileCheck2 />
            <p className="public-eyebrow">Insurance and TPA</p>
            <h2>From pre-authorisation to settlement</h2>
            <p>
              Track requests, required evidence, reviewer decisions, approved
              amounts, deductions, settlement references and turnaround time.
            </p>
          </div>
        </section>
      </main>

      <footer id="contact">
        <div className="public-brand footer-brand">
          <span><HeartPulse /></span>
          <div><b>HMSS</b><small>Hospital Management Software Solution</small></div>
        </div>
        <p>Enterprise healthcare workflow prototype · © 2026 HMSS</p>
        <button onClick={onLogin}>Staff and partner login</button>
      </footer>
    </div>
  );
}
