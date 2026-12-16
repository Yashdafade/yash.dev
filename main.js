import { canopy, clouds } from './transitions.js';
import { balcony, horizon } from './journey.js';
import { setupExtras } from './interactions.js';
import { sunset, skyline } from './scenery.js';
import { illustration } from './illustrations.js';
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
const terrace = document.querySelector('#balcony');
const ridge = document.querySelector('#horizon');
const trees = document.querySelector('#canopy');
const bank = document.querySelector('#cloudbank');
const passages = new Map([[trees, .5], [bank, .5], [ridge, .5]]);
const artwork = [...document.querySelectorAll('.projects canvas')];
setupExtras(reduced);
const scenes = new Map([
  [terrace, balcony(terrace)],
  [trees, canopy(trees)],
  [bank, clouds(bank)],
  [ridge, horizon(ridge)],
  ...artwork.map(canvas => [canvas, illustration(canvas)]),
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
    for (const canvas of visible) scenes.get(canvas)(time, passages.get(canvas));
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
// Reveal each illustration once as it enters the viewport.
const arrivals = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    arrivals.unobserve(target);
    if (paused || reduced.matches) continue;
    target.classList.add('awake');
  }
}, { threshold: .24 });
for (const target of [screen, ...artwork]) arrivals.observe(target);

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  schedule();
});

const resize = new ResizeObserver(entries => {
  for (const { target, contentRect } of entries) {
    const scale = Math.max(1.65, contentRect.width / 900);
    target.width = Math.round(contentRect.width / scale);
    target.height = Math.round(contentRect.height / scale);
    scenes.get(target)(time, passages.get(target));
  }
  updateScroll();
});
for (const [canvas, draw] of scenes) {
  draw(0, passages.get(canvas));
  if (canvas !== screen && !artwork.includes(canvas)) resize.observe(canvas);
  observer.observe(canvas);
}

function updateScroll() {
  const still = paused || reduced.matches;
  // A crossing runs from first appearance to the last pixel leaving the viewport.
  for (const canvas of passages.keys()) {
    const { top, height } = canvas.getBoundingClientRect();
    const position = (innerHeight - top) / (innerHeight + height);
    const progress = still ? .5 : Math.min(1, Math.max(0, position));
    if (passages.get(canvas) === progress) continue;
    passages.set(canvas, progress);
    if (still) scenes.get(canvas)(time, progress);
  }
  const amount = still ? 0 : Math.min(1, Math.max(0, scrollY / opening.offsetHeight));
  opening.style.setProperty('--shade', (amount * .32).toFixed(3));
  opening.style.setProperty('--depth', (amount * 14).toFixed(2) + '%');
}

function motionPreference() {
  pause.hidden = reduced.matches;
  document.querySelector('.companion').classList.remove('flying');
  document.body.classList.toggle('paused', paused || reduced.matches);
  pause.title = paused ? 'Play animation' : 'Pause animation';
  pause.setAttribute('aria-label', pause.title);
  updateScroll();
  schedule();
}
pause.addEventListener('click', () => {
  paused = !paused;
  motionPreference();
});
reduced.addEventListener('change', motionPreference);
document.addEventListener('visibilitychange', schedule);
window.addEventListener('resize', updateScroll);
window.addEventListener('scroll', updateScroll, { passive: true });
motionPreference();

const tools = [...document.querySelectorAll('[data-tool]')];
function showTool(item) {
  crt.select(item.dataset.tool);
  for (const tool of tools) tool.classList.toggle('lit', tool === item);
}
showTool(tools[0]);
for (const item of tools) {
  item.addEventListener('pointerenter', () => showTool(item));
  item.addEventListener('focus', () => showTool(item));
}

function readLink() {
  const hash = location.hash.slice(1);
  const target = document.getElementById(hash);
  if (target?.matches('.projects article')) target.querySelector('details').open = true;
  if (hash === 'grid-details') target.open = true;
  if (hash === 'restore') {
    history.replaceState(null, '', '#supabase-backup-manager');
    document.getElementById('supabase-backup-manager').scrollIntoView({ behavior: 'instant' });
  }
}
readLink();
window.addEventListener('hashchange', readLink);

// Keep the address shareable without jumping when a reader opens a note.
for (const details of document.querySelectorAll('.projects details')) {
  const id = details.closest('article').id;
  details.addEventListener('toggle', () => {
    updateScroll();
    if (details.open) history.replaceState(null, '', '#' + id);
    else if (location.hash === '#' + id) history.replaceState(null, '', '#work');
  });
}
