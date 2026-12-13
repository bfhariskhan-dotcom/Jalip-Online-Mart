import {useEffect, useRef} from 'react';

/**
 * Modern desktop cursor lightning-glow and soft ambient blur aura.
 * Uses GPU-only translate3d transforms and hides automatically on touch devices.
 */
export function CursorEffects() {
  const glowRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !isFinePointer) return;

    let targetX = -400;
    let targetY = -400;
    let currentX = -400;
    let currentY = -400;
    let rafId = 0;

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (sparkRef.current) {
        sparkRef.current.style.opacity = '1';
        sparkRef.current.style.transform = `translate3d(${targetX - 10}px, ${targetY - 10}px, 0)`;
      }
      if (glowRef.current) {
        glowRef.current.style.opacity = '1';
      }
    };

    const handleLeave = () => {
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (sparkRef.current) sparkRef.current.style.opacity = '0';
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 160}px, ${currentY - 160}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, {passive: true});
    document.addEventListener('mouseleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 h-80 w-80 rounded-full opacity-0 transition-opacity duration-300 hidden md:block"
        style={{
          background:
            'radial-gradient(circle, rgba(212,168,75,0.16) 0%, rgba(11,59,46,0.09) 42%, transparent 72%)',
          filter: 'blur(26px)',
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={sparkRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 h-5 w-5 rounded-full opacity-0 transition-opacity duration-200 hidden md:block"
        style={{
          background: 'radial-gradient(circle, rgba(212,168,75,0.55) 0%, rgba(11,59,46,0) 75%)',
          boxShadow: '0 0 18px 2px rgba(212,168,75,0.35)',
          willChange: 'transform, opacity',
        }}
      />
    </>
  );
}
