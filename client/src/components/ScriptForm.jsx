import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import './ScriptForm.css';

async function submitToAppsScript(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    // Send JSON as plain text to avoid a cross-origin preflight on Apps Script.
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Submission failed');

  const text = (await response.text()).trim();
  if (/^(success|ok)$/i.test(text)) return;

  const result = JSON.parse(text);
  const status = result.success ?? result.ok ?? result.status ?? result.result;
  if (result.error || (status !== true && !/^(success|ok)$/i.test(status))) {
    throw new Error('Submission was not confirmed');
  }
}

export default function ScriptForm({ url, className, submitLabel, onSuccess, children }) {
  const [status, setStatus] = useState('idle');
  const isSubmitting = status === 'submitting';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus('submitting');
    try {
      await submitToAppsScript(url, data);
    } catch {
      setStatus('error');
      return;
    }

    form.reset();
    setStatus('idle');
    onSuccess();
  };

  return (
    <form className={className} onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <fieldset className="script-form-fields" disabled={isSubmitting}>
        {children}
      </fieldset>
      {status === 'error' && (
        <p className="script-form-error" role="alert">
          We couldn’t confirm your submission. Please try again.
        </p>
      )}
      <button type="submit" className="btn btn-emerald script-form-submit" disabled={isSubmitting}>
        {isSubmitting ? (
          <><Loader2 className="script-form-spinner" size={18} aria-hidden="true" /> Submitting…</>
        ) : submitLabel}
      </button>
    </form>
  );
}
