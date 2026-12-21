import React, { useEffect, useRef, useState } from 'react';

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Smooth GPU-only fade-in / fade-out transition wrapper for post-Hero sections.
 * Uses generous rootMargin hysteresis so sections softly glide into full clarity
 * before reaching center screen and fade subtly when leaving without flickering.
 */
export const SectionReveal: React.FC<SectionRevealProps> = ({ children, className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      {
        threshold: 0.02,
        rootMargin: '80px 0px -30px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`section-reveal ${inView ? 'section-reveal--visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
