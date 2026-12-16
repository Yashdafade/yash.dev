const checkInterval = 60_000;
const staleAfter = 20 * 60_000;
const number = new Intl.NumberFormat('en-US');
const pacificTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
});

function validateSnapshot(snapshot) {
  if (!snapshot || !Number.isFinite(Date.parse(snapshot.observedAt)) ||
      !Array.isArray(snapshot.readings) || !snapshot.readings.length || snapshot.readings.length > 12 ||
      snapshot.readings.some(({ time, megawatts }) =>
        !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) || !Number.isFinite(megawatts) || megawatts <= 0)) {
    throw new Error('Invalid grid snapshot');
  }
  return snapshot;
}

export function connectGridFeed() {
  const value = document.querySelector('#grid-value');
  const time = document.querySelector('#grid-reading-time');
  const message = document.querySelector('#grid-feed-message');
  const state = document.querySelector('#grid-state');
  const status = document.querySelector('#grid-status');
  const caption = document.querySelector('#grid-chart-caption');
  const bars = document.querySelector('#grid-feed-bars');
  const list = document.querySelector('#grid-readings-list');
  const refresh = document.querySelector('.grid-refresh');
  let renderModel;
  let current;
  let checking = false;
  let lastCheck = 0;

  function mark(label, kind) {
    state.textContent = label;
    state.dataset.state = kind;
  }

  function render(snapshot) {
    const latest = snapshot.readings.at(-1);
    const maximum = Math.ceil(Math.max(...snapshot.readings.map(point => point.megawatts)) / 5000) * 5000;
    const heights = snapshot.readings.map(point => point.megawatts / maximum);

    value.textContent = number.format(latest.megawatts);
    time.dateTime = snapshot.observedAt;
    time.textContent = pacificTime.format(new Date(snapshot.observedAt));
    time.hidden = false;
    message.hidden = true;
    caption.textContent = `5-minute readings · 0–${number.format(maximum / 1000)} GW`;

    bars.replaceChildren(...heights.map(height => {
      const bar = document.createElement('i');
      bar.style.setProperty('--bar-height', (height * 100) + '%');
      return bar;
    }));
    list.replaceChildren(...snapshot.readings.map(point => {
      const item = document.createElement('li');
      item.textContent = `${point.time} Pacific time, ${number.format(point.megawatts)} megawatts`;
      return item;
    }));
    renderModel?.(heights);
    current = { snapshot, heights };
  }

  async function check(manual = false) {
    if (checking) return;
    checking = true;
    lastCheck = Date.now();
    refresh.disabled = true;
    if (!current) mark('Connecting', 'waiting');
    else if (manual) mark('Checking', 'waiting');
    if (manual) status.textContent = 'Checking the California ISO demand feed.';

    try {
      const response = await fetch('/api/grid', { signal: AbortSignal.timeout(12_000) });
      if (!response.ok) throw new Error('Grid feed unavailable');
      const snapshot = validateSnapshot(await response.json());
      const previous = current?.snapshot;
      const newer = !previous || Date.parse(snapshot.observedAt) >= Date.parse(previous.observedAt);
      if (newer && JSON.stringify(snapshot) !== JSON.stringify(previous)) render(snapshot);

      const age = Date.now() - Date.parse(current.snapshot.observedAt);
      if (age >= -5 * 60_000 && age <= staleAfter) mark('Live feed', 'live');
      else mark('Delayed', 'delayed');
      if (manual) {
        status.textContent = `Latest measured demand is ${value.textContent} megawatts, as of ${time.textContent}.`;
      }
    } catch {
      mark(current ? 'Feed paused' : 'Unavailable', 'delayed');
      if (!current) message.textContent = 'California ISO readings are temporarily unavailable';
      if (manual) status.textContent = current ? 'Refresh failed. The last reading remains visible.' : 'No demand readings are available.';
    } finally {
      refresh.disabled = false;
      checking = false;
    }
  }

  refresh.hidden = false;
  refresh.addEventListener('click', () => check(true));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastCheck >= checkInterval) check();
  });
  window.setInterval(() => { if (!document.hidden) check(); }, checkInterval);
  check();

  return callback => {
    renderModel = callback;
    if (current) renderModel(current.heights);
  };
}
