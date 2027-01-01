import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Users, Building2, MapPin, CheckCircle2, Sparkles, ArrowUpRight } from 'lucide-react';
import ScriptForm from '../components/ScriptForm';
import { ABMSS_STYLE_CARDS } from '../data/cleftData';
import { useStaggerOnChange } from '../utils/usePageAnimations';
import './GetInvolved.css';

gsap.registerPlugin(ScrollTrigger);

const VOLUNTEER_URL =
  'https://script.google.com/macros/s/AKfycbzVm_OwCcAoOsuVWlzO7NH2gh6jftYcfkDAOsPe5RL7rUQ_S4ea4ZH1-BuPnMnUARWj/exec';
const CSR_URL =
  'https://script.google.com/macros/s/AKfycbysrnG9M1hQRsE076DLL11_GE21yR4n2foTRqYUsGAM3Wl9ZTyy5W8hbGmNnxQUuBcT/exec';
const CENTER_URL =
  'https://script.google.com/macros/s/AKfycbyUEj4JEpEfoqsrkVLpBGg1mtYXM2RavdiSozA5t0IZN9U2Dpbr12QFZtWOpNIw68DO/exec';

function ApplicationForm({ active, title, url, submitLabel, confirmation, children }) {
  const [submitted, setSubmitted] = useState(false);
  const confirmationRef = useRef(null);

  useEffect(() => {
    if (active && submitted) confirmationRef.current.showModal();
  }, [active, submitted]);

  return (
    <div hidden={!active}>
      <ScriptForm
        className={active ? 'surface-card gi-form-panel' : 'surface-card'}
        url={url}
        submitLabel={submitLabel}
        onSuccess={() => setSubmitted(true)}
      >
        <h2 style={{ fontSize: '1.75rem', marginBottom: 16 }}>{title}</h2>
        {children}
      </ScriptForm>

      {active && submitted && (
        <dialog
          ref={confirmationRef}
          className="gi-confirmation"
          aria-labelledby="gi-confirmation-title"
          onClose={() => setSubmitted(false)}
        >
          <CheckCircle2 size={48} color="var(--emerald)" aria-hidden="true" />
          <h2 id="gi-confirmation-title">Application submitted</h2>
          <p>{confirmation}</p>
          <form method="dialog">
            <button className="btn btn-emerald">Done</button>
          </form>
        </dialog>
      )}
    </div>
  );
}

const WAYS_TO_JOIN = [
  {
    step: '01',
    title: 'Spot & Screen Early',
    text: 'Help families identify cleft lip and palate conditions early and connect children with timely care.',
    image:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  },
  {
    step: '02',
    title: 'Build Voice & Confidence',
    text: 'Support speech clarity circles, caregiver workshops, and welcoming classrooms for cleft learners.',
    image:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
  },
  {
    step: '03',
    title: 'Scale Local Centers',
    text: 'Collaborate through CSR grants, hospital links, and community centers that stay close to families.',
    image:
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80',
  },
];

