import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Plus } from 'lucide-react';
import { SELECTED_PROJECTS } from '../data/careerEntries';
import { SUPABASE_BACKUP } from '../data/featuredProjects';
import { ChatLauncher, EmailLink } from './RecruiterTools';
import { CONTACT, CURRENT_ROLE, EDUCATION } from './recruiterData';
import CorrectionCase from './CorrectionCase';
import SignalPointer from './SignalPointer';
import { demandCorrection, formatDemand, originalReading, revisedReading } from './signalData';
import './portfolio.css';
import './motion.css';

const work = [
  {
    title: 'Schoolix',
    context: 'Team project · School operations',
    summary: 'I built APIs and database workflows for billing, invoicing, library, and inventory in a school management platform.',
    tools: ['Node.js', 'Express', 'PostgreSQL'],
    detail: SELECTED_PROJECTS[0].highlights[1],
    flow: ['School records', 'Role-aware query', 'Permitted rows'],
  },
  {
    title: 'MediBill',
    context: 'Personal project · Clinic billing',
    summary: 'I designed a PostgreSQL schema with row-level security and field-level encryption for sensitive billing data.',
    tools: ['PostgreSQL', 'Supabase', 'TypeScript'],
    detail: SELECTED_PROJECTS[1].highlights[1],
    flow: ['Clinic request', 'Row-level policy', 'Billing records'],
  },
  {
    title: SUPABASE_BACKUP.name,
    context: 'Open-source learning project · Backup and restore',
    summary: SUPABASE_BACKUP.description,
    tools: SUPABASE_BACKUP.stack,
    detail: 'When a restore creates new Auth users, their IDs can change. Its remapping step updates supported references so imported rows point to the right users.',
    flow: ['Tables, Auth, files', 'Encrypted archive', 'Restore & remap'],
    href: SUPABASE_BACKUP.repo,
  },
  {
    title: 'TelcoBot-QLoRA',
    context: 'TCS × AMD AI Hackathon',
    summary: 'Fine-tuned Qwen2.5 on telecom support conversations with QLoRA, using an AMD MI300X on ROCm.',
    tools: ['Python', 'PyTorch', 'QLoRA'],
    detail: 'Reported benchmark changes versus the base model: ROUGE-1 +41% and ROUGE-2 +146%.',
    flow: ['Support conversations', 'QLoRA training', 'Model evaluation'],
    href: 'https://github.com/Yashdafade/TelcoBot-QLoRA',
  },
];

