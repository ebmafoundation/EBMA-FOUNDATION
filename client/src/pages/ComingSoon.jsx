import React from 'react';
import { Clock } from 'lucide-react';

export default function ComingSoon() {
  return (
    <section
      className="page-header"
      style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}
    >
      <div className="container">
        <span className="kicker">
          <Clock size={16} color="var(--coral)" aria-hidden="true" />
          EBMA Foundation
        </span>
        <h1>Coming <em style={{ color: 'var(--aqua-deep)' }}>Soon</em></h1>
        <p style={{ marginInline: 'auto' }}>
          We’re getting this page ready. Please check back soon.
        </p>
      </div>
    </section>
  );
}