export default function GetInvolved() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'volunteer';
  const [activeTab, setActiveTab] = useState(initialTab);
  const wrapRef = useRef(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['volunteer', 'csr', 'center'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.gi-hero-item', {
        y: 18,
        opacity: 0,
        duration: 0.62,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gi-banner', {
        scrollTrigger: {
          trigger: '.gi-banner',
          start: 'top 90%',
          once: true,
        },
        y: 22,
        opacity: 0,
        duration: 0.62,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gi-way-card', {
        scrollTrigger: {
          trigger: '.gi-ways-row',
          start: 'top 90%',
          once: true,
        },
        y: 22,
        opacity: 0,
        duration: 0.58,
        stagger: 0.11,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.gi-role-card', {
        scrollTrigger: {
          trigger: '.gi-roles-row',
          start: 'top 90%',
          once: true,
        },
        y: 22,
        opacity: 0,
        duration: 0.58,
        stagger: 0.11,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  useStaggerOnChange(wrapRef, '.gi-form-panel', activeTab);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  return (
    <div ref={wrapRef}>
      <section className="page-header">
        <div className="container">
          <span className="kicker gi-hero-item">
            <span className="kicker-dot" /> Get Involved in Cleft Care
          </span>
          <h1 className="gi-hero-item">Volunteer, Partner via CSR, or Open a Cleft Center</h1>
          <p className="gi-hero-item">
            Join cleft outreach, speech education, or hospital & center collaboration. Every hand
            helps a child born with a cleft condition move forward with dignity, clear speech, and
            community belonging.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {/* ABMSS-inspired community impact banner with writing & photo */}
          <div
            className="surface-card grid-2 gi-banner"
            style={{
              alignItems: 'center',
              marginBottom: 42,
              background: 'linear-gradient(135deg, var(--emerald-mist) 0%, var(--white) 100%)',
            }}
          >
            <div>
              <span className="kicker">
                <Sparkles size={13} color="var(--coral)" /> Community Action & Outreach
              </span>
              <h2 style={{ fontSize: '2rem', marginBottom: 12 }}>
                Turning Local Compassion Into Lasting Cleft Support
              </h2>
              <p style={{ fontSize: '0.94rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
                Many families in rural and underserved districts miss early cleft care or speech
                guidance simply because help feels far away. By volunteering on the ground,
                aligning corporate CSR resources, or opening a local center, you bring care and
                learning right to the neighborhood.
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--emerald)', fontWeight: 600 }}>
                Select a pathway below to jump straight into the corresponding application form.
              </p>
            </div>
            <div>
              <img
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80"
                alt="Volunteers and community members working together"
                style={{
                  width: '100%',
                  height: 250,
                  objectFit: 'cover',
                  borderRadius: 'var(--r-md)',
                  display: 'block',
                }}
              />
            </div>
          </div>

          {/* Three visual pillars of participation */}
          <div style={{ marginBottom: 44 }}>
            <div style={{ marginBottom: 20 }}>
              <span className="kicker">
                <span className="kicker-dot" /> How Your Support Works
              </span>
              <h2 style={{ fontSize: '1.9rem' }}>Three Ways We Create Change Together</h2>
            </div>
            <div className="grid-3 gi-ways-row">
              {WAYS_TO_JOIN.map((item) => (
                <article key={item.step} className="photo-card gi-way-card">
                  <img src={item.image} alt={item.title} style={{ height: 185 }} />
                  <div className="photo-card-body">
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: 'var(--coral)',
                        letterSpacing: '0.08em',
                      }}
                    >
                      STEP {item.step}
                    </span>
                    <h3 style={{ fontSize: '1.3rem', margin: '6px 0' }}>{item.title}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Pathway selector cards */}
          <div style={{ marginBottom: 18 }}>
            <span className="kicker">
              <span className="kicker-dot" /> Choose Your Role
            </span>
            <h2 style={{ fontSize: '1.9rem' }}>Pick How You Want to Contribute</h2>
          </div>

          <div className="grid-3 gi-roles-row" style={{ marginBottom: 36 }}>
            {ABMSS_STYLE_CARDS.map((card) => {
              const isSelected = activeTab === card.key;
              return (
                <div
                  key={card.key}
                  className="photo-card gi-role-card"
                  style={{
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--emerald)' : 'var(--line)',
                    boxShadow: isSelected ? '0 14px 28px rgba(15, 118, 110, 0.12)' : undefined,
                  }}
                  onClick={() => switchTab(card.key)}
                >
                  <img src={card.image} alt={card.title} style={{ height: 195 }} />
                  <div className="photo-card-body">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 4,
                      }}
                    >
                      <h3 style={{ fontSize: '1.3rem' }}>{card.title}</h3>
                      <ArrowUpRight
                        size={17}
                        color={isSelected ? 'var(--coral)' : 'var(--emerald)'}
                      />
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{card.caption}</p>
                  </div>
                </div>
              );
            })}
          </div>


          <div style={{ maxWidth: 860 }}>
            <div className="soft-tabs">
              <button
                type="button"
                className={`soft-tab ${activeTab === 'volunteer' ? 'active' : ''}`}
                onClick={() => switchTab('volunteer')}
              >
                <Users size={15} /> 1. Volunteer
              </button>
              <button
                type="button"
                className={`soft-tab ${activeTab === 'csr' ? 'active' : ''}`}
                onClick={() => switchTab('csr')}
              >
                <Building2 size={15} /> 2. CSR Partnership
              </button>
              <button
                type="button"
                className={`soft-tab ${activeTab === 'center' ? 'active' : ''}`}
                onClick={() => switchTab('center')}
              >
                <MapPin size={15} /> 3. Start / Partner a Center
              </button>
            </div>

            <ApplicationForm
              active={activeTab === 'volunteer'}
              title="Cleft Volunteer"
              url={VOLUNTEER_URL}
              submitLabel="Submit Volunteer Form"
              confirmation="Thank you for volunteering. Our cleft coordination team will reach out soon."
            >
              <div className="grid-2">
                <div className="form-block">
                  <label htmlFor="FullName" className="form-label">Full Name *</label>
                  <input id="FullName" name="FullName" type="text" className="form-control" required />
                </div>
                <div className="form-block">
                  <label htmlFor="Email" className="form-label">Email *</label>
                  <input id="Email" name="Email" type="email" className="form-control" required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-block">
                  <label htmlFor="PhoneNumber" className="form-label">Phone *</label>
                  <input id="PhoneNumber" name="PhoneNumber" type="tel" className="form-control" required />
                </div>
                <div className="form-block">
                  <label htmlFor="CleftRole" className="form-label">Cleft Role *</label>
                  <select id="CleftRole" name="CleftRole" className="form-control" required>
                    <option value="Cleft Screening & Family Support">Cleft Screening & Family Support</option>
                    <option value="Cleft Speech & Classroom Learning">Cleft Speech & Classroom Learning</option>
                    <option value="Surgical & Hospital Camp Volunteer">Surgical & Hospital Camp Volunteer</option>
                  </select>
                </div>
              </div>
              <div className="form-block">
                <label htmlFor="Notes" className="form-label">Notes</label>
                <textarea id="Notes" name="Notes" rows="3" className="form-control" />
              </div>
            </ApplicationForm>

            <ApplicationForm
              active={activeTab === 'csr'}
              title="CSR Cleft Partnership"
              url={CSR_URL}
              submitLabel="Submit CSR Inquiry"
              confirmation="Thank you for your CSR inquiry. Our team will reach out soon."
            >
              <div className="grid-2">
                <div className="form-block">
                  <label htmlFor="csr-OrganizationName" className="form-label">Organization *</label>
                  <input id="csr-OrganizationName" name="OrganizationName" type="text" className="form-control" required />
                </div>
                <div className="form-block">
                  <label htmlFor="csr-ContactPerson" className="form-label">Contact Person *</label>
                  <input id="csr-ContactPerson" name="ContactPerson" type="text" className="form-control" required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-block">
                  <label htmlFor="csr-Email" className="form-label">Email *</label>
                  <input id="csr-Email" name="Email" type="email" className="form-control" required />
                </div>
                <div className="form-block">
                  <label htmlFor="csr-CleftFocus" className="form-label">Cleft Focus *</label>
                  <select id="csr-CleftFocus" name="CleftFocus" className="form-control" required>
                    <option>Cleft Surgery & Aftercare</option>
                    <option>Cleft Speech & School Education</option>
                    <option>Cleft Care + Education</option>
                  </select>
                </div>
              </div>
              <div className="form-block">
                <label htmlFor="csr-GrantDetails" className="form-label">Grant Details</label>
                <textarea id="csr-GrantDetails" name="GrantDetails" rows="3" className="form-control" />
              </div>
            </ApplicationForm>

            <ApplicationForm
              active={activeTab === 'center'}
              title="Start / Partner a Cleft Center"
              url={CENTER_URL}
              submitLabel="Submit Center Proposal"
              confirmation="Thank you for your center proposal. Our team will reach out soon."
            >
              <div className="grid-2">
                <div className="form-block">
                  <label htmlFor="center-InstitutionName" className="form-label">Institution / Name *</label>
                  <input id="center-InstitutionName" name="InstitutionName" type="text" className="form-control" required />
                </div>
                <div className="form-block">
                  <label htmlFor="center-Location" className="form-label">Location (District & State) *</label>
                  <input id="center-Location" name="Location" type="text" className="form-control" required />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-block">
                  <label htmlFor="center-Email" className="form-label">Email *</label>
                  <input id="center-Email" name="Email" type="email" className="form-control" required />
                </div>
                <div className="form-block">
                  <label htmlFor="center-CenterType" className="form-label">Center Type *</label>
                  <select id="center-CenterType" name="CenterType" className="form-control" required>
                    <option>Cleft Care & Screening Center</option>
                    <option>Cleft Speech & Education Center</option>
                    <option>Partner Surgical Hospital</option>
                  </select>
                </div>
              </div>
              <div className="form-block">
                <label htmlFor="center-Note" className="form-label">Facility & Local Cleft Need *</label>
                <textarea id="center-Note" name="Note" rows="3" required className="form-control" />
              </div>
            </ApplicationForm>
          </div>
        </div>
      </section>
    </div>
  );
}
