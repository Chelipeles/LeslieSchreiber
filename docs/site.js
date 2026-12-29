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
