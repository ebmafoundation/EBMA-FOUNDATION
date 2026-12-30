import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { BookOpen, Clock, ArrowRight, X } from 'lucide-react';
import ContentGrid from '../components/ContentGrid';
import useStore from '../store/useStore';
import { usePageAnimations, useStaggerOnChange } from '../utils/usePageAnimations';

function formatPost(blog) {
  const date = new Date(blog.createdAt);
  const hasDate = Number.isFinite(date.getTime());
  const text = blog.blogContent.trim();
  const summary = text.replace(/\s+/g, ' ');
  return {
    id: blog._id,
    title: blog.blogTitel,
    image: blog.blogImageLink,
    date: hasDate ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
    year: hasDate ? String(date.getFullYear()) : '',
    readTime: `${Math.max(1, Math.ceil(summary.split(' ').length / 200))} min read`,
    excerpt: summary.length > 160 ? `${summary.slice(0, 157).trimEnd()}…` : summary,
    body: text.split(/\r?\n+/).filter(Boolean),
  };
}

export default function Blog({ onOpenDonate }) {
  const { blogs, isLoadingBlogs, blogError, getAllBlog } = useStore();
  const [selectedYear, setSelectedYear] = useState('All');
  const [activePost, setActivePost] = useState(null);
  const blogRef = useRef(null);
  const modalBackdropRef = useRef(null);
  const modalPanelRef = useRef(null);

  useEffect(() => { getAllBlog(); }, [getAllBlog]);

  const posts = useMemo(() => [...(blogs ?? [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(formatPost), [blogs]);
  const years = [...new Set(posts.map((post) => post.year).filter(Boolean))];
  const visiblePosts = useMemo(() => selectedYear === 'All'
    ? posts
    : posts.filter((post) => post.year === selectedYear), [posts, selectedYear]);

  usePageAnimations(blogRef, {
    revealSelector: '.blog-reveal',
  });

  useStaggerOnChange(blogRef, '.blog-card', visiblePosts);

  useEffect(() => {
    if (!activePost || !modalBackdropRef.current || !modalPanelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalBackdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: 'power2.out' }
      );
      gsap.fromTo(
        modalPanelRef.current,
        { opacity: 0, y: 20, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.34,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    });
    return () => ctx.revert();
  }, [activePost]);

  const closePost = () => {
    if (!modalBackdropRef.current || !modalPanelRef.current) {
      setActivePost(null);
      return;
    }
    gsap.to(modalPanelRef.current, {
      opacity: 0,
      y: 14,
      scale: 0.97,
      duration: 0.2,
      ease: 'power2.in',
    });
    gsap.to(modalBackdropRef.current, {
      opacity: 0,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => setActivePost(null),
    });
  };

  return (
    <div ref={blogRef}>
      <section className="page-header">
        <div className="container">
          <span className="kicker">
            <span className="kicker-dot" /> Voices From the Field
          </span>
          <h1>Stories, Care Notes &amp; Reflections</h1>
          <p>
            Real moments from parents, speech educators, and outreach coordinators walking beside
            children with cleft lip and palate.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {years.length > 1 && <div className="soft-tabs">
            {['All', ...years].map((year) => (
              <button
                key={year}
                type="button"
                className={`soft-tab ${selectedYear === year ? 'active' : ''}`}
                aria-pressed={selectedYear === year}
                onClick={() => setSelectedYear(year)}
              >
                <BookOpen size={14} /> {year}
              </button>
            ))}
          </div>}

          <ContentGrid
            label="stories"
            withImage
            loading={isLoadingBlogs || (blogs === null && !blogError)}
            error={blogError}
            onRetry={getAllBlog}
          >
            {visiblePosts.map((post) => (
              <article key={post.id} className="photo-card blog-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <img src={post.image} alt={post.title} loading="lazy" />
                <div className="photo-card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--aqua-deep)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                    }}
                  >
                    {post.date}
                  </span>
                  <h2 style={{ fontSize: '1.35rem', margin: '8px 0 10px' }}>{post.title}</h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: 16, flex: 1 }}>
                    {post.excerpt}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.8rem',
                      color: 'var(--ink-muted)',
                      paddingTop: 12,
                      borderTop: '1px solid var(--line)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={13} /> {post.readTime}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '7px 13px', fontSize: '0.82rem' }}
                      onClick={() => setActivePost(post)}
                    >
                      Read Story <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </ContentGrid>

          <div
            className="surface-card blog-reveal"
            style={{
              marginTop: 48,
              background: 'linear-gradient(135deg, var(--aqua-wash) 0%, var(--white) 100%)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 18,
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.45rem', marginBottom: 6 }}>
                Want to support a family’s next follow-up visit?
              </h3>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                Direct contributions fund nutrition kits, travel support, and speech sessions.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-coral" onClick={() => onOpenDonate(1500)}>
                Donate Now
              </button>
              <Link to="/resources" className="btn btn-outline">
                View Annual Reports
              </Link>
            </div>
          </div>
        </div>
      </section>

      {activePost && createPortal(
        <div ref={modalBackdropRef} className="modal-backdrop" onClick={closePost}>
          <div ref={modalPanelRef} className="modal-panel" role="dialog" aria-modal="true" aria-label={activePost.title} style={{ maxWidth: 660, overflowWrap: 'anywhere' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
              <div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--aqua-deep)' }}>
                  {activePost.date}
                </span>
                <h2 style={{ fontSize: '1.75rem', marginTop: 4 }}>{activePost.title}</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} /> {activePost.readTime}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close article"
                onClick={closePost}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink)' }}
              >
                <X size={22} />
              </button>
            </div>
            <img
              src={activePost.image}
              alt={activePost.title}
              className="blog-modal-img"
            />
            <div style={{ display: 'grid', gap: 14, color: 'var(--ink)', fontSize: '0.96rem' }}>
              {activePost.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
