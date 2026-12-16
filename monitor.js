// Small original sprites for the CRT. Each symbol occupies a 16×16 grid.
const sprites = {
  'supabase-backup-manager': [
    ' bbbbbbbbbbb    ',
    ' bwwwwwwwwbbb   ',
    ' bwwwwwwwwbhbb  ',
    ' bwwwwwwwwbhbb  ',
    ' bbbbbbbbbbbbb  ',
    ' bbbbbbbbbbbbb  ',
    ' bbbbbbbbbbbbb  ',
    ' bbccccccccbbb  ',
    ' bbcchhhcccbbb  ',
    ' bbcchhhcccbbb  ',
    ' bbcchhhcccbbb  ',
    ' bbcchhhcccbbb  ',
    ' bbcchhhcccbbb  ',
    ' bbbbbbbbbbbbb  ',
  ],
  schoolix: [
    '      www       ',
    '      wyyy      ',
    '      w         ',
    '     ooo        ',
    '    ooyoo       ',
    '   ooyyyoo      ',
    '  ooyywyyoo     ',
    ' oooyyyyyooo    ',
    'ooooooooooooo   ',
    ' yyyyyyyyyyy    ',
    ' yhhyoooyhhy    ',
    ' yhhyohoyhhy    ',
    ' yyyyyhyyyyy    ',
    'wwwwwwwwwwwww   ',
  ],
  medibill: [
    '                ',
    '     wwww       ',
    '    ww  ww      ',
    ' oooooooooooo   ',
    'oooooooooooooo  ',
    'oooooowwoooooo  ',
    'oooooowwoooooo  ',
    'oooowwwwwwoooo  ',
    'oooowwwwwwoooo  ',
    'oooooowwoooooo  ',
    'oooooowwoooooo  ',
    'oooooooooooooo  ',
    ' dddddddddddd   ',
  ],
  gridsignal: [
    '       yy       ',
    '      yyy       ',
    '     yyy        ',
    '    yyy         ',
    '   yyyy         ',
    '  yyyyyyyyyy    ',
    ' yyyyyyyyyy     ',
    '      yyyy      ',
    '      yyy       ',
    '     yyy        ',
    '    yyy         ',
    '    yy          ',
    '   y            ',
  ],
  telcobot: [
    '      oo        ',
    '      oo        ',
    '      ww        ',
    '  cccccccccc    ',
    ' cccccccccccc   ',
    ' ccwwccccwwcc   ',
    'bccwwccccwwccb  ',
    'bccccccccccccb  ',
    'bccccccccccccb  ',
    ' cccwccccwccc   ',
    ' ccccwwwwcccc   ',
    '  bbbbbbbbbb    ',
  ],
};
const palette = { h:'#130f38', b:'#778af4', c:'#7df0da', w:'#fff1cf', y:'#ffcb70', o:'#ff8864', d:'#cf4266' };

export function monitor(canvas) {
  const ctx = canvas.getContext('2d');
  let project = 'supabase-backup-manager';
  let start = 0;
  let current = 0;
  const draw = t => {
    current = t;
    const elapsed = t - start;
    ctx.clearRect(0, 0, 108, 72);
    const sprite = sprites[project];
    const top = 10 + Math.round(2 * Math.sin(elapsed * 2.2));
    sprite.forEach((line, y) => {
      [...line].forEach((color, x) => {
        if (color === ' ') return;
        ctx.fillStyle = palette[color];
        ctx.fillRect(33 + x * 3, top + y * 3, 3, 3);
      });
    });
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = Object.keys(sprites)[i] === project ? palette.y : '#3b4079';
      ctx.fillRect(30 + i * 10, 61, 7, 2);
    }
    ctx.fillStyle = '#090a3033';
    for (let i = 0; i < 72; i += 3) ctx.fillRect(0, i, 108, 1);
    ctx.fillStyle = '#abcaff17';
    ctx.fillRect(0, Math.floor(elapsed * 22 % 78) - 6, 108, 6);
  };
  function select(id) {
    if (id === project) return;
    project = id;
    start = current;
    draw(current);
  }
  return { select, draw };
}
