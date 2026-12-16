// The scenery uses a coarse drawing surface so even the fastest moving lights
// stay on the same pixel grid. All distances are in canvas pixels.
const frac = n => n - Math.floor(n);
const noise = n => frac(Math.sin(12.987 * n + 5.25) * 43758.5453);
const { sin, cos, round } = Math;

export function brush(ctx) {
  return (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  };
}

export function spark(rect, x, y, size, color) {
  rect(x - size, y, size * 2 + 1, 1, color);
  rect(x, y - size, 1, size * 2 + 1, color);
}

// Each bird alternates wing beats with short glides.
export function flock(rect, t, w, h, portrait, small = false) {
  const count = small ? 4 : 9;
  for (let i = 0; i < count; i++) {
    const near = i < 4;
    const phase = frac(t / (near ? 18 : 31) + (near ? .27 : .78));
    const x = (near ? phase : 1 - phase) * (w + 180) - 90 + (i % 5) * 14;
    const wave = .015 * sin(t * .85 + i) + .018 * sin(t * .41) + (noise(i) - .5) * .047;
    const y = (portrait ? .58 : .53) * h + (small ? wave * 120 + 4 * sin(i * 2) : wave * h);
    const flap = sin(12 * t + 3 * i) * Math.min(1, 1.4 + sin(t + i));
    const color = near ? '#342245' : '#76445c';
    rect(x - 1, y, 3, 1, color);
    for (let n = 1; n < (near ? 6 : 4); n++) {
      const lift = flap * n * .65 + 1.2 * sin(n / 1.7);
      for (const d of [-1,1]) rect(x + n * d, y - lift, 1, 1 + (n < 4), color);
    }
  }
}

function railway(rect, t, w, h, portrait) {
  const y = round((portrait ? .824 : .84) * h);
  const end = round(w * (portrait ? .585 : .63));
  const span = round(w * .04);
  const car = Math.max(17, round(w * .038));
  const leading = (end + car * 5) * frac(.32 + t / 16);
  for (let x = 8; x < end - 8; x += span) {
    rect(x, y, 3, 10, '#47355e');
    rect(x - 1, y + 1, 5, 3, '#5f406b');
    rect(x, y + 4, 1, 5, '#c56f78');
  }
  rect(0, y, end, 2, '#392e56');
  rect(0, y, end, 1, '#ed9178');
  for (let i = 0; i < 5; i++) {
    const x = round(leading) - (i + 1) * car;
    if (x >= end || x + car < 0) continue;
    const length = Math.min(car - 1, end - x);
    rect(x, y - 6, length, 6, '#4a3257');
    rect(x, y - 6, length, 1, '#ffdb9b');
    rect(x, y - 2, length, 1, '#ff7654');
    for (let j = 2; j < length - 2; j += 3) {
      rect(x + j, y - 4, 2, 2, j % 2 ? '#ffc576' : '#fff2b2');
    }
    if (!i && x + car <= end) rect(x + car - 2, y - 3, 2, 2, '#fff8bb');
  }
  // Foreground buildings interrupt the track and conceal the tunnel mouth.
  for (let i = 0; i < (portrait ? 9 : 23); i++) {
    const x = round(i === 0 ? end - 5 : noise(i) * end);
    const height = i === 0 ? 19 : 5 + round(noise(i + 25) * 8);
    const base = y + 10;
    rect(x, base - height, 9, height, '#553a6a');
    rect(x + 8, base - height, 2, height, '#392c59');
    rect(x, base - height, 9, 1, '#cc767d');
    for (let j = 3; j < height; j += 3) {
      rect(x + 2, base - j, 2, 1, '#ffc987');
      rect(x + 5, base - j, 2, 1, '#de7784');
    }
  }
}

