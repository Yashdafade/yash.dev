// Original 216 × 144 pixel scenes. Cache the painted backgrounds so only the
// moving parts need to be redrawn by the portfolio's visibility-aware clock.
const { sin, cos, round, floor, PI } = Math;
const frac = x => x - floor(x);
const noise = x => frac(sin(x * 97.53 + 27) * 49331);
const ink = '#171537', cream = '#fff3c2', gold = '#ffbd57', peach = '#ff9469';

function brush(ctx) {
  function box(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), w, h);
  }
  function line(x,y,dx,dy,color,size = 1) {
    const n = Math.max(Math.abs(dx),Math.abs(dy),1);
    for (let i=0; i<=n; i++) box(x+i*dx/n,y+i*dy/n,size,size,color);
  }
  function circle(x,y,r,color) {
    for (let i=-r; i<=r; i++) {
      const half = round(Math.sqrt(r*r-i*i));
      box(x-half,y+i,half*2+1,1,color);
    }
  }
  function sky(top,bottom) {
    const gradient = ctx.createLinearGradient(0,0,0,108);
    gradient.addColorStop(0,top);
    gradient.addColorStop(1,bottom);
    box(0,0,216,144,gradient);
    for (let i=0;i<94;i++) box(noise(i)*216,noise(i+20)*96,1,1,'#fff2d6aa');
  }
  function cloud(x,y,color) {
    circle(x,y,5,color);
    circle(x+8,y-3,8,color);
    circle(x+17,y,5,color);
    box(x-10,y+1,37,4,color);
    box(x+17,y+8,15,1,color);
  }
  function hills(y,color,phase) {
    for (let i=0; i<216; i++) {
      const top = y+sin(i*.044+phase)*7+cos(i*.114+phase)*3+noise(i)*2;
      box(i,top,1,90,color);
    }
  }
  function tree(x,y,color,light) {
    box(x-1,y-20,3,22,ink);
    for (let j=0;j<6;j++) {
      const dx = x+round(sin(j*5)*6), dy = y-15-j*3;
      circle(dx,dy,6,color);
      box(dx-4,dy-5,6,1,light);
      box(dx-5,dy-4,3,2,light);
    }
  }
  function city(y) {
    for (let i=0;i<26;i++) {
      const x = i*9, top = y-noise(i)*22;
      box(x,top,9,40,'#373362');
      box(x+2,top-3,2,4,'#373362');
      for (let j=0;j<6;j++) box(x+2+j%2*4,top+3+floor(j/2)*4,2,2,noise(i*15+j)>.55 ? gold : '#87739f');
    }
  }
  return {box,line,circle,sky,hills,cloud,tree,city};
}

function campus(b,clinic) {
  const {box,line,circle,tree} = b;
  b.sky(clinic ? '#22214f' : '#9f628d',clinic ? '#db91a7' : '#ffd68b');
  circle(47,39,12,cream);
  if (clinic) circle(51,36,11,'#63517d');
  b.cloud(159,36,clinic ? '#846797' : '#ffc397');
  b.hills(71,'#945e8b',1);
  b.city(93);
  box(0,96,216,48,'#29264d');
  box(0,101,216,3,'#ca8d87');
  box(0,104,216,1,peach);
  const wall = clinic ? '#73b4c1' : '#da7760';
  const light = clinic ? '#b1dfde' : '#ffb878';
  box(37,52,142,46,wall);
  box(37,52,142,6,'#794662');
  box(34,49,148,5,ink);
  box(34,49,148,2,light);
  for (let i=0;i<2;i++) {
    box(37,76,142,2,light);
    for (let j=0;j<10;j++) {
      const x = 43+j*13, y = 60+i*20;
      box(x,y,9,13,ink);
      box(x+1,y+1,7,10,noise(i+j)<.3 ? '#6b6897' : gold);
      box(x+1,y+2,7,4,noise(i+j)<.3 ? '#978bc2' : cream);
      box(x+4,y,1,12,'#673959');
      box(x-1,y+12,11,1,light);
    }
  }
  box(85,39,46,60,'#8f506b');
  box(86,39,42,58,light);
  if (clinic) {
    box(83,36,48,4,ink);
    box(90,43,34,23,'#e8fff3');
    box(103,46,8,17,'#df415c');
    box(98,51,18,7,'#df415c');
  } else {
    box(107,12,1,20,ink);
    for (let i=0;i<27;i++) {
      box(107-i,23+i*.7,2*i+1,3,'#ad4b53');
      box(107-i,22+i*.7,2,2,cream);
    }
    line(107,22,27,19,ink,2);
    box(80,42,56,3,ink);
    circle(107,56,9,'#854458');
    circle(107,56,7,cream);
    line(107,56,0,-5,ink);
    line(107,56,4,1,ink);
  }
  box(93,71,28,26,wall);
  box(96,73,22,24,ink);
  box(97,75,9,19,'#88556b');
  box(108,75,9,19,'#88556b');
  for (const x of [97,108]) box(x,75,9,11,gold);
  box(90,69,34,4,ink);
  box(89,68,36,2,light);
  for (let i=0;i<3;i++) box(92-i*2,95+i*2,30+4*i,2,i%2 ? '#86576c' : light);
  for (const x of [6,18,33,182,200,212]) tree(x,98,clinic ? '#194557' : '#4a4158',clinic ? '#53a290' : '#d58c5b');
  for (let i=0;i<14;i++) box(i*17,119,10,1,'#ac7b82');
  for (let x=0;x<216;x+=2) box(x,127+noise(x)*4,2,20,ink);
}

