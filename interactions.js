export function setupExtras(reduced) {
  const cat = document.querySelector('.cat');
  const purr = document.querySelector('.purr');
  const copy = document.querySelector('.copy');
  const email = document.querySelector('.email');
  const buddy = document.querySelector('.companion');
  const canHover = matchMedia('(pointer:fine) and (hover:hover)');
  const stopped = () => reduced.matches || document.body.classList.contains('paused');
  let hidePurr, pets = 0, resetCopy;

  cat.hidden = false;
  cat.addEventListener('click', () => {
    clearTimeout(hidePurr);
    purr.textContent = ['Prrrr…', 'Meow!', 'SELECT nap()', 'Zzz…'][pets++ % 4];
    hidePurr = setTimeout(() => { purr.textContent = ''; }, 2200);
  });

  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      clearTimeout(resetCopy);
      try {
        await navigator.clipboard.writeText(email.textContent);
        copy.textContent = 'Copied!';
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(email);
        copy.textContent = 'Email selected';
      }
      resetCopy = setTimeout(() => { copy.textContent = 'Copy email'; }, 2200);
    });
  }

  // The native pointer stays at the hot spot. A tiny winged companion
  // catches up independently and perches above interactive targets.
  function vanish() { buddy.classList.remove('flying'); }
  window.addEventListener('blur',vanish);
  window.addEventListener('scroll',vanish,{ passive: true });
  document.addEventListener('pointerleave',vanish);
  document.addEventListener('keydown',vanish);
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !canHover.matches || stopped() || e.buttons) return vanish();
    const link = e.target.closest('a, button, summary');
    if (!link && e.target.closest('h2, h3, p, dl')) return vanish();
    const x = e.clientX + (e.clientX > innerWidth-48 ? -28 : 26);
    const y = e.clientY + (e.clientY < 46 ? 28 : link ? -26 : -15);
    buddy.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    buddy.classList.toggle('perched',Boolean(link));
    buddy.classList.add('flying');
  });
  document.addEventListener('pointerdown', e => {
    if (stopped() || e.button!==0) return;
    if (!e.target.closest('a,button,summary') && e.target.closest('.opening')) return;
    for (let i=0; i<8; i++) {
      const spark = document.createElement('i');
      spark.className = 'sparkle';
      spark.setAttribute('aria-hidden','true');
      spark.style.left = e.clientX+'px';
      spark.style.top = e.clientY+'px';
      document.body.append(spark);
      const x = Math.sin(i*Math.PI/4)*32, y = Math.cos(i*Math.PI/4)*32;
      const animation = spark.animate([
        {transform:'scale(1.4)'},
        {transform:'translate('+x+'px,'+y+'px) scale(0)'}
      ], {duration:420, easing:'steps(9)'});
      animation.onfinish = () => spark.remove();
    }
  });
}
