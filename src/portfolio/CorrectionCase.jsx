import { useEffect, useState } from 'react';
import { ArrowUpRight, Play, RotateCcw } from 'lucide-react';
import { GRID_SIGNAL } from '../data/featuredProjects';

import ScrollStations from './ScrollStations';
import { demandCorrection, formatDemand, originalReading, phases, revisedReading } from './signalData';

export default function CorrectionCase() {
  const [reviewing, setReviewing] = useState(0);
  const [processed, setProcessed] = useState(-1);
  const [running, setRunning] = useState(false);
  const phase = phases[reviewing];
  const hasCorrection = processed >= reviewing;
  const finished = processed === phases.length - 1;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      const next = processed + 1;
      setProcessed(next);
      setReviewing(next);
      if (next === phases.length - 1) setRunning(false);
    }, 560);
    return () => window.clearTimeout(timer);
  }, [processed, running]);

  function startReplay() {
    if (running) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProcessed(phases.length - 1);
      setReviewing(phases.length - 1);
      return;
    }
    setProcessed(-1);
    setReviewing(0);
    setRunning(true);
  }

  function reset() {
    setProcessed(-1);
    setReviewing(0);
    setRunning(false);
  }

  return (
    <section className="correction-section" id="gridsignal" aria-labelledby="correction-heading">
      <div className="site-shell correction-layout">
        <header className="case-heading">
          <div>
            <p className="kicker">Architecture case study · Electricity demand</p>
            <h1 id="correction-heading">GridSignal</h1>
            <p className="case-title">One hour. Two readings.</p>
          </div>
          <div className="case-context">
            <p className="case-lede">A grid operator corrects yesterday’s electricity demand. Follow the revision from the source to the API.</p>
            <p className="case-description">{GRID_SIGNAL.description}</p>
            <div className="case-links">
              <a className="text-link" href="#grid-replay">Jump to replay</a>
              <a className="text-link" href="https://www.eia.gov/electricity/gridmonitor/" target="_blank" rel="noreferrer">
                EIA-930 data source <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>
        <ScrollStations />
        <div className="replay-instrument" id="grid-replay">
          <div className="instrument-head">
            <div>
              <h3>Replay a demand correction</h3>
              <p>PJM · 18:00 UTC · Simulated data</p>
            </div>
            <button type="button" className="icon-button" aria-label="Reset replay" onClick={reset}><RotateCcw size={16} aria-hidden="true" /></button>
          </div>
          <ol className="replay-steps" aria-label="Pipeline stages">
            {phases.map((step, index) => (
              <li key={step.name}>
                <button type="button" aria-pressed={index === reviewing} aria-controls="replay-reading" onClick={() => {
                  setRunning(false);
                  setReviewing(index);
                }}>
                  <span aria-hidden="true">{index + 1}</span>{step.name}
                </button>
              </li>
            ))}
          </ol>
          <div className="replay-reading" id="replay-reading">
            <div className="meter-heading">
              <span>{hasCorrection ? 'Corrected demand' : 'Original demand'}</span>
              <span>{phase.stack}</span>
            </div>
            <div className="reading-line">
              <strong>{formatDemand.format(hasCorrection ? revisedReading : originalReading)}</strong> <span>MWh</span>
              {hasCorrection && <span className="reading-delta">+{formatDemand.format(demandCorrection)} MWh</span>}
            </div>
            <div className="meter-track" aria-hidden="true">
              <span style={{ '--reading-scale': (hasCorrection ? revisedReading : originalReading) / 22000 }} />
            </div>
            <h4>{phase.title}</h4>
            <p>{phase.detail}</p>
          </div>
          <div className="instrument-footer">
            <button type="button" className="site-button primary-button" aria-disabled={running} onClick={startReplay} data-signal-cursor="Run replay" data-cursor-mode="play">
              <Play size={16} aria-hidden="true" /> {running ? 'Replaying…' : 'Replay correction'}
            </button>
            <p role="status">{finished ? 'Correction published. One warehouse row updated.' : running ? 'Replaying through the pipeline.' : ''}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
