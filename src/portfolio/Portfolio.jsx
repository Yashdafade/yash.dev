import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { ChatLauncher, EmailLink } from './RecruiterTools';
import { CONTACT, CURRENT_ROLE, EDUCATION } from './recruiterData';
import CorrectionCase from './CorrectionCase';
import EngineeringChapters, { EngineeringCover } from './EngineeringChapters';
import ProjectIndex from './ProjectIndex';
import SignalPointer from './SignalPointer';
import './portfolio.css';
import './motion.css';
import './engineering.css';

function Header({ caseStudy }) {
  const home = caseStudy ? '/' : '';
  return (
    <header className="portfolio-header">
      <div className="site-shell header-inner">
        <a href={`${home}#top`} className="site-mark" aria-label="yash.dev home">yash<span>.dev</span></a>
        <nav aria-label="Main navigation">
          <a href={`${home}#work`}>Work</a><a href={`${home}#experience`}>Experience</a><a href={`${home}#contact`}>Contact</a>
        </nav>
        <a className="text-link header-resume" href="?view=resume">Résumé <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
    </header>
  );
}

function Experience() {
  return (
    <section className="site-shell experience-section" id="experience" aria-labelledby="experience-heading">
      <div className="section-heading"><h2 id="experience-heading">Experience</h2></div>
      <div className="experience-grid">
        <ol className="career-timeline">
          <li>
            <p className="career-period">{CURRENT_ROLE.period}</p>
            <h3>{CURRENT_ROLE.role}</h3>
            <p>{CURRENT_ROLE.title}</p>
            <ul>{CURRENT_ROLE.highlights.map(item => <li key={item}>{item}</li>)}</ul>
          </li>
          <li>
            <p className="career-period">{EDUCATION.period}</p>
            <h3>{EDUCATION.role}</h3>
            <p>{EDUCATION.title}</p>
          </li>
        </ol>
        <div className="experience-aside">
          <h3>Tools I work with</h3>
          <dl>
            <div><dt>Data & reporting</dt><dd>SQL, Python, Power BI, DAX</dd></div>
            <div><dt>Databases</dt><dd>Oracle, SQL Server, PostgreSQL, Supabase</dd></div>
            <div><dt>Backend</dt><dd>Node.js, TypeScript, Express, FastAPI</dd></div>
          </dl>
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

export default function Portfolio({ caseStudy = false }) {
  const siteRef = useRef(null);

  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div id="top" className={`recruiter-site ${caseStudy ? 'case-site' : 'engineering-site'}`} ref={siteRef}>
      <a className="skip-content" href="#portfolio-content">Skip to content</a>
      <Header caseStudy={caseStudy} />
      <main id="portfolio-content" tabIndex={-1}>
        {caseStudy ? (
          <>
            <div className="case-breadcrumb"><a className="text-link site-shell" href="/#project-gridsignal"><ArrowLeft size={16} aria-hidden="true" /> All projects</a></div>
            <CorrectionCase />
          </>
        ) : (
          <>
            <EngineeringCover />
            <EngineeringChapters />
            <ProjectIndex />
            <Experience />
            <Contact />
          </>
        )}
      </main>
      <footer className="site-shell portfolio-footer">
        <a href="#top" className="site-mark">yash<span>.dev</span></a>
        <div><a href="?view=resume">Résumé</a><a href="?view=editor">Editor view</a><a href="#top">Back to top</a></div>
      </footer>
      <SignalPointer siteRef={siteRef} />
    </div>
  );
}
