import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { connectGridFeed } from './grid-feed.js';

const view = new URLSearchParams(window.location.search).get('view');

if (view === 'resume') {
  window.location.replace('/resume.html');
} else {
  gsap.registerPlugin(ScrollTrigger);
  const gridFeed = connectGridFeed();
  setupProjectLinks();
  setupMotion();
  loadDataModel(gridFeed);
}

function loadDataModel(renderReadings) {
  const field = document.querySelector('.field-image');
  const visible = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    visible.disconnect();

    import('./data-model.js').then(({ mountDataModel }) => {
      const updateChart = mountDataModel(field);
      if (updateChart) renderReadings(updateChart);
    }).catch(() => {
      // The measured readings also render as a regular chart.
    });
  }, { rootMargin: '80px' });
  visible.observe(field);
}

function setupProjectLinks() {
  const gridDetails = document.querySelector('#grid-details');

  function openDetails() {
    if (window.location.hash === '#grid-details') gridDetails.open = true;
  }

  openDetails();
  window.addEventListener('hashchange', openDetails);

  // Native summary toggling leaves the link usable when scripts are disabled.
  document.querySelector('.grid-art').addEventListener('click', () => {
    gridDetails.open = true;
  });
}

function setupMotion() {
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const heading = document.querySelector('.hero h1');
    gsap.from(heading, { y: 17, opacity: 0.7, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' });

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        gsap.fromTo(target, { y: 15, opacity: 0.79 }, {
          y: 0,
          opacity: 1,
          duration: 0.46,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
    }, { threshold: 0.13 });

    document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  });

  media.add('(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);

    const field = document.querySelector('.field-image');
    const visual = field.querySelector('.field-visual');
    gsap.fromTo(visual, { scale: 1 }, {
      scale: 1.1,
      ease: 'none',
      scrollTrigger: {
        trigger: field,
        start: 'top top+=64',
        end: 'bottom top+=64',
        scrub: 0.5,
      },
    });

    const imageX = gsap.quickTo(visual, 'x', { duration: 0.38, ease: 'power3.out' });
    const imageY = gsap.quickTo(visual, 'y', { duration: 0.38, ease: 'power3.out' });

    function moveImage(event) {
      if (event.pointerType !== 'mouse' || field.hasAttribute('data-model-ready')) return;
      const bounds = field.getBoundingClientRect();
      imageX((0.5 - (event.clientX - bounds.left) / bounds.width) * 14);
      imageY((0.5 - (event.clientY - bounds.top) / bounds.height) * 14);
    }

    function resetImage() {
      imageX(0);
      imageY(0);
    }

    field.addEventListener('pointermove', moveImage);
    field.addEventListener('pointerleave', resetImage);
    const cleanPointer = setupPointer();

    return () => {
      lenis.destroy();
      field.removeEventListener('pointermove', moveImage);
      field.removeEventListener('pointerleave', resetImage);
      cleanPointer();
    };
  });
}

function setupPointer() {
  const pointer = document.querySelector('.field-pointer');
  const moveX = gsap.quickTo(pointer, 'x', { duration: 0.19, ease: 'power3.out' });
  const moveY = gsap.quickTo(pointer, 'y', { duration: 0.19, ease: 'power3.out' });

  function hide() {
    document.body.classList.remove('pointer-active');
    delete pointer.dataset.mode;
    delete pointer.dataset.press;
  }

  function move(event) {
    const target = event.target instanceof Element ? event.target.closest('[data-pointer]') : null;
    if (!target || event.pointerType !== 'mouse') {
      hide();
      return;
    }

    if (!pointer.dataset.mode) {
      moveX(event.clientX, event.clientX);
      moveY(event.clientY, event.clientY);
    }

    pointer.dataset.mode = target.dataset.pointer;
    document.body.classList.add('pointer-active');
    moveX(event.clientX);
    moveY(event.clientY);
  }

  function press(event) {
    if (event.pointerType === 'mouse' && pointer.dataset.mode) pointer.dataset.press = '';
  }

  function release() {
    delete pointer.dataset.press;
  }

  function keyboard(event) {
    if (event.key === 'Tab') hide();
  }

  document.addEventListener('pointermove', move);
  document.addEventListener('pointerdown', press);
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', hide);
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('keydown', keyboard);

  return () => {
    hide();
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerdown', press);
    document.removeEventListener('pointerup', release);
    document.removeEventListener('pointercancel', hide);
    document.documentElement.removeEventListener('pointerleave', hide);
    window.removeEventListener('scroll', hide);
    window.removeEventListener('keydown', keyboard);
  };
}
