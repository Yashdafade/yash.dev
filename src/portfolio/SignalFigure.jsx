import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { illustrativeCurve, phases } from './signalData';

const SignalCanvas = lazy(() => import('./SignalCanvas'));

function StaticSignal() {
  return (
    <div className="static-signal">
      {phases.map(({ name }, index) => (
        <div className="static-signal-plane" key={name} style={{ '--plane': index }}>
          {illustrativeCurve.filter((_, hour) => hour % 2 === 0).map((height, hour) => (
            <span key={hour} style={{ '--sample': height + '%' }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function SignalFigure({ stage = 0, mode = 'hero' }) {
  const host = useRef(null);
  const [loadScene, setLoadScene] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadScene(true);
      observer.disconnect();
    }, { rootMargin: '100px' });

    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="signal-figure" data-signal-mode={mode} data-signal-stage={stage} ref={host} aria-hidden="true">
      <StaticSignal />
      {loadScene && <Suspense fallback={null}><SignalCanvas /></Suspense>}
    </div>
  );
}
