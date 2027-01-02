import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CircleAlert, HeartHandshake, LoaderCircle, LockKeyhole } from 'lucide-react';
import usePaymentStore from '../store/paymentStore';
import loadRazorpay from '../utils/RazorpayLoder';
import removeRazorpay from '../utils/RazorpayRemove';

// Sample kits and prices: replace with the foundation's real costings.
const KITS = [
  { id: 'feeding', name: 'Infant feeding kit', price: 1500, detail: 'Cleft feeding bottles and guidance for a newborn’s family.' },
  { id: 'school', name: 'School readiness kit', price: 2000, detail: 'Learning materials for a child returning to class.' },
  { id: 'speech', name: 'Speech practice kit', price: 3000, detail: 'Practice aids and sessions after palate repair.' },
  { id: 'travel', name: 'Surgery travel support', price: 5000, detail: 'Transport and food for a family’s hospital visit.' },
];

const FIELDS = [
  { key: 'name', label: 'Full name', type: 'text', auto: 'name', test: (v) => /^\p{L}[\p{L}\p{M} .'-]+$/u.test(v), msg: 'Enter your full name.' },
  { key: 'email', label: 'Email', type: 'email', auto: 'email', test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Enter a valid email address.' },
  { key: 'pan', label: 'PAN number', type: 'text', auto: 'off', test: (v) => /^[A-Z]{5}\d{4}[A-Z]$/.test(v), msg: 'Enter a PAN like ABCDE1234F.' },
  { key: 'phone', label: 'Phone number', type: 'tel', auto: 'tel', test: (v) => /^(\+91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')), msg: 'Enter a 10-digit Indian mobile number.' },
];

const EMPTY_DONOR = { name: '', phone: '', pan: '', email: '' };
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const key = import.meta.env.VITE_RAZORPAY_KEY_ID?.trim();

function openCheckout(order, prefill, signal) {
  // Settle once, even if Razorpay dismisses the modal after another callback.
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      name: 'EBMA Foundation',
      description: 'Donation for cleft care and education',
      prefill,
      theme: { color: '#0f766e' },
      retry: { enabled: false },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.on('payment.failed', ({ error }) => {
      reject(new Error(error?.description || 'Your payment could not be completed.'));
      checkout.close();
    });
    signal.addEventListener('abort', () => {
      resolve(null);
      checkout.close();
    }, { once: true });
    checkout.open();
  });
}

function PaymentAlert({ notice, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const Icon = notice.success ? HeartHandshake : CircleAlert;
  return (
    <dialog ref={dialog} className="dn-alert" data-success={!!notice.success} data-lenis-prevent=""
      aria-labelledby="payment-title" aria-describedby="payment-message" onClose={onClose}>
      <div className="dn-alert-icon"><Icon size={36} aria-hidden="true" /></div>
      <h2 id="payment-title">{notice.title}</h2>
      <p id="payment-message">{notice.message}</p>
      {notice.paymentId && <div className="dn-reference">Payment ID <strong>{notice.paymentId}</strong></div>}
      <button type="button" className="btn btn-aqua" onClick={() => dialog.current.close()}>
        {notice.success ? 'Done' : 'Close'}
      </button>
    </dialog>
  );
}

export default function Donate() {
  const [params] = useSearchParams();
  const preset = params.get('amount');
  const [mode, setMode] = useState('amount');
  const [qty, setQty] = useState({});
  const [amount, setAmount] = useState(preset || '1500');
  const [stage, setStage] = useState(1);
  const [donor, setDonor] = useState(EMPTY_DONOR);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [pending, setPending] = useState(null);
  const [checkoutStatus, setCheckoutStatus] = useState('');
  const attempt = useRef(null);
  const { createOrder, verifyPayment, isCreatingOrder, isVerifyingPayment } = usePaymentStore();
  const status = isVerifyingPayment ? 'Verifying payment…'
    : isCreatingOrder ? 'Creating order…' : checkoutStatus;

  useEffect(() => {
    if (preset && !attempt.current && !pending) { setMode('amount'); setAmount(preset); setStage(1); }
  }, [preset, pending]);

  useEffect(() => () => {
    if (attempt.current) {
      attempt.current.abort();
      removeRazorpay();
    }
  }, []);

  const total = mode === 'kits'
    ? KITS.reduce((sum, k) => sum + k.price * (qty[k.id] || 0), 0)
    : Number(amount) || 0;

  const step = (id, by) => {
    setErrors({});
    setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + by) }));
  };

  const filled = FIELDS.filter((f) => f.test(donor[f.key].trim())).length;

  const check = (f) => {
    const v = donor[f.key].trim();
    if (v) setErrors((all) => ({ ...all, [f.key]: f.test(v) ? undefined : f.msg }));
  };

  const next = () => {
    const paise = Math.round(total * 100);
    if (total < 100 || !Number.isSafeInteger(paise) || paise / 100 !== total) {
      setErrors({ total: mode === 'kits' ? 'Add at least one kit.' : 'Enter ₹100 or more, with up to two decimal places.' });
      return;
    }
    setErrors({});
    setStage(2);
  };

  const confirmPayment = async (payment) => {
    try {
      const result = await verifyPayment(payment);
      if (!result?.success) throw new Error('Verification incomplete');
      setNotice({
        success: true,
        title: 'Payment successful',
        message: `Thank you for donating ${rupees(total)} to EBMA Foundation. Your gift helps children receive cleft care and speech support.`,
        paymentId: payment.razorpay_payment_id,
      });
      setPending(null);
      setDonor(EMPTY_DONOR);
      setQty({});
      setMode('amount');
      setAmount('');
      setStage(1);
    } catch {
      setPending(payment);
      setNotice({
        title: 'Payment confirmation pending',
        message: 'We couldn’t verify your donation yet. Please don’t pay again. Save your payment ID and check the payment status below.',
        paymentId: payment.razorpay_payment_id,
      });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (attempt.current || status || notice) return;
    if (pending) { await confirmPayment(pending); return; }
    if (stage === 1) { next(); return; }
    const found = {};
    FIELDS.forEach((f) => { if (!f.test(donor[f.key].trim())) found[f.key] = f.msg; });
    setErrors(found);
    const first = FIELDS.find((f) => found[f.key]);
    if (first) { e.currentTarget.elements.namedItem(first.key).focus(); return; }

    const controller = new AbortController();
    attempt.current = controller;
    const { signal } = controller;
    const fullName = donor.name.trim();
    const email = donor.email.trim();
    const phoneNo = donor.phone.replace(/\D/g, '').slice(-10);
    let title = 'Couldn’t start your donation';
    try {
      if (!key) throw new Error('Online donations are unavailable right now. Please try again later.');
      const response = await createOrder({ amount: total, fullName, email, phoneNo, panNumber: donor.pan.trim() });
      if (signal.aborted) return;
      const order = response?.data;
      if (!order?.id || order.currency !== 'INR' || Number(order.amount) !== Math.round(total * 100)) {
        throw new Error('The order details did not match your donation. Please try again.');
      }

      title = 'Couldn’t open checkout';
      setCheckoutStatus('Loading Razorpay…');
      const loaded = await loadRazorpay();
      if (signal.aborted) return;
      if (!loaded) throw new Error('Check your internet connection and try opening Razorpay again.');

      title = 'Payment not completed';
      setCheckoutStatus('Awaiting payment…');
      const payment = await openCheckout(order, { name: fullName, email, contact: `+91${phoneNo}` }, signal);
      if (signal.aborted) return;
      if (!payment) {
        setNotice({ title: 'Checkout closed', message: 'Your donation hasn’t been confirmed. Your details are still here when you’re ready.' });
        return;
      }
      await confirmPayment({ ...payment, razorpay_order_id: order.id });
    } catch (error) {
      if (!signal.aborted) {
        const message = error.name === 'Error' && error.message !== 'Internal Server Error'
          ? error.message : 'We couldn’t connect to the payment service. Please try again in a moment.';
        setNotice({ title, message });
      }
    } finally {
      if (!signal.aborted) {
        removeRazorpay();
        attempt.current = null;
        setCheckoutStatus('');
      }
    }
  };

  return (
    <section className="dn">
      <div className="container dn-card give-in">
        <aside className="dn-side">
          <h1>Help a child smile and speak</h1>
          <p>Your gift supports cleft care and learning.</p>
          <div className="dn-total">
            <span>Your gift</span>
            <strong key={total} className="pop">{rupees(total)}</strong>
          </div>
          <ol>
            {['Choose your gift', 'Your details'].map((label, i) => (
              <li key={label} className={stage === i + 1 ? 'on' : ''} aria-current={stage === i + 1 ? 'step' : undefined}>
                <b>{stage > i + 1 ? '✓' : i + 1}</b>{label}
              </li>
            ))}
          </ol>
        </aside>

        <form className="dn-main" onSubmit={submit} noValidate aria-busy={!!status}>
          {pending ? (
            <div className="give-in">
              <h2>Check your donation</h2>
              <p className="dn-note">This checks your existing payment without charging you again.</p>
              <div className="dn-reference">Payment ID <strong>{pending.razorpay_payment_id}</strong></div>
              <button type="submit" className="btn btn-aqua dn-go" disabled={!!status}>
                {status && <LoaderCircle className="dn-spinner" size={18} aria-hidden="true" />}
                {status || 'Check payment status'}
              </button>
              <p className="dn-note">Still waiting? <a href="mailto:reza@ebmafoundation.org">Contact us</a> with your payment ID.</p>
            </div>
          ) : stage === 1 ? (
            <div key="gift" className="give-in">
              <h2>Choose your gift</h2>
              <div className="dn-switch">
                {[['amount', 'Quick amount'], ['kits', 'Care kits']].map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={mode === key} onClick={() => { setMode(key); setErrors({}); }}>{label}</button>
                ))}
              </div>

              {mode === 'amount' ? (
                <>
                  <div className="dn-tiles">
                    {[500, 1500, 3000, 5000, 10000, 25000].map((n) => (
                      <button key={n} type="button" aria-pressed={Number(amount) === n} onClick={() => { setAmount(String(n)); setErrors({}); }}>
                        {rupees(n)}
                      </button>
                    ))}
                  </div>
                  <label className="dn-label">
                    Or type another amount (₹100 or more)
                    <input className="form-control" type="number" min="100" step="0.01" inputMode="decimal" value={amount} onChange={(e) => { setAmount(e.target.value); setErrors({}); }} />
                  </label>
                </>
              ) : (
                <div className="dn-kits">
                  {KITS.map((k) => (
                    <div key={k.id} className={`dn-kit ${qty[k.id] ? 'on' : ''}`}>
                      <h3>{k.name}</h3>
                      <p>{k.detail}</p>
                      <div>
                        <strong>{rupees(k.price)}</strong>
                        <span className="stepper">
                          <button type="button" aria-label={`Remove ${k.name}`} onClick={() => step(k.id, -1)}>−</button>
                          <span aria-live="polite">{qty[k.id] || 0}</span>
                          <button type="button" aria-label={`Add ${k.name}`} onClick={() => step(k.id, 1)}>+</button>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {errors.total && <span className="field-err" role="alert">{errors.total}</span>}
              <button type="submit" className="btn btn-coral dn-go" disabled={!!status}>Continue</button>
            </div>
          ) : (
            <div key="details" className="give-in">
              <h2>Your details</h2>
              <div className="progress" aria-hidden="true"><i style={{ width: `${(filled / FIELDS.length) * 100}%` }} /></div>
              <p className="dn-note">{filled} of {FIELDS.length} details complete. All are required.</p>
              <div className="dn-fields">
                {FIELDS.map((f) => (
                  <label key={f.key} className="dn-label">
                    {f.label} * {f.test(donor[f.key].trim()) && <span className="ok">✓</span>}
                    <input
                      className="form-control"
                      name={f.key}
                      type={f.type}
                      autoComplete={f.auto}
                      required
                      disabled={!!status}
                      aria-invalid={!!errors[f.key]}
                      aria-describedby={errors[f.key] ? `dn-${f.key}-error` : undefined}
                      maxLength={f.key === 'pan' ? 10 : 80}
                      value={donor[f.key]}
                      onBlur={() => check(f)}
                      onChange={(e) => {
                        const v = f.key === 'pan' ? e.target.value.toUpperCase() : e.target.value;
                        setDonor({ ...donor, [f.key]: v });
                        setErrors({ ...errors, [f.key]: undefined });
                      }}
                    />
                    {errors[f.key] && <span id={`dn-${f.key}-error`} className="field-err" role="alert">{errors[f.key]}</span>}
                  </label>
                ))}
              </div>
              <div className="dn-actions">
                <button type="button" className="btn btn-outline" disabled={!!status} onClick={() => { setStage(1); setErrors({}); }}>Back</button>
                <button type="submit" className="btn btn-coral" disabled={!!status}>
                  {status ? <LoaderCircle className="dn-spinner" size={18} aria-hidden="true" /> : <LockKeyhole size={16} aria-hidden="true" />}
                  {status || `Donate ${rupees(total)}`}
                </button>
              </div>
              <p className="dn-note">Secure checkout with Razorpay</p>
            </div>
          )}
        </form>
      </div>
      <span className="dn-live" role="status">{status}</span>
      {notice && <PaymentAlert notice={notice} onClose={() => setNotice(null)} />}
    </section>
  );
}