function vehicle({box,circle},t,clinic) {
  const u = frac(t/11 + .31);
  const x = round(u<.37 ? -55+139*sin(u/.37*PI/2) : u<.62 ? 84 : 84+142*(1-cos((u-.62)/.38*PI/2)));
  const body = clinic ? '#ebedff' : gold;
  box(x,99,39,16,body);
  box(x+2,98,35,1,cream);
  box(x+37,105,9,10,body);
  box(x,110,46,2,clinic ? '#df415c' : '#9c5252');
  box(x-1,114,49,2,ink);
  box(x+44,107,2,2,cream);
  if (clinic) {
    box(x+9,101,4,8,'#df415c');
    box(x+7,103,8,4,'#df415c');
    box(x+27,96,7,3,sin(t*4)>0 ? '#ffa0a0' : '#ba4351');
    box(x+30,101,8,7,'#374673');
  } else {
    for (let i=0;i<6;i++) box(x+2+6*i,101,5,6,ink);
    for (let j=0;j<13;j++) box(108+j,14+sin(t*4-j*.36)*1.5,1,6,'#ff8353');
  }
  for (const k of [9,36]) {
    circle(x+k,115,4,ink);
    circle(x+k,115,2,'#afa4be');
    box(x+k,115,1,1,ink);
  }
}

function grid(b) {
  const {box,circle,hills,cloud} = b;
  b.sky('#413871','#ffc181');
  circle(156,54,19,'#ffdc9b');
  cloud(39,37,'#c8809a');
  cloud(177,66,'#e79885');
  hills(78,'#a66587',2);
  hills(92,'#654370',4);
  hills(111,'#2c2654',1);
  for (let i=0; i<62; i++) box(noise(i)*216,101+noise(i+30)*14,2,1,gold);
  hills(124,ink,5);
}

function turbines({box,line,circle},t) {
  for (const [x,y,r] of [[37,72,19],[154,77,15],[92,54,32]]) {
    box(x-1,y,3,123-y,'#ffe4bd');
    box(x+1,y,1,122-y,'#a56985');
    for (let i=0;i<3;i++) {
      const angle = i*PI*2/3+t*(.9+x*.004);
      const dx = cos(angle)*r, dy = sin(angle)*r;
      line(x,y,dx,dy,cream,2);
      line(x,y,dx*.63,dy*.63,'#ffdfb3',3);
    }
    circle(x,y,3,'#db6c68');
    circle(x,y,1,cream);
  }
  for (let x=0;x<=216;x+=2) {
    box(x,111+sin(x*.1-t*2)*3+cos(x*.24)*1.8,2,1,'#9df7e0');
  }
}

function archive({box,circle,sky}) {
  sky('#151236','#473570');
  for (const x of [10,46,138,174]) {
    box(x,18,32,103,ink);
    box(x,18,1,103,'#79659f');
    for (let j=0;j<9;j++) {
      const y = 21+11*j;
      box(x+2,y,28,9,'#343360');
      box(x+2,y,28,1,'#61568b');
      for (let k=0;k<6;k++) box(x+5+k*2,y+3,1,4,ink);
      box(x+20,y+4,2,2,peach);
    }
  }
  box(0,121,216,24,'#171337');
  for (let i=0;i<14;i++) box(0,122+i*2,216,1,'#2b2151');
  circle(108,72,40,'#393261');
  circle(108,72,38,ink);
}

