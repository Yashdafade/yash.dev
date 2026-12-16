// The four skill illustrations use the same low resolution as the CRT.
const icons = {
  pipeline: [
    'bbb       ccc',
    'bwb       cwc',
    'bbb  www  ccc',
    '  w   w   w  ',
    '  wwwwwwwww  ',
    '      w      ',
    '    w w w    ',
    '     www     ',
    '      w      ',
    '    yyyyy    ',
    '    yoooy    ',
    '    yyyyy    ',
  ],
  api: [
    '        c    ',
    '   w    c w  ',
    '  ww   c  ww ',
    ' ww    c   ww',
    'ww     c    w',
    ' ww   c    ww',
    '  ww  c   ww ',
    '   w c    w  ',
    '     c       ',
    '    c        ',
  ],
  database: [
    '  cccccccc  ',
    ' cwwwwwwwwc ',
    'cccccccccccc',
    'cbbbbbbbbbbc',
    ' cccccccccc ',
    'cbbbbbbbbbbc',
    'cbbbbbbbbybc',
    ' cccccccccc ',
    'cbbbbbbbbbbc',
    'cbbbbbbbbybc',
    ' cbbbbbbbbc ',
    '  cccccccc  ',
  ],
  report: [
    '          yy ',
    '          yy ',
    '      cc  yy ',
    '      cc  yy ',
    '      cc  yy ',
    '  bb  cc  yy ',
    '  bb  cc  yy ',
    '  bb  cc  yy ',
    '  bb  cc  yy ',
    '  bb  cc  yy ',
    '             ',
    'wwwwwwwwwwwww',
  ]
};
const palette = { b:'#778af4', c:'#7df0da', w:'#fff1cf', y:'#ffcb70', o:'#ff8864' };

export function monitor(canvas) {
  const ctx = canvas.getContext('2d');
  let tool = 'pipeline';
  let start = 0;
  let current = 0;
  function draw(time) {
    current = time;
    const elapsed = time - start;
    ctx.clearRect(0, 0, 108, 72);
    const sprite = icons[tool];
    const top = 13 + Math.round(2 * Math.sin(elapsed * 2.2));
    sprite.forEach((line, y) => {
      [...line].forEach((color, x) => {
        if (color === ' ') return;
        ctx.fillStyle = palette[color];
        ctx.fillRect(35 + x * 3, top + y * 3, 3, 3);
      });
    });
    Object.keys(icons).forEach((id,i) => {
      ctx.fillStyle = id === tool ? palette.y : '#3b4079';
      ctx.fillRect(35 + i * 10, 59, 7, 2);
    });
    ctx.fillStyle = '#090a3033';
    for (let i = 0; i < 72; i += 3) ctx.fillRect(0, i, 108, 1);
    ctx.fillStyle = '#abcaff17';
    ctx.fillRect(0, Math.floor(elapsed * 22 % 78) - 6, 108, 6);
  }
  function select(id) {
    if (id === tool) return;
    tool = id;
    start = current;
    draw(current);
  }
  return { select, draw };
}
