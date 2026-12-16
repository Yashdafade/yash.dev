const { floor, sin, cos, round } = Math;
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

function paint(ctx) {
  return (x,y,w,h,color) => {
    ctx.fillStyle = color;
    ctx.fillRect(round(x),round(y),round(w),round(h));
  };
}

// Paint the distant valley once per size. The running lights and train
// are drawn over it on the shared clock.
function valleyLayer(canvas) {
  const {width:w, height:h} = canvas;
  const rect = paint(canvas.getContext('2d'));
  const rail = round(.79*h);
  const moon = round(h*.091);
  for (let i = -moon; i <= moon; i++) {
    const dx = round(Math.sqrt(moon*moon-i*i));
    rect(.72*w-dx,.34*h+i,dx*2,1,'#ffe1b4');
  }
  for (let row=0; row<3; row++) {
    const color = ['#745482','#4d3e72','#262352'][row];
    for (let x=0; x<w; x+=2) {
      const ridge = .42 + .105*row + .07*cos(x*.028 + row*2) + .015*sin(x*.123) + .008*sample(x);
      rect(x, ridge*h, 2, h, color);
    }
  }
  for (let i=0; i<w/3; i++) {
    const x = i*3, y = (.55+sample(i)*.22)*h;
    rect(x,y,4,h,'#28234e');
    rect(x,y,1,1,i%3 ? '#fcaa7c' : '#a780be');
  }
  rect(0,rail,w,h,'#141331');
  rect(0,rail,w,1,'#ffb77f');
  rect(0,rail+2,w,1,'#534170');
  for (let i=0; i<w; i+=6) rect(i,rail+3,3,2,'#3b315b');
  for (let j=0; j<3; j++) {
    const x = round(w*(j+.5)/3);
    rect(x-1,rail-31,2,31,'#191435');
    rect(x-3,rail-34,6,10,'#171536');
    rect(x-4,rail-35,8,1,'#c78480');
    rect(x-1,rail-32,2,2,'#ef9068');
  }
  for (let i=0; i<w; i++) {
    const top = rail+8+sample(i)*5+sin(i*.1)*3;
    rect(i,top,1,h,'#0f0c2b');
    if (i%7===0) rect(i,top,1,1,'#8a597d');
  }
}

function drawTrain(rect, x, rail, width) {
  const length = Math.min(44, floor(width/10));
  const y = rail-17;
  const shadow = '#1b1637';
  for (let i=-1; i<2; i++) {
    const start = x+i*length-floor(length/2);
    const size = length-1;
    rect(start-1,y+2,size+2,12,shadow);
    rect(start+1,y,size-2,2,'#ffbc87');
    rect(start,y+2,size,11,'#ca495b');
    rect(start,y+3,size,6,'#462a52');
    rect(start,y+9,size,1,'#ffd67d');
    rect(start,y+12,size,1,'#7b3453');
    for (let k = 2; k < size-2; k+=5) {
      rect(start+k,y+4,3,4,'#ffd183');
      rect(start+k,y+4,3,1,'#ff9866');
    }
    if (size>21) {
      rect(start+size-8,y+2,6,11,'#8b405b');
      rect(start+size-7,y+3,4,5,'#ffca80');
      rect(start+size-5,y+3,1,10,'#63294d');
    }
    for (const wheel of [2,size-5]) {
      rect(start+wheel,y+14,4,3,shadow);
      rect(start+wheel+1,y+14,2,2,'#795473');
    }
    if (i===1) {
      rect(start+size-1,y+9,2,2,'#fff5b1');
      for (let n=0; n<6; n++) rect(start+size+1+n*3,y+9-floor(n/2),3,2+n,'#ffcd7328');
    }
  }
}

export function crossing(canvas, reduced) {
  const background = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const rect = paint(ctx);
  const stations = document.querySelector('.stations');
  const buttons = [...stations.children];
  const cards = [...document.querySelectorAll('.stops article')];
  const next = document.querySelector('.next');
  let target = 0, from = 0, position = 0, start = 0, now = 0;

  function draw(t) {
    now = t;
    const w = canvas.width, h = canvas.height;
    if (w !== background.width || h !== background.height) {
      background.width = w;
      background.height = h;
      valleyLayer(background);
    }
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(background,0,0);
    for (let i=0; i<w*.18; i++) {
      const x = sample(i)*w, y = sample(i+185)*h*.34;
      rect(x,y,1,1,'#f6c8c1');
      if (sin(i+t*2)>.95) {
        rect(x-1,y,3,1,'#ffdfa6');
        rect(x,y-1,1,3,'#ffdfa6');
      }
    }
    const rail = round(h*.79);
    const progress = Math.min(1, (t-start)/1.15);
    const instant = reduced.matches || document.body.classList.contains('paused');
    position = instant ? target : from + (target-from) * (1-cos(progress*Math.PI))/2;
    if (instant) from = target;
    const signal = round((target+.5)*w/3);
    rect(signal-1,rail-32,2,2,'#85ffb5');
    rect(signal-2,rail-33,4,4,'#92ffbd55');
    drawTrain(rect, round(w*(position+.5)/3), rail, w);
    for (let i=0; i<w/9; i++) {
      const x = sample(i)*w+4*sin(i+t), y = rail+9 + sin(t*.8+i)*5;
      if (cos(i+t)>.1) rect(x,y,1,1,'#ffcb78');
    }
  }
  function choose(index) {
    from = position;
    target = index;
    start = now;
    cards.forEach((card,i) => {
      card.hidden = i!==target;
      buttons[i].setAttribute('aria-pressed',String(i===target));
    });
    next.firstChild.textContent = ['Match user ', 'Restore order ', 'Start again '][index];
    next.lastElementChild.textContent = index===2 ? '↺' : '→';
    draw(now);
  }
  draw.arrive = t => {
    if (target !== 0) return;
    start = t;
    from = -.98;
  };
  choose(0);
  buttons.forEach((button,i)=> button.addEventListener('click',()=>choose(i)));
  next.addEventListener('click',()=>choose((target+1)%3));
  stations.hidden = next.hidden = false;
  return draw;
}
