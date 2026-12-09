import React from 'react';
import { Briefcase, ChevronRight, MapPin } from 'lucide-react';
import AnimatedCard from '../AnimatedCard';
import { CAREER_ENTRIES, SELECTED_PROJECTS } from '../../data/careerEntries';

const ENTRY_COLORS = { project: 'green', work: 'blue', education: 'yellow' };

const CareerCard = ({ period, title, role, location, highlights, technologies, color, onTimeline = false }) => {
  const colorStyles = {
    blue: { dot: 'bg-blue-500 ring-blue-500/20', border: 'hover:border-blue-500/50', label: 'text-blue-400' },
    green: { dot: 'bg-green-500 ring-green-500/20', border: 'hover:border-green-500/50', label: 'text-green-400' },
    yellow: { dot: 'bg-yellow-500 ring-yellow-500/20', border: 'hover:border-yellow-500/50', label: 'text-yellow-400' },
  };
  const s = colorStyles[color];

  return (
    <AnimatedCard className={onTimeline ? 'relative pl-4 md:pl-8 group' : ''}>
      {onTimeline && <div aria-hidden="true" className={`timeline-dot absolute -left-[9px] top-5 w-4 h-4 rounded-full ${s.dot} ring-4 group-hover:ring-8 transition-all`} />}
      <div className={`card-hover bg-[#1f2428] p-5 rounded-lg border border-gray-700/60 ${s.border} transition-all shadow-lg`}>
        {(period || location) && (
          <div className="flex flex-wrap items-center gap-2 mb-1">
            {period && <span className={`text-xs font-mono ${s.label} font-medium`}>{period}</span>}
            {location && (
              <span className="flex items-center text-[10px] text-gray-400">
                <MapPin size={10} aria-hidden="true" className="mr-0.5" /> {location}
              </span>
            )}
          </div>
        )}
        <h3 className="text-base md:text-lg font-bold text-white mt-1">{title}</h3>
        <p className="text-xs md:text-sm text-gray-400 mb-3">{role}</p>
        {highlights.length > 0 && (
          <ul className="text-xs md:text-sm space-y-1.5 text-gray-300 mb-3">
            {highlights.map((h, i) => (
              <li key={i} className="flex items-start">
                <ChevronRight size={14} className={`mt-0.5 mr-1.5 ${s.label} shrink-0`} />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        )}
        {technologies && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-700/40">
            {technologies.map((t, i) => (
              <span key={i} className="skill-tag px-2 py-0.5 bg-gray-700/40 text-gray-400 rounded text-[10px] font-medium">{t}</span>
            ))}
          </div>
        )}
      </div>
    </AnimatedCard>
  );
};

export default function TimelineView() {
  return (
    <div className="flex flex-col h-full font-sans text-gray-300">
      <div className="flex-none p-6 bg-[#1e1e1e] border-b border-[#2d2d2d] z-20">
        <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
          <Briefcase className="text-cyan-400" /> Career Timeline
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 p-4 pb-16 md:p-6 md:pb-16">
        <section aria-labelledby="selected-career-projects">
          <h2 id="selected-career-projects" className="mb-3 text-sm font-semibold text-white">Selected Projects</h2>
          <div className="grid gap-3 xl:grid-cols-2">
            {SELECTED_PROJECTS.map(entry => (
              <CareerCard key={entry.title} {...entry} color={ENTRY_COLORS[entry.type]} />
            ))}
          </div>
        </section>

        <section aria-labelledby="work-and-education">
          <h2 id="work-and-education" className="mb-3 text-sm font-semibold text-white">Work & Education</h2>
          <ol className="ml-2 space-y-4 border-l-2 border-blue-500/20">
            {CAREER_ENTRIES.map(entry => (
              <li key={entry.title}>
                <CareerCard {...entry} color={ENTRY_COLORS[entry.type]} onTimeline />
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