function diskette({box},t) {
  for (const x of [10,46,138,174]) {
    for (let j=0;j<9;j++) if (sin(j*7+x+t*3)>.05) box(x+25,25+11*j,2,2,'#76efcd');
  }
  const y = round(48+sin(t*2)*2);
  box(85,y,44,46,'#6552c0');
  box(85,y,42,44,'#908bff');
  box(91,y,29,16,'#d6deef');
  box(111,y,5,13,'#3b3773');
  box(91,y+22,32,22,'#fbdaaf');
  box(91,y+22,32,5,'#e47161');
  for (let i=0;i<3;i++) box(95,y+30+4*i,22,1,'#a56985');
  for (let i=0;i<6;i++) box(80+i*10,104,7,3,i<round(6*frac(t*.33))?'#77f0d8':'#6359af');
}

function telecom(b) {
  b.sky('#201d52','#8c679b');
  b.hills(90,'#67528b',2);
  b.city(113);
  b.hills(120,ink,5);
  for (const x of [45,174]) {
    b.line(x,53,-10,60,ink,2);
    b.line(x,53,10,60,ink,2);
    for (let j=0;j<5;j++) {
      b.line(x-2*j,60+j*10,4*j+2,10,ink);
      b.line(x+2*j,60+j*10,-4*j-2,10,ink);
    }
    b.box(x,43,2,15,ink);
  }
}

function bot({box,circle},t) {
  const y = 56+round(3*sin(t*2));
  for (const x of [46,175]) {
    circle(x,43,2,peach);
    for (let i=0;i<3;i++) {
      const r = 6+i*5;
      for (let j=-7;j<8;j++) {
        const a = j*.1;
        for (const d of [1,-1]) box(x+d*r*cos(a),43+r*sin(a),1,2,i<=floor(frac(t*.5)*4)?cream:'#766aab');
      }
    }
  }
  box(86,y+33,44,10,'#827ac4');
  box(99,y+32,18,5,'#49417f');
  box(76,y+9,64,17,'#ed846a');
  box(80,y+3,56,27,'#ada7dc');
  box(83,y,50,32,'#f7e8d3');
  box(86,y+5,44,21,'#1c2147');
  const blink = frac(t*.27)>.94;
  for (const x of [95,116]) box(x,y+10,5,blink?1:7,'#88fee1');
  box(105,y+20,7,1,cream);
  const side = floor(t/3)%2 ? 8 : 0;
  box(93+side,23,29,16,'#abf1d3');
  box(96+side,39,5,3,'#abf1d3');
  for (let k=0;k<3;k++) box(99+side+7*k,29+sin(t*5+k)*2,3,3,ink);
}

function weather(b) {
  b.sky('#282658','#7e90bb');
  b.circle(141,40,19,'#ffd977');
  b.hills(88,'#536493',3);
  b.city(110);
  b.hills(116,'#243358',0);
  b.tree(36,118,ink,'#5c7792');
  b.tree(183,124,ink,'#5c7792');
  b.box(0,124,216,20,ink);
}

function shower({box,circle,cloud},t) {
  const x = 94+14*sin(t*.72);
  for (let i=0;i<40;i++) {
    const y = frac(t*1.4+noise(i));
    box(x-29+noise(i+47)*70-y*8,63+y*56,1,3,'#a4dcfa');
  }
  cloud(19+sin(t)*7,42,'#918abd');
  cloud(164+cos(t*.5)*10,70,'#918abd');
  circle(x-14,53,14,'#c6bfeb');
  circle(x+4,46,21,'#fff2df');
  circle(x+25,53,14,'#dedbf6');
  box(x-22,52,54,14,'#dedbf6');
  box(x-28,63,64,4,'#acaedb');
  for (let i=0;i<9;i++) box(49+i*14,117+noise(i)*6,3+round(sin(i+t*3)*2),1,'#838dc0');
}

const scenes = {
  schoolix: [b => campus(b,false), (b,t) => vehicle(b,t,false)],
  medibill: [b => campus(b,true), (b,t) => vehicle(b,t,true)],
  gridsignal: [grid, turbines],
  'supabase-backup-manager': [archive, diskette],
  telcobot: [telecom, bot],
  weather: [weather, shower],
};

export function illustration(canvas) {
  const [paint, animate] = scenes[canvas.parentElement.id];
  const background = document.createElement('canvas');
  background.width = canvas.width;
  background.height = canvas.height;
  paint(brush(background.getContext('2d')));
  const ctx = canvas.getContext('2d');
  const drawing = brush(ctx);
  // Break the outline into stepped corners like the portfolio buttons.
  ctx.beginPath();
  ctx.rect(0,20,216,104);
  ctx.rect(6,12,204,120);
  ctx.rect(16,0,184,144);
  ctx.clip();
  return time => {
    ctx.drawImage(background,0,0);
    animate(drawing,time);
  };
}
