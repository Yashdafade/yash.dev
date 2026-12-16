import { brush, glider, spark } from './scenery.js';

const { sin, cos, round, floor } = Math;
const noise = seed => {
  const n = sin(seed * 73.53 + 2) * 49331;
  return n - floor(n);
};

// Paint the scenery only on resize. Overscan lets the layers move independently
// without uncovering a straight edge when the reader reverses direction.
function layers(canvas, paint, offset) {
  const ctx = canvas.getContext('2d');
  const sheets = Array.from({ length: 3 }, () => document.createElement('canvas'));
  return progress => {
    const w = canvas.width, h = canvas.height;
    const pad = Math.ceil(w * offset);
    ctx.clearRect(0, 0, w, h);
    sheets.forEach((sheet, i) => {
      if (sheet.width !== w + pad*2 || sheet.height !== h) {
        sheet.width = w + pad*2;
        sheet.height = h;
        paint(brush(sheet.getContext('2d')), sheet.width, h, i);
      }
      const speed = [1, -.65, .36][i];
      ctx.drawImage(sheet, round(pad * ((progress*2 - 1)*speed - 1)), 0);
    });
  };
}

function branches(rect, w, h, layer) {
  const [base, light, tip] = [
    ['#377951', '#74a63a', '#bdd645'],
    ['#194846', '#347546', '#71a637'],
    ['#17142f', '#242c40', '#285553'],
  ][layer];
  // A scalloped crown with irregular leaf clusters and hanging creepers.
  const edge = x => h * (.49 - .115*layer + .055*cos(x*.041) + .04*sin(x*.094 + layer));
  for (let x=0; x<w; x+=2) {
    const y = round(edge(x) + noise(x)*3);
    rect(x, 0, 2, y, base);
    for (let n=0; n<4; n++) {
      const dx = x + round(9*noise(x+n*23)) - 4;
      const dy = y + round(noise(12*x+n)*7) - 3;
      rect(dx, dy-4, 4, 5, base);
      rect(dx+1, dy, 2, 2, light);
      if (noise(x+n*41) > .65) rect(dx+1, dy+2, 2, 1, tip);
    }
  }
  for (let i=0; i<w/24; i++) {
    const start = i*24 + noise(23*i+layer)*14;
    const top = round(edge(start));
    const length = round(h * (.08 + .32*noise(i+layer*17)));
    for (let j=0; j<length; j++) {
      const x = round(start + sin(j*.22)*2);
      rect(x, top+j, 1, 1, base);
      if (j%4) continue;
      const d = j%8 ? 1 : -1;
      rect(x, top+j, d*4, 2, light);
      rect(x+d*2, top+j+2, d*2, 2, tip);
    }
  }
}

export function canopy(canvas) {
  const draw = layers(canvas, branches, .085);
  const rect = brush(canvas.getContext('2d'));
  return (t, progress) => {
    const w = canvas.width, h = canvas.height;
    draw(progress);
    // Fireflies lift away from the leaves as the balcony comes into view.
    for (let i=0; i<w/15; i++) {
      const x = noise(i)*w + 8*cos(t+i) + sin(i)*progress*45;
      const y = h*(.1 + noise(i+90)*.53 - .23*progress) + 4*sin(t+i);
      const glow = sin(i*17+t*2);
      if (glow < -.45) continue;
      rect(x-2, y-2, 5, 5, '#ffda5022');
      spark(rect, x, y, glow>.82 ? 1 : 0, '#fff4a0');
    }
  };
}

function cumulus(rect, w, h, layer) {
  const [rim, body, shadow] = [
    ['#fff9ce', '#ffe3ad', '#ffb097'],
    ['#fffced', '#fff4d8', '#ffd6bc'],
    ['#e2f7ff', '#bcdeff', '#93dcff'],
  ][layer];
  const step = Math.max(8, round(h*.21));
  const lobes = [];
  for (let x=-step; x<w+step; x+=step) {
    const r = h*(.155 + .12*noise(x+layer*29));
    const y = h*(.36 + layer*.20 + .062*sin(x*.037+layer*2) + .035*cos(x*.016));
    lobes.push({ x, y, r });
  }
  for (const [k, color] of [rim,body,shadow].entries()) {
    for (const { x,y,r } of lobes) {
      const cy = y + [0,.048,.15][k]*h;
      for (let dx=-floor(r); dx<=r; dx+=2) {
        const top = cy - Math.sqrt(r*r - dx*dx) + k*1.6*sin(x+dx*.42);
        rect(x+dx, top, 2, h, color);
      }
    }
  }
}

export function clouds(canvas) {
  const ctx = canvas.getContext('2d');
  const rect = brush(ctx);
  const draw = layers(canvas, cumulus, .16);
  return (t, progress) => {
    const w = canvas.width, h = canvas.height;
    draw(progress);
    // The paper plane from the opening glides across the cloud bank on scroll.
    const path = u => [w*(1.12 - 1.24*u), h*(.65 + .18*cos(9*u) + .025*sin(t*2))];
    glider(ctx, rect, progress, path, w<360 ? 1.35 : 2.35, '#632f4b');
  };
}
