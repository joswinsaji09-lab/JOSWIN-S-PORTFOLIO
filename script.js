// Joswin Saji – portfolio interactions
const finePointer = window.matchMedia('(pointer: fine)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
document.getElementById('yr').textContent = new Date().getFullYear();

/* ---------- 1. cursor: dot, trailing ring and spotlight ---------- */
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mx = innerWidth / 2, my = innerHeight / 3, rx = mx, ry = my;

window.addEventListener('pointermove', (e) => {
  mx = e.clientX; my = e.clientY;
  root.style.setProperty('--mx', mx + 'px');
  root.style.setProperty('--my', my + 'px');
  if (finePointer) {
    document.body.classList.add('has-cursor');
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  }
});
document.addEventListener('pointerleave', () => document.body.classList.remove('has-cursor'));

function ringLoop() {
  rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;   // the ring follows with a little delay
  ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
  requestAnimationFrame(ringLoop);
}
if (finePointer) ringLoop();

document.querySelectorAll('a, button, .tilt').forEach((el) => {
  el.addEventListener('pointerenter', () => ring.classList.add('hover'));
  el.addEventListener('pointerleave', () => ring.classList.remove('hover'));
});

/* ---------- 2. 3D tilt + glare on cards ---------- */
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.tilt').forEach((el) => {
    const max = Number(el.dataset.tilt || 10);
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) scale(1.02)`;
      el.style.setProperty('--gx', x * 100 + '%');
      el.style.setProperty('--gy', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------- 3. magnetic buttons ---------- */
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------- 4. hero chips float away from the cursor (parallax) ---------- */
const chips = document.querySelectorAll('.chip');
if (!reduceMotion) {
  window.addEventListener('pointermove', (e) => {
    const cx = e.clientX / innerWidth - 0.5, cy = e.clientY / innerHeight - 0.5;
    chips.forEach((c) => {
      const d = Number(c.dataset.depth);
      c.style.transform = `translate(${cx * d}px, ${cy * d}px)`;
    });
  });
}

/* ---------- 5. dot grid that lights up near the cursor ---------- */
const cv = document.getElementById('dots');
const ctx = cv.getContext('2d');
const GAP = 34;
function sizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function drawDots() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (let x = GAP / 2; x < innerWidth; x += GAP) {
    for (let y = GAP / 2; y < innerHeight; y += GAP) {
      const d = Math.hypot(x - rx, y - ry);
      const near = Math.max(0, 1 - d / 180);
      // dots near the cursor grow, brighten and lean towards it
      const px = x + (rx - x) * near * 0.12, py = y + (ry - y) * near * 0.12;
      ctx.fillStyle = near > 0 ? `rgba(236,72,153,${0.12 + near * 0.7})` : 'rgba(255,255,255,0.07)';
      ctx.beginPath(); ctx.arc(px, py, 1.2 + near * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (finePointer && !reduceMotion) requestAnimationFrame(drawDots);
}
sizeCanvas(); drawDots();
window.addEventListener('resize', () => { sizeCanvas(); if (!finePointer || reduceMotion) drawDots(); });

/* ---------- 6. typing roles ---------- */
const roles = ['AI & Data Science student', 'Game builder', 'Web developer in the making', 'Team leader', 'Curious problem solver'];
const typed = document.getElementById('typed');
let ri = 0, ci = 0, del = false;
function type() {
  const word = roles[ri];
  typed.textContent = word.slice(0, ci);
  if (!del && ci < word.length) ci++;
  else if (del && ci > 0) ci--;
  else if (!del) { del = true; return setTimeout(type, 1600); }
  else { del = false; ri = (ri + 1) % roles.length; }
  setTimeout(type, del ? 45 : 85);
}
if (reduceMotion) typed.textContent = roles[0]; else type();

/* ---------- 7. reveal on scroll + count-up numbers ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    const num = en.target.querySelector('[data-count]');
    if (num && !num.dataset.done) {
      num.dataset.done = 1;
      const end = Number(num.dataset.count); let n = 0;
      const step = () => { num.textContent = ++n; if (n < end) setTimeout(step, 120); };
      step();
    }
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 0.08 + 's';
  io.observe(el);
});

/* ---------- 9. project screenshot gallery + lightbox ---------- */
document.querySelectorAll('.project').forEach((p) => {
  const main = p.querySelector('.main-shot');
  p.querySelectorAll('.thumbs button').forEach((b) => {
    b.addEventListener('click', () => {
      p.querySelectorAll('.thumbs button').forEach((x) => x.classList.toggle('on', x === b));
      main.classList.add('fading');
      setTimeout(() => {
        main.src = b.dataset.src;
        main.alt = b.getAttribute('aria-label');
        main.classList.remove('fading');
      }, 200);
    });
  });
});
const lb = document.getElementById('lightbox');
document.querySelectorAll('.main-shot').forEach((img) => {
  img.addEventListener('click', () => { lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; lb.hidden = false; });
});
lb.addEventListener('click', () => { lb.hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });

/* ---------- 12. copy Gmail address ---------- */
const copyBtn = document.getElementById('copyMail');
copyBtn.addEventListener('click', async () => {
  const addr = document.getElementById('mailAddr').textContent;
  try { await navigator.clipboard.writeText(addr); copyBtn.textContent = 'Copied ✓'; }
  catch (e) { const r = document.createRange(); r.selectNodeContents(document.getElementById('mailAddr')); getSelection().removeAllRanges(); getSelection().addRange(r); copyBtn.textContent = 'Selected'; }
  setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
});

/* ---------- 13. section tabs, like my first portfolio ---------- */
const tabs = document.getElementById('mainNav');
const ink = tabs.querySelector('.tab-ink');
const pages = [...document.querySelectorAll('.page')];
function moveInk(a) {
  ink.style.left = a.offsetLeft + 'px';
  ink.style.width = a.offsetWidth + 'px';
}
function showPage(id, scroll = true) {
  const page = document.getElementById(id);
  if (!page || !page.classList.contains('page')) return;
  pages.forEach((p) => p.classList.toggle('show', p === page));
  tabs.querySelectorAll('a').forEach((a) => {
    const on = a.dataset.page === id;
    a.classList.toggle('active', on);
    if (on) { a.setAttribute('aria-current', 'page'); moveInk(a); }
    else a.removeAttribute('aria-current');
  });
  page.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  if (scroll) page.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (scroll) history.replaceState(null, '', '#' + id);
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    if (document.getElementById(id)?.classList.contains('page')) { e.preventDefault(); showPage(id); }
  });
});
window.addEventListener('resize', () => { const a = tabs.querySelector('a.active'); if (a) moveInk(a); });
const startId = location.hash.slice(1);
showPage(pages.some((p) => p.id === startId) ? startId : 'about', false);

/* ---------- 14. floating nav: hover pill + shrink on scroll ---------- */
const hov = tabs.querySelector('.tab-hover');
tabs.querySelectorAll('a').forEach((a) => a.addEventListener('pointerenter', () => {
  hov.style.left = a.offsetLeft + 'px'; hov.style.width = a.offsetWidth + 'px';
}));
const navWrap = document.querySelector('.nav-wrap');
window.addEventListener('scroll', () => navWrap.classList.toggle('small', scrollY > 60), { passive: true });
window.addEventListener('load', () => { const a = tabs.querySelector('a.active'); if (a) moveInk(a); });
