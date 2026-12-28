const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
});
const page = location.pathname.split('/').pop() || 'index.html';
nav.querySelectorAll('a').forEach(a => {
  if (a.getAttribute('href') === page) a.classList.add('active');
});
document.getElementById('year').textContent = new Date().getFullYear();
