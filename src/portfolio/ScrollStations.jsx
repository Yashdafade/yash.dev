import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import SignalFigure from './SignalFigure';
import { formatDemand, originalReading, phases, revisedReading } from './signalData';

export default function ScrollStations() {
  const mainRef = useRef(null);
  const figureRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const section = mainRef.current;
    const stations = Array.from(section.querySelectorAll('[data-lineage-station]'));
    let frame = 0;

    function updateStage() {
      frame = 0;
      const marker = window.innerHeight * 0.56;
      const offsets = stations.map(station => station.getBoundingClientRect().top);
      const index = Math.max(0, offsets.findLastIndex(top => top <= marker));
      setActiveStage(index);

      // Move to the next plate just before that station's text reaches the reading line.
      const next = offsets[index + 1];
      const travel = next === undefined ? 0 : Math.max(0, Math.min(1, 1 - (next - marker) / 100));
      const progress = (index + travel).toFixed(2);
      if (figureRef.current.dataset.signalProgress !== progress) {
        figureRef.current.dataset.signalProgress = progress;
      }
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateStage);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return (
    <div className="lineage-tour" ref={mainRef}>
      <figure className="lineage-pin" aria-label="Spatial view of the four GridSignal pipeline stages">
        <div className="lineage-pin-head">
          <span>Reading lineage</span>
          <span>Stage {activeStage + 1} of {phases.length}</span>
        </div>
        <SignalFigure stage={activeStage} host={figureRef} />
        <figcaption>
          <nav className="lineage-nav" aria-label="Jump to a pipeline stage">
            {phases.map((phase, index) => (
              <a key={phase.name} href={`#lineage-${phase.name.toLowerCase()}`} aria-current={activeStage === index ? 'step' : undefined} data-signal-cursor={`Show ${phase.name}`}>
                {phase.name}
              </a>
            ))}
          </nav>
          <div className="lineage-reading">
            <span>{phases[activeStage].artifact}</span>
            <strong>{formatDemand.format(activeStage >= 2 ? revisedReading : originalReading)} <small>MWh</small></strong>
          </div>
        </figcaption>
      </figure>

      <ol className="lineage-stations">
        {phases.map((phase, index) => (
          <li className="lineage-station" data-lineage-station id={`lineage-${phase.name.toLowerCase()}`} key={phase.name}>
            <p className="station-name"><span aria-hidden="true">0{index + 1}</span> {phase.name} <span>{phase.stack}</span></p>
            <h3>{phase.title}</h3>
            <p>{phase.detail}</p>
            {index === phases.length - 1 && <a className="text-link" href="#grid-replay">Try the interactive replay <ArrowDown size={16} aria-hidden="true" /></a>}
          </li>
        ))}
      </ol>
    </div>
  );
}
