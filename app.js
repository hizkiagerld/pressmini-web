// Decorative contours stay separate from the empty app assets.
const waves = document.querySelector('#contours');
for (let i = 0; i < 44; i++) {
  const t = i / 43;
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  curve.setAttribute('d', `
    M -10 ${125 + 340*t}
    C 190 ${15 + 490*t}, 260 ${470 - 320*t}, 550 ${400 + 40*t}
    C 710 ${360 + 110*t}, 740 ${330 + 160*t}, 900 ${405 + 40*t}
    C 1190 ${540 - 360*t}, 1250 ${35 + 550*t}, 1450 ${80 + 350*t}`);
  curve.setAttribute('opacity', 0.4 - 0.23*t);
  waves.append(curve);
}

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', event => {
  setMenu(!nav.classList.contains('open'));
  if (event.detail === 0 && nav.classList.contains('open')) nav.querySelector('a').focus();
});
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget) && event.relatedTarget !== menu) setMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
const links = [...document.querySelectorAll('.bar a')];
const sections = links.map(link => document.querySelector(link.hash));
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * 0.5);
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
new ResizeObserver(highlightSection).observe(document.body);
highlightSection();

const tour = document.querySelector('#walkthrough');
const slides = [...tour.querySelectorAll('figure')];
const dots = tour.querySelector('.dots');
let currentSlide = 0;
const selectors = slides.map((slide, index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', slide.querySelector('figcaption span').textContent);
  button.addEventListener('click', () => showSlide(index));
  dots.append(button);
  return button;
});

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== currentSlide;
    if (slide.hidden) selectors[i].removeAttribute('aria-current');
    else selectors[i].setAttribute('aria-current', 'step');
  });
}
showSlide(0);
tour.querySelector('.prev').onclick = () => showSlide(currentSlide - 1);
tour.querySelector('.next').onclick = () => showSlide(currentSlide + 1);
tour.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showSlide(currentSlide + (event.key === 'ArrowRight' ? 1 : -1));
  if (dots.contains(event.target)) selectors[currentSlide].focus();
});
const screens = tour.querySelector('.slides');
let start;
screens.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
screens.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(44, Math.abs(dy))) showSlide(currentSlide + (dx < 0 ? 1 : -1));
  start = null;
});

const preview = document.querySelector('.feature-preview span');
const features = document.querySelectorAll('.choices details');
features.forEach(feature => {
  feature.addEventListener('toggle', () => {
    if (!feature.open) {
      if (!document.querySelector('.choices details[open]')) preview.textContent = 'Screenshot';
      return;
    }
    features.forEach(other => { if (other !== feature) other.open = false; });
    preview.textContent = feature.querySelector('summary').textContent;
  });
});

const dialog = document.querySelector('dialog');
document.querySelector('[data-download]').addEventListener('click', () => dialog.showModal());
dialog.addEventListener('click', event => {
  if (event.target === dialog && !dialog.matches(':hover')) dialog.close();
});
