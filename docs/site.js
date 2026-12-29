// Mobile menu
const burger = document.querySelector('.burger'), nav = document.querySelector('.nav');
burger?.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
});

// Practice-area tabs. Without JavaScript every panel simply stays visible.
const list = document.querySelector('.tabs');
if (list) {
  const tabs = [...list.querySelectorAll('button')], panels = [...document.querySelectorAll('.area')];
  list.hidden = false;
  const show = (i, focus) => {
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    panels.forEach((p, n) => { p.hidden = n !== i; });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); show((i + step + tabs.length) % tabs.length, true); }
    });
  });
  show(0);
}

// Contact form: opens a pre-filled message in the visitor's own email app.
document.querySelector('form')?.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const body = `Name: ${d.get('name')}\nPhone: ${d.get('phone') || '-'}\nEmail: ${d.get('email')}\nRegarding: ${d.get('topic')}\n\n${d.get('message')}`;
  location.href = `mailto:${e.target.dataset.to}?subject=${encodeURIComponent('Consultation request from ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
  e.target.querySelector('[role=status]').textContent = 'Your email app should now be open with the message ready to send. If nothing opened, please call or email directly.';
});

// Blog search
const find = document.querySelector('.find input');
if (find) {
  find.closest('.find').hidden = false;
  const items = [...document.querySelectorAll('[data-find]')], said = document.querySelector('.find output');
  find.addEventListener('input', () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach(i => { const hit = words.every(w => i.dataset.find.includes(w)); i.hidden = !hit; n += hit; });
    said.textContent = words.length ? (n ? `${n} article${n === 1 ? '' : 's'}` : 'No articles match. Try a shorter word.') : '';
  });
}

// Google Analytics (same property as the previous site). Runs only on the live domain, so previews are not counted.
if (/^(www\.)?leslieschreiber\.com$/.test(location.hostname)) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', 'G-6KLZ29M0C6');
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=G-6KLZ29M0C6';
  document.head.append(s);
}
