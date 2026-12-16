import { brush, flock, spark } from './scenery.js';

const { sin, cos, round, floor } = Math;
const frac = n => n - floor(n);
const sample = n => frac(sin(57.29 * n + 2.91) * 32758.119);

function butterfly(rect, x, y, phase, color) {
  const spread = round(2 + sin(phase) * 1.5);
  for (const d of [-1, 1]) {
    const edge = x + d * spread;
    rect(edge - 1, y - 3, 3, 4, '#59263f');
    rect(edge - 1, y - 2, 3, 2, color);
    rect(edge, y - 2, 1, 1, '#fff6bc');
    rect(x + d, y - 1, d * spread, 3, color);
    rect(x + d, y + 2, d * (spread - 1), 1, '#9d3643');
  }
  rect(x, y - 1, 1, 4, '#492844');
}

export function balcony(canvas) {
  const ctx = canvas.getContext('2d');
  const rect = brush(ctx);
  return t => {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Limit the flock to the open sky between the hanging plants.
    ctx.save();
    ctx.beginPath();
    ctx.rect(.51*w, .06*h, .36*w, .14*h);
    ctx.clip();
    ctx.translate(round(.51*w), round(.06*h));
    flock(rect, t, .36*w, .14*h, false, true);
    ctx.restore();

    for (let i = 0; i < 24; i++) {
      const glow = sin(t * 3.2 + i * 48);
      if (glow < .55) continue;
      const p = sample(i);
      const x = .635 + .096 * p*p + .038 * (sample(i+37) - .5);
      spark(rect, x*w, (.443 - .065*p)*h, glow > .97 ? 2 : 0, '#fffdb9');
    }
    for (let i = 0; i < 9; i++) {
      const p = frac(t / (7 + sample(i)*5) + i/9);
      const x = (.52 + .44*sample(i+3) - .105*p)*w + 8*sin(i+12*p);
      const y = h * (.02 + .53*p) + 4*cos(i+t*2);
      rect(x, y, 3, 1, '#ffed67');
      rect(x+1, y+sin(t*4+i), 3, 1, i%2 ? '#e5a536' : '#97c315');
    }
    for (let i = 0; i < 2; i++) {
      const a = t * (.85 + i*.25) + 3*i;
      const x = w * (.508 + .378*i + .051*sin(a) + .009*cos(4*a));
      const y = h * (.40 - .095*i + .107*cos(a*.81) + .014*sin(5*a));
      butterfly(rect, x, y, 15*a, i ? '#ff8c22' : '#ff6847');
    }

    // Steam from the mug and a blinking caret at the end of the editor.
    for (let i = 0; i < 28; i++) {
      const p = frac(i / 28 + t * .48);
      ctx.globalAlpha = (1-p) * .75;
      rect(w * (.6 + .004*sin(11*p - 4*t)), h * (.674 - p*.094), 2, 2, '#fff9dd');
    }
    ctx.globalAlpha = 1;
    const chars = Math.min(19, floor(t * 9) % 32);
    const x = .695*w, y = .614*h;
    rect(x, y, chars*w*.0023, 1, '#92f6d8');
    if (chars < 19 || sin(t*9) > 0) rect(x+chars*w*.0023, y-1, 1, 3, '#fff1b5');
  };
}

// The train from the opening reappears on a viaduct at the edge of town.
export function horizon(canvas) {
  const ctx = canvas.getContext('2d');
  const rect = brush(ctx);
  const landscape = document.createElement('canvas');
  landscape.width = 0;
  const paint = brush(landscape.getContext('2d'));
  function terrain(w,h) {
    landscape.width = w;
    landscape.height = h;
    for (const [layer, color] of ['#fa9376','#ca6580','#804573','#443465'].entries()) {
      for (let i=0; i<w; i+=2) {
        const u = i/w;
        const peak = .12*cos(u*11+layer*2) + .047*sin(u*26+layer) + .023*cos(i*.1);
        const top = h*(.47 + .1*layer + peak) + sample(i)*2;
        paint(i, top, 2, h-top, color);
      }
    }
    const rail = round(h*.72);
    paint(0, rail, w, 4, '#352952');
    for (let i=0; i<w; i+=35) {
      paint(i, rail+4, 7, h, '#352952');
      paint(i-4, rail+4, 15, 3, '#352952');
    }
    for (let i=0; i<w; i+=2) {
      const top = h*(.86 + .06*sin(i*.024) - .09*cos(i*.015)) - sample(i)*4;
      paint(i, Math.max(rail+1,top), 2, h, '#132451');
    }
  }
  return (t, progress) => {
    const w = canvas.width, h = canvas.height;
    if (landscape.width !== w || landscape.height !== h) terrain(w,h);
    ctx.clearRect(0, 0, w, h);
    const sunX = w*(.66 + .12*progress), sunY = h*(.24 + .52*progress), radius = round(h*.2);
    for (let row = -radius; row <= radius; row++) {
      const half = round(Math.sqrt(radius*radius - row*row));
      rect(sunX - half, sunY + row, 2*half, 1, '#fff6bd');
    }
    ctx.drawImage(landscape, 0, 0);
    flock(rect, t, w, h*.52, false, true);
    const y = round(h*.72);
    const head = round((w+155)*frac(t/19 + .37));
    for (let i=0; i<5; i++) {
      const x = head - (i+1)*30;
      rect(x, y-9, 29, 9, '#33254d');
      rect(x+1, y-10, 26, 1, '#fff3b4');
      rect(x, y-2, 29, 1, '#fc7c55');
      for (let j=2; j<28; j+=5) rect(x+j, y-7, 3, 3, j%2 ? '#ffbc6c' : '#ffefaf');
      if (!i) rect(x+28, y-4, 2, 2, '#fffad0');
    }
  };
}
