const { floor, sin, round } = Math;
const frac = n => n - floor(n);
const sample = n => frac(sin(57.29 * n + 2.91) * 32758.119);

export function rain(canvas) {
  const ctx = canvas.getContext('2d');
  return time => {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    // Keep rain behind the window mullions, the monitor and the figure.
    for (let i = 0; i < 240; i++) {
      const y = frac(sample(i) + time * (.68 + sample(i+120)*.6)) * .59;
      const x = .479 + .47 * sample(i + 35) - y * .076;
      if (x < .474 || x > .888 || y < .038 || (x > .698 && x < .714) ||
          (x > .745 && y > .366) || (y > .438 && (x > .609 || y < .47 || x < .57))) continue;
      ctx.fillStyle = i % 3 ? '#bcbaff88' : '#7dabff88';
      ctx.fillRect(round(x*w), round(y*h), 1, round(h * (.007 + sample(i+4)*.028)));
    }
    for (let i=0; i<26; i++) {
      const a = time * 2 + i;
      const y = frac(a * .2);
      ctx.fillStyle = 'rgba(255,228,210,' + (1-y)*.55 + ')';
      ctx.fillRect(round(.599*w + sin(y*8-time*2)*3),round((.67-y*.09)*h),2,2);
    }
    ctx.fillStyle = '#ffc770';
    for (let i = 0; i < 25; i++) {
      if (sin(i*35 + time*1.6) > .76) ctx.fillRect(round((.496+sample(i)*.36)*w),round((.29+sample(i+25)*.07)*h),1,1);
    }
    // The caret types a line of code on the editor's last row.
    const line = floor(time * 11) % 24;
    const x = floor(w * .693), y = floor(h * .614);
    ctx.fillStyle = '#9be6cf';
    ctx.fillRect(x, y, line, 1);
    ctx.fillStyle = '#fff2d4';
    ctx.fillRect(x+line, y-1, 1, 3);
  };
}
