import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';

const DATA = {
  id: 'data-engineering',
  name: 'Data Engineering',
  title: 'What happened to this record?',
  intro: 'I’m interested in pipelines that can explain where a value came from and replay a correction safely.',
  steps: [
    { label: 'Ingest', title: 'Keep both observations', description: 'Two observations arrive for the same record. Keep the original values and their arrival times so you can retrace the change.' },
    { label: 'Reconcile', title: 'Resolve the revision', description: 'Validate the keys and values, then select the latest valid observation for that record.' },
    { label: 'Publish', title: 'Update one row', description: 'Write the corrected value under the same key. Running the pipeline again should leave one row for that record.' },
  ],
  cta: 'Explore the GridSignal case study',
  href: '?view=gridsignal',
};

const BACKEND = {
  id: 'backend-development',
  name: 'Backend Development',
  title: 'What happens after a request arrives?',
  intro: 'I build database-backed APIs around clear input rules, access checks, and predictable writes.',
  steps: [
    { label: 'Validate', title: 'Check the request', description: 'The API checks the payload and rejects missing or invalid fields before attempting a write.' },
    { label: 'Authorize', title: 'Check who can write', description: 'Resolve the caller’s role and check whether they can change this record.' },
    { label: 'Persist', title: 'Commit and respond', description: 'Save the record and return its ID once the database confirms the write.' },
  ],
  cta: 'See the APIs I built',
  href: '#project-schoolix',
};

function ArtPanel({ angle, onMove, onLeave }) {
  return (
    <div className="cover-art" ref={angle} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="cover-object" aria-hidden="true">
        <div className="cover-half cover-half-data">
          <img src="/engineering-workbench.webp" alt="" fetchPriority="high" width="1536" height="1024" />
        </div>
        <div className="cover-half cover-half-backend">
          <img src="/engineering-workbench.webp" alt="" width="1536" height="1024" />
        </div>
      </div>
      <div className="cover-zones">
        <a href="#data-engineering" className="cover-zone cover-zone-data" data-signal-cursor="Follow a record">
          <span>Data Engineering <ArrowDown size={16} aria-hidden="true" /></span>
        </a>
        <a href="#backend-development" className="cover-zone cover-zone-backend" data-signal-cursor="Follow a request">
          <span>Backend Development <ArrowDown size={16} aria-hidden="true" /></span>
        </a>
      </div>
    </div>
  );
}

export function EngineeringCover() {
  const angle = useRef(null);
  const frame = useRef(0);

  useEffect(() => () => window.cancelAnimationFrame(frame.current), []);

  function tilt(event) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

    const art = angle.current;
    const { clientX, clientY } = event;
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(() => {
      const rect = art.getBoundingClientRect();
      art.style.setProperty('--tilt-x', `${(0.5 - (clientY - rect.top) / rect.height) * 8}deg`);
      art.style.setProperty('--tilt-y', `${((clientX - rect.left) / rect.width - 0.5) * 10}deg`);
    });
  }

  function settle() {
    window.cancelAnimationFrame(frame.current);
    angle.current.style.removeProperty('--tilt-x');
    angle.current.style.removeProperty('--tilt-y');
  }

  return (
    <section className="engineering-cover" aria-labelledby="portfolio-name">
      <div className="site-shell cover-layout">
        <div className="cover-copy">
          <p className="cover-location">Production DBA at TCS · Pune, India</p>
          <h1 id="portfolio-name">Yash <span>Dafade</span></h1>
          <p className="cover-role">Data Engineering &amp;<br className="cover-role-break" /> Backend Development</p>
          <p className="cover-intro">I work on production Oracle and SQL Server databases at TCS. I build data pipelines, PostgreSQL-backed APIs, and tools for backup and recovery.</p>
          <div className="cover-actions">
            <a className="site-button primary-button" href="#work">Explore work <ArrowDown size={16} aria-hidden="true" /></a>
            <a className="site-button secondary-button" href="?view=resume">Résumé <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <ArtPanel angle={angle} onMove={tilt} onLeave={settle} />
      </div>
    </section>
  );
}