// A message leaves the laptop, catches an updraft, then glides across the hills.
// Sample the same curve for the trailing dashes and the pitch of the paper.
function paperPlane(ctx, rect, t, w, h, portrait) {
  const stage = ((t + .3) % 16) / 7.5;
  if (stage > 1.1) return;
  const path = u => {
    const drift = u * Math.PI * 2;
    return [
      w * ((portrait ? .69 : .76) - u * .87 + .06 * sin(drift)),
      h * ((portrait ? .78 : .72) - .15 * (1 - Math.exp(-u * 8)) - .06 * sin(drift * 1.43))
    ];
  };
  glider(ctx, rect, stage, path, portrait ? .82 : 1.2);
}

export function glider(ctx, rect, stage, path, scale, outline) {
  const trail = Math.floor(stage * 86);
  for (let i = 2; i < 13 && trail > i; i++) {
    const [x, y] = path((trail - i) / 86);
    ctx.globalAlpha = 1 - i / 13;
    rect(x, y, 2, 1, outline || '#fff9ce');
  }
  ctx.globalAlpha = 1;
  const [x,y] = path(stage);
  const [nextX,nextY] = path(stage + .01);
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.rotate(Math.atan2(y - nextY, x - nextX));
  const size = Math.min(1, stage * 10) * scale;
  ctx.scale(size,size);
  // Two wings meet at the nose, with a deep notch at the trailing edge.
  const wing = [
    '             xxx',
    '          xxxwwx',
    '       xxxwwwwx',
    '    xxxwwwwwx',
    ' xxxwwwwwxxx',
    'xwwwwwxxxooox',
    ' xxxxooowwwwxx',
    '     xxxoowwwwx',
    '        xxxoowwx',
    '           xxxxx',
  ];
  const paper = { x: outline || '#c05552', w: '#fffbe4', o: '#f4955c' };
  for (let row=0; row<wing.length; row++) {
    for (let col=0; col<wing[row].length; col++) {
      const color = paper[wing[row][col]];
      if (color) rect(col-8, row-5, 1, 1, color);
    }
  }
  ctx.restore();
}

export function sunset(canvas, opening, portrait) {
  const ctx = canvas.getContext('2d');
  const rect = brush(ctx);
  const dust = [];
  let time = 0;
  function scatter(event) {
    if (event.target.closest('a, button') || document.body.classList.contains('paused')) return;
    const box = canvas.getBoundingClientRect();
    const burst = event.type === 'pointerdown';
    for (let i = 0; i < (burst ? 13 : 1); i++) {
      if (dust.length >= 54) dust.shift();
      dust.push({
        x: (event.clientX - box.left) * canvas.width / box.width,
        y: (event.clientY - box.top) * canvas.height / box.height,
        vx: burst ? cos(i * 2.4) * 60 : 0,
        vy: burst ? sin(i * 2.4) * 60 : -16,
        start: time, burst,
      });
    }
  }
  opening.addEventListener('pointerdown', scatter);
  opening.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && Math.random() < .32) scatter(event);
  });
  return t => {
    time = t;
    const w = canvas.width, h = canvas.height;
    const mobile = portrait.matches;
    ctx.clearRect(0, 0, w, h);
    railway(rect, t, w, h, mobile);
    flock(rect, t, w, h, mobile);

    // Light on the river and in the apartment windows.
    for (let i = 0; i < 100; i++) {
      const x = noise(i) * (mobile ? .62 : .71);
      const y = (mobile ? .73 : .698) + noise(110 + i) * .115;
      const light = sin(t * 2 + 72 * x + i);
      if (light > .48) rect(w * x, h * y, light > .97 ? 2 : 1, 1, '#ffefa2');
    }
    const river = mobile ? [[.366,.757],[.28,.775],[.21,.79],[.278,.811]] :
      [[.458,.749],[.365,.782],[.282,.811],[.32,.835]];
    for (let i = 0; i < 24; i++) {
      const [x,y] = river[i % 4];
      rect(x * w + 6 * sin(i + t), y * h + 2 * cos(i), 1 + 4 * noise(i), 1, '#fff4b4');
    }
    // Code appears one character at a time on the laptop.
    const line = round(t * 8) % 16;
    const sx = w * (mobile ? .687 : .747), sy = h * (mobile ? .779 : .719);
    rect(sx, sy, Math.min(9, line), 1, '#6fd9ce');
    if (line < 12) rect(sx + Math.min(9, line), sy - 1, 1, 2, '#ffdfac');

    for (let i = 0; i < 38; i++) {
      const x = w * noise(14 + i) + 10 * cos(i + t * .56);
      const y = h * (.875 + .08 * sin(i * 13)) + 13 * sin(t + i);
      const glow = sin(t * 2 + 43 * i);
      if (glow > 0) spark(rect, x, y, glow > .96 ? 1 : 0, '#ffed83');
    }
    paperPlane(ctx, rect, t, w, h, mobile);
    // Wind-blown leaves from the tree, tumbling as they descend.
    for (let i = 0; i < 12; i++) {
      const p = frac(t / (9 + 4 * noise(i)) + i / 12);
      const x = (mobile ? 1.04 : .98) * w - p * (.5 + .6 * noise(i)) * w + 11 * sin(p * 28);
      const y = h * (mobile ? .5 + .55 * p : .25 + .8 * p) + 16 * cos(t * 1.6 + i);
      const color = i % 2 ? '#ed6752' : '#ffbc4d';
      rect(x, y, 3, 1, color);
      rect(x + 1, y + sin(t * 4 + i), 3, 1, color);
    }
    while (dust.length && t - dust[0].start > .64) dust.shift();
    for (const d of dust) {
      const a = t - d.start;
      const x = d.x + a * d.vx, y = d.y + a * d.vy + 45 * a * a;
      spark(rect, x, y, round(2 - 3 * a), d.burst ? '#fffab2' : '#ffefd0');
    }
  };
}

