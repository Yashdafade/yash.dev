import { useEffect, useState } from 'react';
import { ArrowUpRight, Play, RotateCcw } from 'lucide-react';
import { GRID_SIGNAL } from '../data/featuredProjects';

const original = 18420;
const corrected = 19060;
const difference = corrected - original;
const formatMwh = new Intl.NumberFormat('en-US');
const phases = [
  { name: 'Ingest', stack: 'Airflow / Parquet', title: 'Preserve each source reading.', detail: 'The original and revised readings land in separate Parquet snapshots, so both can be inspected or replayed.' },
  { name: 'Validate', stack: 'dbt checks', title: 'Select the latest valid reading.', detail: 'Check the region, UTC hour and reported demand, then rank observations by when they arrived.' },
  { name: 'Model', stack: 'PostgreSQL', title: 'Update one warehouse row.', detail: 'Region and hour identify the same row across revisions. An upsert replaces the value without creating a duplicate.' },
  { name: 'Serve', stack: 'FastAPI', title: 'Return the corrected value.', detail: 'The API returns the new demand for the same region and hour. Consumers read one current value.' },
];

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
        <div>
          <p className="kicker">Architecture case study</p>
          <h2 id="correction-heading">GridSignal</h2>
          <p className="case-lede">A grid operator corrects yesterday’s electricity demand. How do you update the API and still explain what changed?</p>
          <p className="case-description">{GRID_SIGNAL.description}</p>
          <a className="text-link" href="https://www.eia.gov/electricity/gridmonitor/" target="_blank" rel="noreferrer">
            EIA-930 data source <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="replay-instrument">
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
              <strong>{formatMwh.format(hasCorrection ? corrected : original)}</strong> <span>MWh</span>
              {hasCorrection && <span className="reading-delta">+{formatMwh.format(difference)} MWh</span>}
            </div>
            <div className="meter-track" aria-hidden="true">
              <span style={{ '--reading-scale': (hasCorrection ? corrected : original) / 22000 }} />
            </div>
            <h4>{phase.title}</h4>
            <p>{phase.detail}</p>
          </div>
          <div className="instrument-footer">
            <button type="button" className="site-button primary-button" aria-disabled={running} onClick={startReplay}>
              <Play size={16} aria-hidden="true" /> {running ? 'Replaying…' : 'Replay correction'}
            </button>
            <p role="status">{finished ? 'Correction published. One warehouse row updated.' : running ? 'Replaying through the pipeline.' : ''}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
