import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { SELECTED_PROJECTS } from '../data/careerEntries';
import { SUPABASE_BACKUP } from '../data/featuredProjects';
import { formatDemand, illustrativeCurve, originalReading, revisedReading } from './signalData';

const projects = [
  {
    id: 'schoolix',
    name: 'Schoolix',
    context: 'Team project · 2024',
    summary: SELECTED_PROJECTS[0].highlights[0],
    problem: 'School staff needed to manage billing, library, and inventory through one platform.',
    decision: 'For a separate natural-language query tool, I built role-aware SQL so requests could use the caller’s permissions. I also built a face-embedding attendance prototype.',
    stack: ['Node.js', 'Express', 'PostgreSQL'],
  },
  {
    id: 'medibill',
    name: 'MediBill',
    context: 'Personal project · Clinic billing',
    summary: 'Designed the PostgreSQL schema and built the billing API as TypeScript Supabase Edge Functions.',
    problem: 'Handle sensitive clinic billing records while limiting access at the database layer.',
    decision: 'I used row-level security to enforce access to records and field-level encryption for sensitive values. The diagram uses fictional clinic identifiers.',
    stack: ['PostgreSQL', 'Supabase', 'TypeScript'],
  },
  {
    id: 'supabase-backup',
    name: SUPABASE_BACKUP.name,
    context: 'Open-source learning project',
    summary: 'Built a Node.js toolkit to package Supabase tables, Auth users, and Storage files into an encrypted archive and restore them.',
    problem: 'A database export alone leaves out Auth and Storage data needed in a restored Supabase project.',
    decision: 'A restore can assign new Auth IDs. The toolkit remaps supported references so imported rows point to the corresponding restored users.',
    stack: SUPABASE_BACKUP.stack,
    href: SUPABASE_BACKUP.repo,
  },
  {
    id: 'gridsignal',
    name: 'GridSignal',
    context: 'Architecture case study · Simulated data',
    summary: 'Designed a pipeline for tracing electricity demand corrections from a raw EIA-930 snapshot through a warehouse row to an API.',
    href: '?view=gridsignal',
  },
  {
    id: 'telcobot',
    name: 'TelcoBot-QLoRA',
    context: 'TCS × AMD AI Hackathon',
    summary: 'Fine-tuned Qwen2.5 on telecom support conversations with QLoRA on an AMD MI300X using ROCm.',
    problem: 'Adapt a base model to telecom support language and compare it with the base model on the same benchmark.',
    decision: 'I used QLoRA for parameter-efficient fine-tuning. The project reports ROUGE-1 +41% and ROUGE-2 +146% against the base model.',
    stack: ['Python', 'PyTorch', 'QLoRA', 'ROCm'],
    href: 'https://github.com/Yashdafade/TelcoBot-QLoRA',
  },
];

function ProjectArt({ id }) {
  if (id === 'schoolix') {
    return (
      <div className="project-art school-art" aria-hidden="true">
        <div className="school-records"><span>Invoice</span><span>Library</span><span>Inventory</span></div>
        <div className="art-connector" /><span className="school-api">Schoolix API</span>
      </div>
    );
  }

  if (id === 'medibill') {
    return (
      <div className="project-art clinic-art" aria-hidden="true">
        <div><span>Clinic A</span><strong>INV-014</strong><span>▰▰▰▰</span></div>
        <div><span>Clinic B</span><strong>INV-037</strong><span>▰▰▰▰</span></div>
      </div>
    );
  }

  if (id === 'supabase-backup') {
    return (
      <div className="project-art backup-art" aria-hidden="true">
        <div><span>Tables</span><span>Auth</span><span>Storage</span></div>
        <div className="art-connector" /><strong>Encrypted archive</strong>
        <span className="restore-label">Restore · remap IDs</span>
      </div>
    );
  }

  if (id === 'gridsignal') {
    return (
      <div className="project-art demand-art" aria-hidden="true">
        <div className="demand-bars">
          {illustrativeCurve.map((reading, index) => <span key={index} style={{ '--sample': `${reading}%` }} />)}
        </div>
        <div className="demand-caption">
          <time dateTime="18:00">PJM · 18:00 UTC</time>
          <strong>{formatDemand.format(originalReading)} <ArrowRight size={12} /> {formatDemand.format(revisedReading)} MWh</strong>
        </div>
      </div>
    );
  }

  return null;
}

function ProjectDetail({ project }) {
  const disclosure = useRef(null);

  useEffect(() => {
    function openFromLink() {
      if (window.location.hash === `#project-${project.id}-details`) disclosure.current.open = true;
    }
    openFromLink();
    window.addEventListener('hashchange', openFromLink);
    return () => window.removeEventListener('hashchange', openFromLink);
  }, [project.id]);

  return (
    <details className="project-details" id={`project-${project.id}-details`} ref={disclosure}>
      <summary><Plus size={16} aria-hidden="true" /> Engineering details</summary>
      <dl>
        <div><dt>Problem</dt><dd>{project.problem}</dd></div>
        <div><dt>Approach</dt><dd>{project.decision}</dd></div>
      </dl>
      <p className="project-stack">{project.stack.join(' · ')}</p>
    </details>
  );
}

export default function ProjectIndex() {
  return (
    <section className="project-index site-shell" id="work" aria-labelledby="work-heading">
      <div className="section-heading"><h2 id="work-heading">Selected work</h2></div>
      <div className="project-list">
        {projects.map(project => {
          const isGridSignal = project.id === 'gridsignal';
          return (
            <article className="project-entry" id={`project-${project.id}`} key={project.id} aria-labelledby={`title-${project.id}`}>
              {isGridSignal ? (
                <a href={project.href} className="project-image-link" data-signal-cursor="Open GridSignal" data-cursor-mode="open" aria-label="Open the GridSignal case study">
                  <ProjectArt id={project.id} />
                </a>
              ) : <ProjectArt id={project.id} />}
              <div className="project-entry-copy">
                <p className="project-context">{project.context}</p>
                <h3 id={`title-${project.id}`}>{project.name}</h3>
                <p className="project-summary">{project.summary}</p>
                {project.problem && <ProjectDetail project={project} />}
                {project.href && (
                  <a className="text-link project-link" href={project.href}>
                    {isGridSignal ? 'Open the case study' : 'View repository'} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
