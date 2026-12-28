const $ = s => document.querySelector(s);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const link = (text, href, cls) => { const a = el('a', text, cls); a.href = href; if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
const user = DATA.github || (location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '');
const ghUrl = user ? `https://github.com/${user}` : '';

document.querySelectorAll('[data-resume]').forEach(a => a.href = DATA.resume);
document.querySelectorAll('.social').forEach(box => {
  if (ghUrl) box.append(link('GitHub', ghUrl));
  if (DATA.linkedin) box.append(link('LinkedIn', DATA.linkedin));
  box.append(link('Email', 'mailto:' + DATA.email));
});

for (const [group, list] of Object.entries(DATA.skills)) {
  const c = el('article', '', 'card');
  c.append(el('h3', group), ...list.map(s => el('span', '⚡ ' + s, 'tag')));
  $('#skillGrid').append(c);
}
DATA.projects.forEach(p => {
  const c = el('article', '', 'card');
  if (p.image) { const i = el('img'); i.src = p.image; i.alt = p.name; c.append(i); } else c.append(el('div', p.icon, 'big'));
  c.append(el('h3', p.name), el('p', p.about), ...p.tech.map(t => el('span', t, 'tag')));
  const row = el('div', '', 'row');
  if (p.repo) row.append(link('GitHub', p.repo, 'btn alt'));
  if (p.demo) row.append(link('Live Demo', p.demo, 'btn'));
  c.append(row); $('#projectGrid').append(c);
});
DATA.journey.forEach(j => $('#timeline').append(el('li', j)));
DATA.certificates.forEach(([title, org, date, key]) => {
  const c = el('article', '', 'card'), src = `images/cert-${key}.jpg`, i = el('img');
  i.src = src; i.alt = title;
  c.append(i, el('h3', title), el('p', `${org} · ${date}`), link('View Certificate', src));
  c.lastChild.target = '_blank';
  $('#certGrid').append(c);
});

// GitHub
async function github() {
  const box = $('#gh');
  if (!user) { box.textContent = 'GitHub profile will appear once a username is added.'; return; }
  try {
    const get = async u => { const r = await fetch(u); if (!r.ok) throw 0; return r.json(); };
    const api = 'https://api.github.com/users/' + user;
    const [me, repos] = await Promise.all([get(api), get(api + '/repos?sort=updated&per_page=6')]);
    const chart = el('img'); chart.src = 'https://ghchart.rshah.org/' + user; chart.alt = 'Contribution graph'; chart.style.aspectRatio = 'auto'; chart.onerror = () => chart.remove();
    box.append(el('h3', me.name || me.login), el('p', `${me.public_repos} public repositories`), chart, link('Visit GitHub Profile', ghUrl, 'btn'));
    repos.forEach(r => {
      const c = el('article', '', 'card');
      c.append(el('h3', r.name), el('p', r.description || 'No description'), el('p', r.language || ''), link('View Repository', r.html_url));
      $('#repos').append(c);
    });
  } catch { box.textContent = 'Could not load GitHub data right now. '; box.append(link('Visit GitHub Profile', ghUrl)); }
}
github();

// Answers shared by terminal and chatbot
const info = {
  about: 'I am Nilesh Safi, an aspiring IT professional interested in software development, web technologies and data analytics.',
  skills: Object.entries(DATA.skills).map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n'),
  projects: DATA.projects.map(p => '• ' + p.name).join('\n'),
  education: 'Information Technology at Thakur College of Science & Commerce, Mumbai.',
  experience: 'My hands-on experience so far is through academic and personal projects, including a Smart Dustbin IoT project and Java programs.',
  contact: `Email: ${DATA.email}\nPhone: ${DATA.phone}`,
  github: ghUrl || 'GitHub link not added yet.'
};
$('#cmd').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const c = e.target.value.trim().toLowerCase(), out = $('#out');
  e.target.value = '';
  if (c === 'clear') return void (out.textContent = '');
  const reply = c === 'help' ? 'Commands: help, about, skills, projects, contact, github, clear' : ['about', 'skills', 'projects', 'contact', 'github'].includes(c) ? info[c] : 'Command not found. Type help.';
  out.textContent += `\n$ ${c}\n${reply}`;
  out.scrollTop = out.scrollHeight;
});

