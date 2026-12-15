import { useEffect, useRef } from 'react';

export default function SignalPointer({ siteRef }) {
  const cursorRef = useRef(null);

  useEffect(() => {
    const site = siteRef.current;
    const cursor = cursorRef.current;
    const label = cursor.querySelector('span');
    const canUsePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let activeTarget = null;
    const next = { x: 0, y: 0 };
    const position = { x: 0, y: 0 };

    function animate() {
      frame = 0;
      position.x += (next.x - position.x) * 0.32;
      position.y += (next.y - position.y) * 0.32;
      cursor.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
      if (Math.abs(next.x - position.x) + Math.abs(next.y - position.y) > 0.25) {
        frame = window.requestAnimationFrame(animate);
      }
    }

    function hide() {
      if (!activeTarget) return;
      activeTarget = null;
      delete site.dataset.pointerActive;
      delete cursor.dataset.visible;
      delete cursor.dataset.pressed;
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    function move(event) {
      if (!canUsePointer.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) {
        hide();
        return;
      }
      const target = event.target.closest('[data-signal-cursor]');
      if (!target) {
        hide();
        return;
      }

      next.x = event.clientX;
      next.y = event.clientY;
      if (activeTarget !== target) {
        const wasActive = activeTarget !== null;
        activeTarget = target;
        label.textContent = target.dataset.signalCursor;
        cursor.dataset.mode = target.dataset.cursorMode || 'inspect';
        cursor.dataset.visible = 'true';
        site.dataset.pointerActive = 'true';
        if (!wasActive) {
          position.x = next.x;
          position.y = next.y;
        }
      }
      cursor.dataset.reverse = event.clientX > window.innerWidth - 155 ? 'true' : 'false';
      if (!frame) frame = window.requestAnimationFrame(animate);
    }

    function resetOnKeyboard(event) {
      if (event.key === 'Tab') hide();
    }

    function press(event) {
      if (activeTarget && event.pointerType === 'mouse') cursor.dataset.pressed = 'true';
    }

    function release() {
      delete cursor.dataset.pressed;
    }

    site.addEventListener('pointermove', move);
    site.addEventListener('pointerdown', press);
    site.addEventListener('pointerleave', hide);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('blur', hide);
    window.addEventListener('keydown', resetOnKeyboard);
    canUsePointer.addEventListener('change', hide);

    return () => {
      hide();
      site.removeEventListener('pointermove', move);
      site.removeEventListener('pointerdown', press);
      site.removeEventListener('pointerleave', hide);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('scroll', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('keydown', resetOnKeyboard);
      canUsePointer.removeEventListener('change', hide);
    };
  }, [siteRef]);

  return <div className="signal-pointer" ref={cursorRef} aria-hidden="true"><i /><span /></div>;
}
