import React, { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CircleAlert, RefreshCw } from 'lucide-react';

function CardSkeleton({ withImage }) {
  return (
    <div className={withImage ? 'photo-card' : 'surface-card'} aria-hidden="true">
      {withImage && <div className="content-placeholder content-cover" />}
      <div className={withImage ? 'photo-card-body' : undefined}>
        <div className="content-placeholder content-meta" />
        <div className="content-placeholder content-title" />
        <div className="content-placeholder" />
        <div className="content-placeholder" />
        <div className="content-placeholder content-short" />
        <div className="content-placeholder content-action" />
      </div>
    </div>
  );
}

export default function ContentGrid({ label, loading, error, onRetry, withImage, children }) {
  useEffect(() => {
    // Reposition reveals below the grid when the loaded list replaces the skeletons.
    if (!loading) ScrollTrigger.refresh();
  }, [loading, children?.length]);

  if (loading) {
    return (
      <div className="grid-3 content-skeleton" role="status" aria-label={`Loading ${label}`}>
        {[0, 1, 2].map((i) => <CardSkeleton key={i} withImage={withImage} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="surface-card content-error" role="alert">
        <CircleAlert size={28} aria-hidden="true" />
        <div>
          <h3>We couldn’t load the {label}</h3>
          <p>{error}</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> Try again
        </button>
      </div>
    );
  }

  if (!React.Children.count(children)) {
    return <p className="surface-card content-empty" role="status">No {label} have been published yet.</p>;
  }

  return <div className="grid-3 content-grid">{children}</div>;
}