export function skyline(canvas) {
  const ctx = canvas.getContext('2d');
  // Cache the buildings so the night sky only repaints moving lights.
  const city = document.createElement('canvas');
  const lights = [];
  const paint = brush(ctx);
  return t => {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < w * .45; i++) {
      const x = noise(i), y = noise(i + 320) * .84;
      if (y < .12 || (y < .66 && Math.abs(x - .5) < .34)) continue;
      spark(paint, x*w, y*h, sin(t*2 + i) > .99 ? 1 : 0, i%4 ? '#918ac0' : '#ffddaf');
    }
    const comet = frac(t / 8 + .08);
    if (comet < .22) {
      const x = w * (.95 - comet * 1.35), y = h * (.13 + comet);
      for (let i = 0; i < 28; i++) paint(x+i, y - i * .41, 1, 1, i < 8 ? '#fff4bc' : '#8575b4');
    }
    if (city.width !== w || city.height !== h || !lights.length) {
      city.width = w;
      city.height = h;
      lights.length = 0;
      drawCity(brush(city.getContext('2d')), w, h, lights);
    }
    for (const { x, y, offset } of lights) {
      if (sin(t * 2 + offset) > 0) paint(x, y, 1, 1, '#ff8f78');
    }
    ctx.drawImage(city, 0, 0);
  };
}

function drawCity(rect, w, h, lights) {
  for (let x = 0; x < w; x += 2) {
    const ridge = h * (.18 + .05 * cos(x * .035) + .008 * sin(x * .12));
    rect(x, h - ridge, 2, Math.ceil(ridge), '#39275d');
  }
  for (let row = 0; row < 3; row++) {
    const width = 8 + row * 5;
    for (let i = 0; i * width < w; i++) {
      const x = i * width;
      const height = round((.13 + noise(i + 150 * row) * .17) * h * (1 - row * .27));
      const wall = ['#392558','#211940','#100e29'][row];
      rect(x, h - height, width, height, wall);
      rect(x + 2, h - height - 3, 4, 3, wall);
      if (i % 7 === 0) {
        rect(x + 3, h - height - 10, 1, 10, wall);
        lights.push({ x: x + 3, y: h - height - 11, offset: i });
      }
      for (let j = 3; j < height; j += 4) {
        for (let k = 2; k < width - 1; k += 4) {
          const n = noise(x * 31 + j * 29 + k);
          if (n > .53) rect(x + k, h - j, 2, 1, n > .79 ? '#ffc07f' : '#b35977');
        }
      }
    }
  }
}
