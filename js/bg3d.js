// 3D field of coding and testing symbols behind the page
const canvas = document.createElement('canvas');
canvas.id = 'bg';
canvas.setAttribute('aria-hidden', 'true');
document.body.prepend(canvas);
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Edit this list to change the symbols
const symbols = ['</>', '{ }', '( ) =>', '✓', '✓ PASS', '#', ';', '&&', 'test()', 'npm test', '🐞', '[ ]'];
const DEPTH = 1200;
let w, h, mx = 0, my = 0, drift = 0;

function resize() {
  const d = Math.min(devicePixelRatio, 2);
  w = innerWidth; h = innerHeight;
  canvas.width = w * d; canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
resize();
const items = Array.from({ length: innerWidth < 700 ? 45 : 90 }, (_, i) => ({
  x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2,
  z: Math.random() * DEPTH, s: symbols[i % symbols.length]
}));

function draw() {
  ctx.clearRect(0, 0, w, h);
  const color = getComputedStyle(document.documentElement).getPropertyValue('--accent');
  if (!still) drift += .6;
  items.sort((a, b) => depth(b) - depth(a));
  for (const p of items) {
    const z = depth(p), k = 400 / (z + 100);
    const x = w / 2 + (p.x * w * .6 + mx * 40) * k;
    const y = h / 2 + (p.y * h * .6 + my * 40) * k;
    ctx.globalAlpha = Math.max(0, 1 - z / DEPTH) * .35;
    ctx.fillStyle = color;
    ctx.font = `600 ${Math.min(18 * k, 56)}px monospace`;
    ctx.fillText(p.s, x, y);
  }
  requestAnimationFrame(draw);
}
// Scrolling moves the camera forward through the symbols
function depth(p) {
  return (((p.z - drift - scrollY * 1.2) % DEPTH) + DEPTH) % DEPTH;
}
addEventListener('resize', resize);
addEventListener('pointermove', e => { if (!still) { mx = e.clientX / w - .5; my = e.clientY / h - .5; } });
draw();

// 3D tilt on photo and cards
if (!still) {
  document.querySelectorAll('.photo, .list article, .projects article').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const rx = (.5 - (e.clientY - r.top) / r.height) * 10;
      const ry = ((e.clientX - r.left) / r.width - .5) * 10;
      el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
  // Sections rise in from depth while scrolling
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); seen.unobserve(e.target); }
  }), { threshold: .1 });
  document.querySelectorAll('main section').forEach(s => { s.classList.add('rise'); seen.observe(s); });
}
