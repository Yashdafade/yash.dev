import { rain, crossing } from './journey.js';
import { setupExtras } from './interactions.js';
import { sunset, skyline } from './scenery.js';
import { monitor } from './monitor.js';

if (new URLSearchParams(location.search).get('view') === 'resume') {
  location.replace('/resume.html');
}

const opening = document.querySelector('.opening');
const portrait = matchMedia('(max-aspect-ratio: 1/1)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('.pause');
const valley = document.querySelector('#valley');
const night = document.querySelector('#night');
const screen = document.querySelector('#monitor');
const crt = monitor(screen);
const storm = document.querySelector('#rain');
const rail = document.querySelector('#crossing');
setupExtras(reduced);
const scenes = new Map([
  [storm, rain(storm)],
  [rail, crossing(rail, reduced)],
  [valley, sunset(valley, opening, portrait)],
  [screen, crt.draw],
  [night, skyline(night)],
]);

// A shared clock draws only the visible scene, at a sprite-friendly frame rate.
const visible = new Set();
let time = 0;
let previous = 0;
let frame;
let paused = false;

function animate(now) {
  if (now - previous >= 1000 / 30 - 1) {
    time += Math.min(80, now - previous) / 1000;
    previous = now;
    for (const canvas of visible) scenes.get(canvas)(time);
  }
  frame = requestAnimationFrame(animate);
}

function schedule() {
  cancelAnimationFrame(frame);
  if (visible.size && !document.hidden && !paused && !reduced.matches) {
    previous = performance.now();
    frame = requestAnimationFrame(animate);
  }
}
// Reveal the room lighting and power up the CRT once, when they enter view.
const arrivals = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    arrivals.unobserve(target);
    if (paused || reduced.matches) continue;
    if (target === rail) scenes.get(rail).arrive(time);
    else target.classList.add('awake');
  }
}, { threshold: .24 });
for (const target of [storm.parentElement, screen, rail]) arrivals.observe(target);

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  schedule();
});

const resize = new ResizeObserver(entries => {
  for (const { target, contentRect } of entries) {
    const scale = Math.max(target === rail ? 2 : 1.65, contentRect.width / 900);
    target.width = Math.round(contentRect.width / scale);
    target.height = Math.round(contentRect.height / scale);
    scenes.get(target)(time);
  }
  shade();
});
for (const [canvas, draw] of scenes) {
  draw(0);
  if (canvas !== screen) resize.observe(canvas);
  observer.observe(canvas);
}

function shade() {
  const amount = paused || reduced.matches ? 0 : Math.min(1, Math.max(0, scrollY / opening.offsetHeight));
  opening.style.setProperty('--shade', Math.max(0, (amount - .2) * 1.23).toFixed(3));
  opening.style.setProperty('--depth', (amount * 14).toFixed(2) + '%');
}

function motionPreference() {
  pause.hidden = reduced.matches;
  document.querySelector('.companion').classList.remove('flying');
  document.body.classList.toggle('paused', paused || reduced.matches);
  pause.title = paused ? 'Play animation' : 'Pause animation';
  pause.setAttribute('aria-label', pause.title);
  shade();
  scenes.get(rail)(time);
  schedule();
}
pause.addEventListener('click', () => {
  paused = !paused;
  motionPreference();
});
reduced.addEventListener('change', motionPreference);
document.addEventListener('visibilitychange', schedule);
window.addEventListener('scroll', shade, { passive: true });
motionPreference();

const projects = [...document.querySelectorAll('.files details')];
function readLink() {
  const hash = location.hash === '#grid-details' ? '#gridsignal' : location.hash;
  const linked = projects.find(item => '#' + item.id === hash);
  if (!linked) return;
  linked.open = true;
  crt.select(linked.id);
  linked.scrollIntoView({ behavior: 'instant', block: 'start' });
}
readLink();
window.addEventListener('hashchange', readLink);
for (const project of projects) {
  project.addEventListener('pointerenter', () => crt.select(project.id));
  project.addEventListener('focusin', () => crt.select(project.id));
  project.addEventListener('toggle', () => {
    if (project.open) {
      crt.select(project.id);
      history.replaceState(null, '', '#' + project.id);
    } else if (location.hash === '#' + project.id) {
      history.replaceState(null, '', '#work');
    }
  });
}