// Chatbot: to use a real AI later, replace answer() with a call to your own server
const answer = q => {
  const rules = [[/skill|language|tech/, 'skills'], [/project|built/, 'projects'], [/educat|college|stud/, 'education'], [/experience|work|job/, 'experience'], [/contact|email|phone/, 'contact'], [/github/, 'github'], [/who|about|introduc|yourself/, 'about']];
  const hit = rules.find(([r]) => r.test(q.toLowerCase()));
  return hit ? info[hit[1]] : 'I can answer about my introduction, skills, projects, education, experience and contact details.';
};
function say(text, cls) { const p = el('p', text, cls); $('#msgs').append(p); $('#msgs').scrollTop = 1e6; return p; }
function ask(q) { say(q, 'me'); const p = say('typing…'); setTimeout(() => { p.textContent = answer(q); $('#msgs').scrollTop = 1e6; }, 700); }
['Who are you?', 'Skills?', 'Projects?', 'Education?', 'Experience?', 'Contact?'].forEach(q => { const b = el('button', q); b.onclick = () => ask(q); $('#chips').append(b); });
$('#chatBtn').onclick = () => $('#chat').hidden = !$('#chat').hidden;
$('#ask').onsubmit = e => { e.preventDefault(); const q = $('#q').value.trim(); if (q) ask(q); $('#q').value = ''; };

// Contact form
$('#form').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f), s = $('#status');
  if (!DATA.formEndpoint) {
    location.href = `mailto:${DATA.email}?subject=${encodeURIComponent(d.get('subject'))}&body=${encodeURIComponent(`${d.get('message')}\n\nFrom: ${d.get('name')} (${d.get('email')})`)}`;
    s.textContent = 'Opening your email app. Press send there to deliver the message.';
    return;
  }
  s.textContent = 'Sending…';
  try {
    const r = await fetch(DATA.formEndpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
    if (!r.ok) throw 0;
    s.textContent = 'Message sent. Thank you!'; f.reset();
  } catch { s.textContent = 'Message not sent. Please email me directly.'; }
};

// UI effects
$('#menu').onclick = () => $('#nav').classList.toggle('open');
$('#nav').onclick = () => $('#nav').classList.remove('open');
$('#theme').onclick = e => { e.target.textContent = document.documentElement.classList.toggle('light') ? 'Dark' : 'Light'; };
let r = 0, n = 0, del = false;
(function type() {
  const word = DATA.roles[r];
  n += del ? -1 : 1;
  $('#typed').textContent = word.slice(0, n);
  let wait = del ? 40 : 80;
  if (n === word.length) { del = true; wait = 1400; }
  else if (n === 0) { del = false; r = (r + 1) % DATA.roles.length; }
  setTimeout(type, wait);
})();
const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) x.target.classList.add('show'); }));
document.querySelectorAll('main section:not(#home)').forEach(s => { s.classList.add('reveal'); io.observe(s); });
addEventListener('pointermove', e => { $('#cursor').style.left = e.clientX + 'px'; $('#cursor').style.top = e.clientY + 'px'; });

// Background: floating code symbols, moving with scroll
const cv = $('#bg'), ctx = cv.getContext('2d');
const dots = Array.from({ length: 50 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random(), s: ['</>', '{ }', '✓', ';', '•', '•'][i % 6] }));
const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
addEventListener('resize', fit); fit();
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
(function draw(t = 0) {
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(139,123,255,.35)';
  for (const d of dots) {
    ctx.font = 18 * d.z + 'px monospace';
    const y = (((d.y * cv.height - (scrollY * .3 + (still ? 0 : t * .012)) * d.z) % cv.height) + cv.height) % cv.height;
    ctx.fillText(d.s, d.x * cv.width, y);
  }
  requestAnimationFrame(draw);
})();
