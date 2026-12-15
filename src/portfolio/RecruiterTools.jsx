import { lazy, Suspense, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Mail, MessageSquare, Printer, X } from 'lucide-react';
import { SELECTED_PROJECTS } from '../data/careerEntries';
import { SUPABASE_BACKUP } from '../data/featuredProjects';

import { CONTACT, CURRENT_ROLE, EDUCATION } from './recruiterData';

const AIChatPanel = lazy(() => import('../components/AIChatPanel'));

export function ChatLauncher() {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  function openChat() {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    setHasOpened(true);
    setOpen(true);
  }

  function closeChat() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button ref={triggerRef} className="text-link chat-launch" type="button" onClick={openChat} aria-haspopup="dialog">
        <MessageSquare size={16} aria-hidden="true" /> Ask about my work
      </button>
      <dialog ref={dialogRef} className="chat-dialog" aria-labelledby="portfolio-chat-title" onClose={closeChat}>
        <div className="chat-dialog-head">
          <div>
            <h2 id="portfolio-chat-title">Portfolio chat</h2>
            <p>Ask about my projects, experience, or technical skills.</p>
          </div>
          <button className="icon-button" type="button" onClick={() => dialogRef.current.close()} aria-label="Close portfolio chat" autoFocus>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="chat-dialog-body">
          {hasOpened && (
            <Suspense fallback={<p className="chat-dialog-fallback" role="status">Loading chat…</p>}>
              <AIChatPanel active={isOpen} compact showVisitorPrompt={false} />
            </Suspense>
          )}
        </div>
      </dialog>
    </>
  );
}

export function ResumeView() {
  return (
    <main className="resume-page">
      <div className="resume-controls">
        <a href="/"><ArrowLeft size={16} aria-hidden="true" /> Portfolio</a>
        <button type="button" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print / save PDF</button>
      </div>
      <article className="resume-sheet" aria-labelledby="resume-name">
        <header>
          <h1 id="resume-name">Yash Dafade</h1>
          <p className="resume-role">Data engineering &amp; backend development · Production DBA</p>
          <p>Pune, India · <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          <div className="resume-links">
            <a href={CONTACT.linkedin}>LinkedIn <ArrowUpRight size={12} aria-hidden="true" /></a>
            <a href={CONTACT.github}>GitHub <ArrowUpRight size={12} aria-hidden="true" /></a>
          </div>
        </header>

        <section aria-labelledby="resume-experience">
          <h2 id="resume-experience">Professional experience</h2>
          <div className="resume-entry-heading">
            <h3>{CURRENT_ROLE.role} · {CURRENT_ROLE.title}</h3>
            <p>{CURRENT_ROLE.period}</p>
          </div>
          <ul>{CURRENT_ROLE.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
        </section>

        <section aria-labelledby="resume-projects">
          <h2 id="resume-projects">Selected projects</h2>
          <dl>
            {SELECTED_PROJECTS.map(project => (
              <div key={project.title}><dt>{project.title}</dt><dd>{project.highlights[0]}</dd></div>
            ))}
            <div><dt><a href={SUPABASE_BACKUP.repo}>{SUPABASE_BACKUP.name}</a></dt><dd>{SUPABASE_BACKUP.description}</dd></div>
            <div><dt>GridSignal</dt><dd>Architecture case study for replaying corrections to U.S. electricity demand data with Airflow, dbt, PostgreSQL, and FastAPI.</dd></div>
          </dl>
        </section>

        <section aria-labelledby="resume-skills">
          <h2 id="resume-skills">Technical skills</h2>
          <p>SQL, Python, PostgreSQL, Oracle, SQL Server, Power BI / DAX, Node.js, TypeScript, FastAPI, Linux, and Docker.</p>
        </section>

        <section aria-labelledby="resume-education">
          <h2 id="resume-education">Education</h2>
          <div className="resume-entry-heading">
            <h3>{EDUCATION.role}</h3>
            <p>{EDUCATION.period}</p>
          </div>
          <p>{EDUCATION.title} · {EDUCATION.highlights[0]}</p>
        </section>
      </article>
    </main>
  );
}

export function EmailLink({ className }) {
  return <a className={className} href={`mailto:${CONTACT.email}`}><Mail size={16} aria-hidden="true" /> Email me</a>;
}
