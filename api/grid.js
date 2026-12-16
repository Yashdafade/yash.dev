const origin = 'https://www.caiso.com';
const sampleCount = 12;
const minuteMs = 60_000;
const dayMinutes = 1440;
const pacificTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Los_Angeles',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const pacificDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function minutesOfDay(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function parseDemand(csv) {
  const [header, ...lines] = csv.trimStart().split(/\r?\n/);
  const fields = header.replace(/^\uFEFF/, '').split(',').map(field => field.trim());
  const timeIndex = fields.indexOf('Time');
  const demandIndex = fields.indexOf('Current demand');
  if (timeIndex < 0 || demandIndex < 0) throw new Error('Unexpected CAISO demand columns');

  const readings = [];
  for (const line of lines) {
    const fields = line.split(',');
    const time = fields[timeIndex]?.trim();
    const value = fields[demandIndex]?.trim();
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) || !/^\d+$/.test(value)) continue;
    const megawatts = Number(value);
    if (megawatts <= 0 || megawatts > 100_000) continue;

    // The outlook CSV can end with a second 00:00 row for the following day.
    if (time === '00:00' && readings.length) continue;
    readings.push({ time, megawatts });
  }
  return readings.slice(-sampleCount);
}

function observationTime(time, reference) {
  const currentMinute = minutesOfDay(pacificTime.format(reference));
  const lag = (currentMinute - minutesOfDay(time) + dayMinutes) % dayMinutes;
  const base = Math.floor(reference / minuteMs) * minuteMs - lag * minuteMs;

  // Check the adjacent hour when a reading straddles a daylight-saving transition.
  const sameLocalTime = [base, base + 60 * minuteMs, base - 60 * minuteMs]
    .find(candidate => candidate <= reference.getTime() && pacificTime.format(candidate) === time);
  if (sameLocalTime === undefined) throw new Error('Unable to resolve the CAISO interval');
  return new Date(sameLocalTime).toISOString();
}

async function readFeed(path, now) {
  const response = await fetch(origin + path, {
    headers: { Accept: 'text/csv' },
    signal: AbortSignal.timeout(5_000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('CAISO demand feed unavailable');
  const length = Number(response.headers.get('content-length'));
  if (length > 64_000) throw new Error('Unexpected CAISO response size');

  const csv = await response.text();
  if (csv.length > 64_000) throw new Error('Unexpected CAISO response size');
  const lastModified = Date.parse(response.headers.get('last-modified'));
  const reference = Number.isFinite(lastModified) && lastModified <= now ? new Date(lastModified) : now;
  return { readings: parseDemand(csv), reference };
}

function archivePath(now) {
  const yesterday = new Date(now - 12 * 60 * minuteMs);
  const fields = Object.fromEntries(pacificDate.formatToParts(yesterday).map(({ type, value }) => [type, value]));
  return `/outlook/history/${fields.year}${fields.month}${fields.day}/demand.csv`;
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const now = new Date();
    const { readings: current, reference } = await readFeed('/outlook/current/demand.csv', now);
    let readings = current;
    if (current.length < sampleCount && minutesOfDay(pacificTime.format(now)) < 90) {
      try {
        const prior = await readFeed(archivePath(now), now);
        readings = [...prior.readings, ...current].slice(-sampleCount);
      } catch {
        // Keep today's readings if yesterday's archive is temporarily unavailable.
      }
    }
    if (!readings.length) throw new Error('CAISO has not published a measured reading');

    const observedAt = observationTime(readings.at(-1).time, current.length ? reference : now);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=45, stale-while-revalidate=60');
    return sendJson(res, 200, { observedAt, readings });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return sendJson(res, 502, { error: 'CAISO demand is temporarily unavailable' });
  }
}