function RecordDiagram({ stage }) {
  return (
    <div className="record-diagram diagram-field" aria-hidden="true">
      <div className="record-assembly">
        <div className="record-table">
          <div><span>record</span><span>quantity</span><span>revision</span></div>
          <div><span>103</span><span>06</span><span>01</span></div>
          <div className="record-target"><span>104</span><strong>{stage === 2 ? '24' : '18'}</strong><span>0{stage === 2 ? '2' : '1'}</span></div>
          <div><span>105</span><span>12</span><span>01</span></div>
        </div>
        <div className="record-slip record-original"><span>104 / rev 01</span><strong>18</strong></div>
        <div className="record-slip record-revision"><span>104 / rev 02</span><strong>24</strong></div>
      </div>
    </div>
  );
}

function RequestDiagram() {
  return (
    <div className="request-diagram diagram-field" aria-hidden="true">
      <div className="request-assembly">
        <div className="service-floor" />
        <div className="service-gate service-validation"><span>Schema</span></div>
        <div className="service-gate service-access"><span>Access</span></div>
        <div className="service-gate service-storage"><span>Database</span></div>
        <div className="service-line" />
        <div className="service-packet" />
      </div>
    </div>
  );
}

function ChapterFigure({ isData, stage, step, staticFrame = false }) {
  const outcomes = isData ? ['2 observations', 'Revision 02 selected', '1 row · quantity 24'] : ['Payload valid', 'Write allowed', '201 Created'];
  return (
    <figure className={`chapter-figure ${staticFrame ? 'chapter-frame' : 'chapter-pin'}`} data-chapter-stage={stage}>
      {isData ? <RecordDiagram stage={stage} /> : <RequestDiagram />}
      <figcaption>
        <span>{step.label}</span>
        <strong>{outcomes[stage]}</strong>
      </figcaption>
    </figure>
  );
}

function Chapter({ chapter }) {
  const section = useRef(null);
  const [stage, setStage] = useState(0);
  const isData = chapter === DATA;

  useEffect(() => {
    const element = section.current;
    const steps = Array.from(element.querySelectorAll('.chapter-step'));
    const layout = window.matchMedia('(min-width: 761px) and (min-height: 580px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let visible = false;

    function update() {
      frame = 0;
      const readingLine = window.innerHeight * 0.58;
      const active = steps.findLastIndex(step => step.getBoundingClientRect().top <= readingLine);
      setStage(Math.max(0, active));
    }

    function schedule() {
      if (visible && layout.matches && !frame) frame = window.requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(element);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    layout.addEventListener('change', schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      layout.removeEventListener('change', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={section} className={`engineering-chapter ${isData ? 'data-chapter' : 'backend-chapter'}`} id={chapter.id} aria-labelledby={`${chapter.id}-heading`} tabIndex={-1}>
      <div className="site-shell">
        <header className="chapter-heading">
          <p className="chapter-discipline">{chapter.name}</p>
          <h2 id={`${chapter.id}-heading`}>{chapter.title}</h2>
          <p>{chapter.intro}</p>
        </header>
        <div className="chapter-tour">
          <ChapterFigure isData={isData} stage={stage} step={chapter.steps[stage]} />
          <ol className="chapter-steps">
            {chapter.steps.map((step, index) => (
              <li className="chapter-step" key={step.label} data-active={index === stage || undefined}>
                <span className="step-label">{step.label}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <ChapterFigure isData={isData} stage={index} step={step} staticFrame />
                {index === chapter.steps.length - 1 && (
                  <a className="text-link chapter-action" href={chapter.href}>
                    {chapter.cta} {isData ? <ArrowUpRight size={17} aria-hidden="true" /> : <ArrowDown size={17} aria-hidden="true" />}
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function EngineeringChapters() {
  return (
    <>
      <Chapter chapter={DATA} />
      <Chapter chapter={BACKEND} />
    </>
  );
}
