import React, { useRef, useState } from 'react';
import { CheckCircle2, Loader2, Mail, MailCheck } from 'lucide-react';
import useStore from '../store/useStore';

export default function Newsletter() {
  const subscribeEbma = useStore((state) => state.subscribeEbma);
  const isSubscribing = useStore((state) => state.isSubscribing);
  const [submittedName, setSubmittedName] = useState('');
  const [error, setError] = useState('');
  const duplicateDialog = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubscribing) return;

    const data = new FormData(e.currentTarget);
    const fullName = data.get('fullName').trim();
    if (!fullName) {
      setError('Please enter your full name.');
      return;
    }

    setError('');
    const result = await subscribeEbma({ fullName, email: data.get('email') });
    if (result === 'already-subscribed') {
      duplicateDialog.current?.showModal();
    } else if (result === 'subscribed') {
      setSubmittedName(fullName);
    } else if (result === 'error') {
      setError('We couldn’t confirm your subscription. Please try again.');
    }
  };

  return (
    <section
      aria-label="Subscribe to EBMA Foundation updates"
      style={{
        background: 'var(--cream-soft)',
        borderTop: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        padding: 'clamp(44px, 6vw, 68px) 0',
      }}
    >
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <h2
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)',
              fontWeight: 600,
              color: 'var(--aqua-dark)',
              marginBottom: 8,
            }}
          >
            Be part of our journey!
          </h2>
          <p
            style={{
              fontFamily: "'Poppins', system-ui, sans-serif",
              fontSize: '0.96rem',
              color: 'var(--aqua-deep)',
              fontWeight: 500,
            }}
          >
            Get inspiring stories, updates, and impact reports. We promise not to spam you.
          </p>
        </div>

        {submittedName ? (
          <div
            role="status"
            style={{
              maxWidth: 680,
              margin: '0 auto',
              background: 'var(--white)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--r-md)',
              padding: '24px 28px',
              textAlign: 'center',
              boxShadow: '0 10px 26px rgba(11, 79, 74, 0.06)',
            }}
          >
            <CheckCircle2 size={36} color="var(--aqua-deep)" style={{ marginBottom: 10 }} />
            <h3 style={{ fontSize: '1.35rem', color: 'var(--ink)', marginBottom: 6 }}>
              Thank you, {submittedName}!
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', marginBottom: 16 }}>
              You’re subscribed to EBMA Foundation updates and impact reports.
            </p>
            <button
              type="button"
              className="btn btn-emerald"
              onClick={() => setSubmittedName('')}
            >
              Subscribe Another Email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="newsletter-form-grid" aria-busy={isSubscribing}>
            <div className="newsletter-field">
              <label htmlFor="nl-first-name" className="newsletter-label">
                Full Name
              </label>
              <input
                id="nl-first-name"
                name="fullName"
                autoComplete="name"
                type="text"
                className="newsletter-input"
                disabled={isSubscribing}
                required
              />
            </div>

            <div className="newsletter-field">
              <label htmlFor="nl-email" className="newsletter-label">
                Email
              </label>
              <input
                id="nl-email"
                name="email"
                autoComplete="email"
                type="email"
                className="newsletter-input"
                disabled={isSubscribing}
                required
              />
            </div>

            <button type="submit" className="newsletter-submit-btn" disabled={isSubscribing}>
              {isSubscribing ? (
                <><Loader2 className="newsletter-spinner" size={16} aria-hidden="true" /> Subscribing…</>
              ) : (
                <><Mail size={16} aria-hidden="true" /> Subscribe</>
              )}
            </button>
            {error && <p className="newsletter-error" role="alert">{error}</p>}
          </form>
        )}

        <dialog
          className="newsletter-dialog"
          ref={duplicateDialog}
          aria-labelledby="newsletter-dialog-title"
          aria-describedby="newsletter-dialog-message"
        >
          <MailCheck size={40} color="var(--aqua-deep)" aria-hidden="true" />
          <h3 id="newsletter-dialog-title">Already subscribed</h3>
          <p id="newsletter-dialog-message">This email address is already subscribed to EBMA Foundation updates.</p>
          <form method="dialog">
            <button className="btn btn-emerald">Got it</button>
          </form>
        </dialog>
      </div>

      <style>{`
        .newsletter-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(180px, 1fr);
          gap: 14px;
          align-items: end;
          max-width: 1120px;
          margin: 0 auto;
        }
        .newsletter-field {
          display: flex;
          flex-direction: column;
          
          gap: 6px;
        }
        .newsletter-label {
          font-family: 'Poppins', system-ui, sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--ink);
        }
        .newsletter-input {
          width: 100%;
          height: 46px;
          padding: 10px 14px;
          border: 1px solid var(--line-strong);
          border-radius: var(--r-sm);
          background: var(--white);
          color: var(--ink);
          font-family: 'Poppins', system-ui, sans-serif;
          font-size: 0.92rem;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .newsletter-input:focus {
          border-color: var(--aqua);
          box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.14);
        }
        .newsletter-submit-btn {
          height: 46px;
          padding: 0 24px;
          border: none;
          border-radius: var(--r-sm);
          background: var(--aqua-dark);
          color: var(--white);
          font-family: 'Poppins', system-ui, sans-serif;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
        }
        .newsletter-submit-btn:disabled {
          opacity: 0.8;
          cursor: wait;
        }
        @media (prefers-reduced-motion: no-preference) {
          .newsletter-spinner { animation: newsletter-spin 0.8s linear infinite; }
        }
        @keyframes newsletter-spin { to { transform: rotate(360deg); } }
        .newsletter-error {
          grid-column: 1 / -1;
          color: #b42318;
        }
        .newsletter-dialog {
          width: min(420px, calc(100% - 32px));
          margin: auto;
          padding: 32px 24px;
          border: 0;
          border-radius: var(--r-md);
          background: var(--white);
          color: var(--ink);
          text-align: center;
        }
        .newsletter-dialog::backdrop { background: rgb(8 35 33 / 55%); }
        .newsletter-dialog h3 { margin: 12px 0 8px; font-size: 1.5rem; }
        .newsletter-dialog p { color: var(--ink-muted); margin-bottom: 20px; }
        .newsletter-submit-btn:hover:not(:disabled) {
          background: var(--aqua-deep);
          transform: translateY(-1px);
          box-shadow: 0 8px 18px rgba(11, 79, 74, 0.18);
        }
        @media (max-width: 900px) {
          .newsletter-form-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 560px) {
          .newsletter-form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