function Header() {
  return (
    <header className="portfolio-header">
      <div className="site-shell header-inner">
        <a href="#top" className="site-mark" aria-label="yash.dev home">yash<span>.dev</span></a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
        </nav>
        <a className="text-link header-resume" href="?view=resume">Résumé <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero-zone" aria-labelledby="portfolio-name">
      <div className="hero-window" aria-hidden="true">
        <img src="/gridsignal-instrument.webp" className="hero-art" alt="" fetchPriority="high" />
      </div>
      <div className="site-shell portfolio-hero">
        <div className="hero-copy">
          <p className="kicker">{CURRENT_ROLE.role} at TCS · Pune, India</p>
          <h1 id="portfolio-name">Yash <span>Dafade</span></h1>
          <p className="hero-focus">Data engineering &amp; backend development</p>
          <p className="hero-intro">I run production databases at TCS and build data pipelines and PostgreSQL-backed APIs in my own projects.</p>
          <div className="hero-actions">
            <a className="site-button primary-button" href="#work">See my work <ArrowDown size={16} aria-hidden="true" /></a>
            <a className="site-button secondary-button" href="?view=resume">View résumé <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>

        <a className="hero-graphic" href="#gridsignal" data-signal-cursor="Follow the revision" data-cursor-mode="open">
          <span className="hero-case-name">GridSignal<small>Interactive case study</small></span>
          <span className="hero-case-reading">
            <span>{formatDemand.format(originalReading)} <ArrowRight size={14} aria-hidden="true" /> {formatDemand.format(revisedReading)} MWh</span>
            <small>Simulated revision · +{formatDemand.format(demandCorrection)} MWh</small>
          </span>
          <span className="case-arrow"><ArrowDown size={24} aria-hidden="true" /></span>
        </a>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="site-shell work-section" id="work" aria-labelledby="work-heading">
      <div className="section-heading">
        <h2 id="work-heading">Selected work</h2>
        <a className="text-link" href="#gridsignal">Data pipeline walkthrough <ArrowDown size={16} aria-hidden="true" /></a>
      </div>
      <div className="work-grid">
        {work.map((project, index) => (
          <details key={project.title} name="selected-work" className="work-entry" open={index === 0}>
            <summary data-signal-cursor="Project details" data-cursor-mode="open">
              <h3>{project.title}</h3>
              <span className="project-context">{project.context}</span>
              <Plus className="project-toggle" size={23} aria-hidden="true" />
            </summary>
            <div className="project-body">
              <div className="project-copy">
                <p>{project.summary}</p>
                <p>{project.detail}</p>
                <p className="project-tools">{project.tools.join(' · ')}</p>
                {project.href && (
                  <a className="text-link" href={project.href} target="_blank" rel="noreferrer" aria-label={`View ${project.title} repository`}>
                    View repository <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
              <ol className="project-flow" aria-label={`${project.title} workflow`}>
                {project.flow.map(step => <li key={step}>{step}</li>)}
              </ol>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section className="site-shell experience-section" id="experience" aria-labelledby="experience-heading">
      <div className="section-heading"><h2 id="experience-heading">Experience</h2></div>
      <div className="experience-grid">
        <article>
          <p className="kicker">{CURRENT_ROLE.period}</p>
          <h3>{CURRENT_ROLE.role}</h3>
          <p>{CURRENT_ROLE.title}</p>
          <ul>{CURRENT_ROLE.highlights.map(item => <li key={item}>{item}</li>)}</ul>
        </article>
        <div className="experience-aside">
          <h3>Tools I work with</h3>
          <dl>
            <div><dt>Data & reporting</dt><dd>SQL, Python, Power BI, DAX</dd></div>
            <div><dt>Databases</dt><dd>Oracle, SQL Server, PostgreSQL, Supabase</dd></div>
            <div><dt>Backend</dt><dd>Node.js, TypeScript, Express, FastAPI</dd></div>
          </dl>
          <div className="education-info">
            <h3>Education</h3>
            <p>{EDUCATION.role}</p>
            <p>{EDUCATION.title} · {EDUCATION.period}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="site-shell contact-section" id="contact" aria-labelledby="contact-heading">
      <div>
        <h2 id="contact-heading">Let’s talk</h2>
        <p>I’m open to data engineering and backend roles in Pune, remote or hybrid roles, and relocation.</p>
      </div>
      <div className="contact-actions">
        <EmailLink className="site-button primary-button" />
        <ChatLauncher />
        <div className="contact-social">
          <a className="text-link" href={CONTACT.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden="true" /> LinkedIn</a>
          <a className="text-link" href={CONTACT.github} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> GitHub</a>
        </div>
      </div>
    </section>
  );
}

export default function Portfolio() {
  const siteRef = useRef(null);

  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div id="top" className="recruiter-site" ref={siteRef}>
      <a className="skip-content" href="#portfolio-content">Skip to content</a>
      <Header />
      <main id="portfolio-content" tabIndex={-1}>
        <Hero />
        <CorrectionCase />
        <Work />
        <Experience />
        <Contact />
      </main>
      <footer className="site-shell portfolio-footer">
        <a href="#top" className="site-mark">yash<span>.dev</span></a>
        <div><a href="?view=resume">Résumé</a><a href="?view=editor">Editor view</a><a href="#top">Back to top</a></div>
      </footer>
      <SignalPointer siteRef={siteRef} />
    </div>
  );
}
