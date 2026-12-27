'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasMouse = matchMedia('(pointer: fine)').matches;

$('#year').textContent = new Date().getFullYear();

/* Header style, progress bar and active menu link */
const header = $('.header');
const progress = $('.progress');
const navLinks = $$('.nav a[href^="#"]:not([href="#"])');
const sections = navLinks.map(link => $(link.getAttribute('href')))
  .sort((a, b) => a.offsetTop - b.offsetTop);

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('scrolled', scrollY > 30);
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

  let current = sections.filter(s => s.getBoundingClientRect().top < innerHeight * 0.4).pop() || sections[0];
  if (scrollY >= max - 2) current = sections.at(-1);
  navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${current.id}`));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile menu */
const menuButton = $('.menu-btn');
const nav = $('.nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Count-up numbers */
function countUp(el) {
  const end = Number(el.dataset.count);
  const start = performance.now();
  (function frame(now) {
    const t = Math.min(Math.max((now - start) / 1400, 0), 1);
    el.textContent = Math.round(end * (1 - (1 - t) ** 3)) + el.dataset.suffix;
    if (t < 1) requestAnimationFrame(frame);
  })(start);
}

/* Reveal elements when they enter the screen */
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  $$('.cards .reveal, .projects .reveal').forEach(el => {
    el.style.setProperty('--delay', `${[...el.parentElement.children].indexOf(el) % 4 * 0.1}s`);
  });
  const observer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach(({ target }) => {
      target.classList.add('visible');
      if (!reducedMotion) $$('[data-count]', target).forEach(countUp);
      observer.unobserve(target);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => observer.observe(el));
}

/* Portfolio filter */
const filterButtons = $$('.filters button');
const projects = $$('.project');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const { filter } = button.dataset;
  filterButtons.forEach(b => {
    b.classList.toggle('active', b === button);
    b.setAttribute('aria-pressed', String(b === button));
  });
  projects.forEach(project => {
    project.hidden = filter !== 'all' && project.dataset.category !== filter;
    project.classList.remove('pop');
    project.style.setProperty('--delay', '0s');
    if (!project.hidden) {
      project.classList.add('visible');
      void project.offsetWidth; // restart the animation
      project.classList.add('pop');
    }
  });
  onScroll();
}));

/* Testimonial slider */
const quotes = $$('.quote');
const dots = $('.dots');
let index = 0;
let timer;
function showQuote(next) {
  index = next % quotes.length;
  quotes.forEach((q, i) => q.classList.toggle('active', i === index));
  [...dots.children].forEach((d, i) => d.classList.toggle('active', i === index));
}
const stop = () => clearInterval(timer);
const play = () => {
  stop();
  if (!reducedMotion) timer = setInterval(() => showQuote(index + 1), 5000);
};
quotes.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
  dot.addEventListener('click', () => { showQuote(i); play(); });
  dots.append(dot);
});
const slider = $('.testimonial');
slider.addEventListener('mouseenter', stop);
slider.addEventListener('mouseleave', play);
slider.addEventListener('focusin', stop);
slider.addEventListener('focusout', play);
showQuote(0);
play();

/* Mouse effects (desktop only) */
if (hasMouse && !reducedMotion) {
  const hero = $('.hero');
  const art = $('.hero-art img');
  hero.addEventListener('pointermove', e => {
    art.style.setProperty('--x', `${(e.clientX / innerWidth - 0.5) * -20}px`);
    art.style.setProperty('--y', `${(e.clientY / innerHeight - 0.5) * -10}px`);
  });

  $$('.card').forEach(card => card.addEventListener('pointermove', e => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - box.left}px`);
    card.style.setProperty('--my', `${e.clientY - box.top}px`);
  }));

  $$('.magnetic').forEach(button => {
    button.addEventListener('pointermove', e => {
      const box = button.getBoundingClientRect();
      const x = (e.clientX - box.left - box.width / 2) * 0.15;
      const y = (e.clientY - box.top - box.height / 2) * 0.25;
      button.style.translate = `${x}px ${y}px`;
    });
    button.addEventListener('pointerleave', () => { button.style.translate = ''; });
  });
}
