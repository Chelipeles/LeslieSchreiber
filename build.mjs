// Builds the static site into docs/.  Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';

const OUT = 'docs', SITE = 'https://leslieschreiber.com';
const PHONE = '(786) 671-7707', TEL = 'tel:+17866717707', EMAIL = 'lej.schreiber@gmail.com';
const posts = JSON.parse(readFileSync('content/posts.json'));
const pages = JSON.parse(readFileSync('content/pages.json'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const text = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n = 155) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…';
const date = d => new Date(d + 'T12:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const time = d => `<time datetime="${d}">${date(d)}</time>`;

const AREAS = [
  { key: 'intended-parents', tab: 'Intended parents', img: 'chairs', alt: 'A tiny green chair standing between two larger wooden chairs', sum: 'We draft and review contracts, explain your state’s laws, and coordinate with your doctors, insurers and escrow agents.' },
  { key: 'gestational-surrogates', tab: 'Gestational carriers', img: 'vessel', alt: 'A round ceramic vessel cradling a small coral sphere', sum: 'We represent gestational carriers and commissioning parents in drafting, reviewing and negotiating surrogacy contracts.' },
  { key: 'gamete-egg-and-sperm-donation', tab: 'Egg & sperm donation', img: 'eggs', alt: 'Speckled eggs in a dish beside a dandelion releasing its seeds', sum: 'We represent donors and recipients, and explain the contracts that need to be in place before the medical process begins.' },
  { key: 'directed-or-anonymous-embryo-donation', tab: 'Embryo donation', img: 'seedling', alt: 'Two paper hands passing a small green seedling', sum: 'We represent donors and recipients, and explain the options and obligations under your state’s laws.' },
  { key: 'embryo-dispute-resolution', tab: 'Embryo disputes', img: 'balance', alt: 'Two wooden birds facing away from each other on a balanced beam, a glass sphere between them', sum: 'We help resolve disagreements about frozen embryos, through mediation or as co-counsel with your divorce attorney.' },
];

const FAQ = [
  ['Is the first consultation free?', `Yes. Call ${PHONE} to schedule a free 20-minute consultation.`],
  ['I know my sperm donor. Do I still need a contract?', 'When the donor is known to you, your intentions should be set out in a contract. It should clarify whether the donor has any legal rights to the child, and any financial or paternal responsibilities.'],
  ['Can the donor and the recipient share one lawyer?', 'For egg donation, each party is required to have independent legal representation. Fertility clinics also require the contract to be in place before the medical process can begin.'],
  ['Can single people and same-sex couples work with a gestational carrier?', 'Gestational carrier options are available to single intended parents and couples, regardless of gender identity or sexual orientation. Laws vary by state, so speak with an attorney about your situation.'],
  ['What happens to frozen embryos in a divorce?', 'There is no federal regulation governing the disposition of embryos, and state laws vary widely. A court will generally look at whether there is an agreement and if it should be enforced, public policy, the balance of each party’s interests, and whether your state considers embryos to be property.'],
  ['We are thinking of going abroad for treatment. What should we know?', 'Each country has its own laws, and they can affect both parentage and citizenship. The U.S. State Department does not automatically grant citizenship to children in every instance when services are sought abroad.'],
];

// key, title, who signs, what it covers, note, link
const NEEDS = [
  ['plan', 'First consultation', 'Nothing to sign yet', 'Your legal and financial obligations, your risks and your state’s laws', 'Best done before treatment begins.', '/areas-of-practice/intended-parents/'],
  ['egg', 'Egg donation agreement', 'You and your egg donor', 'The legal rights and responsibilities of each party', 'Fertility clinics require it before the medical process can begin. Each party needs a separate lawyer.', '/areas-of-practice/gamete-egg-and-sperm-donation/'],
  ['sperm', 'Known donor contract', 'You and your sperm donor', 'Whether the donor has legal rights, or financial or paternal responsibilities', 'This applies when the donor is someone you know.', '/areas-of-practice/gamete-egg-and-sperm-donation/'],
  ['embryo', 'Embryo donation contract', 'You and the embryo donors', 'Parental rights and responsibilities', 'Required in a directed donation. Some states prohibit embryo donation.', '/areas-of-practice/directed-or-anonymous-embryo-donation/'],
  ['carrier', 'Surrogacy contract', 'You and your gestational carrier', 'Insurance, escrow, privacy and parental rights', 'It must be binding before any arrangement proceeds.', '/areas-of-practice/gestational-surrogates/'],
  ['parentage', 'Parentage order', 'A judge, if your state requires it', 'Your legal status as a parent', 'With a donor or carrier, some states require a court order to confirm parentage.', '/areas-of-practice/intended-parents/'],
];

const peg = (n, x, h) => `<img class="peg" src="/img/live/${n}.webp" alt="" style="left:${x}%;height:${h}%">`;
const HEART = 'M0 7C-10 0-7-9 0-4 7-9 10 0 0 7z';
// Small pictures for the three "How it works" steps.
const SCENES = [
  peg('p-olive', 33, 56) + peg('p-sand', 67, 56) + `<svg viewBox="0 0 300 200"><g class="bob"><path fill="#fff" d="M52 16h50a17 17 0 0 1 0 34H94l-4 12-10-12H52a17 17 0 0 1 0-34z"/><g fill="#8a917d"><circle cx="62" cy="33" r="4"/><circle cx="77" cy="33" r="4"/><circle cx="92" cy="33" r="4"/></g></g><g class="bob late"><path fill="#fff" d="M200 16h46a17 17 0 0 1 0 34h-26l-10 12-4-12h-6a17 17 0 0 1 0-34z"/><path fill="#ee7f6d" transform="translate(223 33) scale(1.35)" d="${HEART}"/></g></svg>`,
  `<svg viewBox="0 0 300 200"><g transform="rotate(-5 150 115)"><rect x="98" y="46" width="112" height="136" rx="7" fill="#d9d2c3"/><rect x="92" y="40" width="112" height="136" rx="7" fill="#fff"/><g stroke="#d5d9cb" stroke-width="5" stroke-linecap="round"><path d="M108 64h54M108 80h80M108 95h80M108 110h62"/></g><path class="sign" pathLength="1" fill="none" stroke="#50633a" stroke-width="3" stroke-linecap="round" d="M110 148c8-22 16-18 10-2s10-14 15-10-4 14 6 8 8-9 12-3 8 2 14-2"/><path stroke="#c9cdbd" stroke-width="2" d="M108 158h66"/><path fill="#ee7f6d" transform="translate(187 152) scale(1.1)" d="${HEART}"/></g></svg><img class="perch" src="/img/live/olive.webp" alt="">`,
  peg('p-olive', 34, 62) + peg('p-child', 50, 38) + peg('p-pale', 66, 62) + `<svg viewBox="0 0 300 200"><path fill="none" stroke="#a88f62" stroke-width="2" d="M14 14Q150 62 286 14"/><g>${[[45, 23, '#8db832'], [88, 32, '#ee7f6d'], [131, 37, '#8ea3c6'], [171, 37, '#e6c57f'], [214, 32, '#8db832'], [257, 23, '#ee7f6d']].map(([x, y, c]) => `<path fill="${c}" d="M${x - 11} ${y - 1}h22l-11 20z"/>`).join('')}</g></svg>`,
];

const NAV = [['/about/', 'About'], ['/areas-of-practice/', 'Areas of practice'], ['/blog/', 'Blog'], ['/contact/', 'Contact']];
const DISCLAIMER = readFileSync('content/disclaimer.txt', 'utf8').trim();

const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LegalService', name: 'Leslie Schreiber, P.A.', url: SITE + '/', telephone: '+1-786-671-7707', email: EMAIL, areaServed: ['Florida', 'New York', 'Vermont'], address: [{ '@type': 'PostalAddress', streetAddress: '1172 S. Dixie Hwy., Suite 259', addressLocality: 'Coral Gables', addressRegion: 'FL', postalCode: '33146', addressCountry: 'US' }, { '@type': 'PostalAddress', postOfficeBoxNumber: '443', addressLocality: 'Shelburne', addressRegion: 'VT', postalCode: '05482', addressCountry: 'US' }] });

const contact = (tag = true) => `<section class="wrap" id="consultation"><div class="contact">
<div class="contact-l"><div>${tag ? '<p class="tag">Contact</p>' : ''}<h2>Schedule a consultation</h2>
<ul class="checks"><li>Free 20-minute consultation</li><li>Licensed in Florida, New York and Vermont</li><li>Singles, couples, donors and carriers welcome</li></ul></div>
<div class="ways"><a href="${TEL}">${PHONE}</a><a href="mailto:${EMAIL}">${EMAIL}</a></div></div>
<form data-to="${EMAIL}"><label>Full name<input name="name" autocomplete="name" required></label>
<label class="h">Email<input type="email" name="email" autocomplete="email" required></label><label class="h">Phone (optional)<input type="tel" name="phone" autocomplete="tel"></label>
<label>What is this about?<select name="topic">${AREAS.map(a => `<option>${esc(a.tab)}</option>`).join('')}<option>Co-counsel or consulting</option><option>Something else</option></select></label>
<label>Message<textarea name="message" required></textarea></label>
<p class="note">Please don’t include confidential details yet. Sending a message does not create an attorney-client relationship.</p>
<button class="btn">Write the email</button><p class="note" role="status"></p></form></div></section>`;

const written = [];
function page(path, { title, desc, body, form = true, img = 'mobile.jpg', index = true }) {
  const file = path.endsWith('/') ? path + 'index.html' : path;
  const up = '../'.repeat(path.split('/').length - 2) || './';
  const full = path === '/' ? title : `${title} | Leslie Schreiber, P.A.`;
  let h = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${SITE}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/img/${img}">
<link rel="icon" href="/img/icon.png"><link rel="stylesheet" href="/styles.css"><script src="/site.js" defer></script>${path === '/' ? '<script src="/live.js" defer></script>' : ''}
${path === '/' ? `<script type="application/ld+json">${ld}</script>` : ''}</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap"><a class="brand" href="/"><img src="/img/mark.png" alt="" width="27" height="46"><span><b>Leslie Schreiber</b><span>Reproductive law</span></span></a>
<nav class="nav" id="nav" aria-label="Main">${NAV.map(([u, t]) => `<a href="${u}"${path.startsWith(u) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<a class="btn" href="${TEL}">${PHONE}</a><button class="burger" aria-label="Menu" aria-expanded="false" aria-controls="nav"><i></i><i></i><i></i></button></div></header>
<main id="main">${body}${form ? `<div style="height:clamp(72px,9vw,136px)"></div>${contact()}` : ''}</main>
<footer class="foot"><div class="foot-in"><div class="foot-g">
<div><h2>Leslie Schreiber, P.A.</h2><a class="btn" href="/contact/">Schedule a consultation</a></div>
<div><h3>Site</h3><ul><li><a href="/">Home</a></li>${NAV.map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>
<div><h3>Areas of practice</h3><ul>${AREAS.map(a => `<li><a href="${pages[a.key].path}">${esc(a.tab)}</a></li>`).join('')}</ul></div>
<div><h3>Offices</h3><address>1172 S. Dixie Hwy., Suite 259<br>Coral Gables, FL 33146</address><address>P.O. Box 443<br>Shelburne, Vermont 05482</address><ul><li><a href="${TEL}">${PHONE}</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li></ul></div></div>
<div class="legal"><p>© ${new Date().getFullYear()} Leslie Schreiber, P.A. All rights reserved.</p><p><strong>Legal disclaimer:</strong> ${esc(DISCLAIMER)}</p></div></div></footer>
</body></html>`;
  // Root-relative links become relative, so the site works at a domain root or in a sub-folder.
  h = h.replace(/((?:href|src|data-art|data-bird)="|url\()\/(?!\/)/g, `$1${up}`);
  mkdirSync(OUT + file.slice(0, file.lastIndexOf('/')), { recursive: true });
  writeFileSync(OUT + file, h);
  if (index) written.push(path);
}

const look = p => ` data-find="${esc((p.title + ' ' + clip(text(p.body), 600)).toLowerCase())}"`;
const card = p => `<a class="post" href="/${p.slug}/"${look(p)}><div class="pic"><img style="view-transition-name:p-${p.slug}" src="/img/${p.image}.jpg" alt="" loading="lazy"></div>${time(p.date)}<h3>${esc(p.title)}</h3></a>`;

rmSync(OUT, { recursive: true, force: true });
for (const f of ['img', 'fonts', 'files', 'styles.css', 'site.js', 'live.js']) cpSync('src/' + f, `${OUT}/${f}`, { recursive: true });
writeFileSync(OUT + '/.nojekyll', '');

page('/', {
  title: 'Reproductive Law Attorney in Florida, New York & Vermont | Leslie Schreiber, P.A.',
  desc: 'A full-service law firm dedicated to reproductive law: surrogacy, egg, sperm and embryo donation, and embryo disputes. Free 20-minute consultation.',
  body: `<section class="hero"><div class="hero-l"><div><h1>Reproductive law attorney</h1>
<p class="lede">Legal services for intended parents, donors and gestational carriers in Florida, New York and Vermont.</p>
<div class="btns"><a class="btn" href="#consultation">Schedule a consultation</a><a class="btn sand" href="/areas-of-practice/">Areas of practice</a></div></div>
<div class="facts"><span>Over 30 years’ experience</span><span>Free 20-minute consultation</span></div></div>
<div class="hero-r" data-art="/img/live/"><img src="/img/mobile.jpg" alt="A nursery mobile of paper birds casting soft shadows on a wall" fetchpriority="high"><canvas class="mobile" aria-hidden="true"></canvas>
<a class="meet" href="/about/"><img src="/img/leslie.jpg" alt="Leslie Schreiber"><div><span><b>Leslie Schreiber</b>Attorney at law. Florida, New York and Vermont.</span><em>About Leslie</em></div></a></div></section>

<section class="sec wrap about"><img src="/img/leslie.jpg" alt="Leslie Schreiber smiling, arms folded" loading="lazy"><div><h2>About Leslie Schreiber</h2>
<p>Leslie Schreiber practices reproductive law. She prepares and reviews agreements for surrogacy and for egg, sperm and embryo donation, and handles parentage and embryo disputes.</p>
<p>She follows legal and medical developments in the field, and has personal experience with infertility and assisted reproduction.</p>
<a class="btn" href="/about/">More about Leslie</a></div></section>

<section class="wrap map" hidden><div class="guide"><div class="picks"><h2>Which agreements might you need?</h2><p>Select what applies to you.</p>
<fieldset><legend>I am building a family</legend>${[['one', 'On my own', ''], ['two', 'With a partner', ' checked']].map(([k, t, c]) => `<label><input type="radio" name="who" id="m-${k}" value="${k}"${c}><span>${t}</span></label>`).join('')}</fieldset>
<fieldset><legend>With help from</legend>${[['egg', 'An egg donor', ''], ['sperm', 'A sperm donor I know', ''], ['embryo', 'An embryo donor', ''], ['carrier', 'A gestational carrier', '']].map(([k, t, c]) => `<label><input type="checkbox" id="m-${k}" value="${k}"${c}><span>${t}</span></label>`).join('')}</fieldset></div>
<div class="sheet"><svg class="sprig" viewBox="0 0 120 120" aria-hidden="true"><path d="M112 8C84 22 50 52 22 108"/>${[[108, 10, -48], [93, 18, -4], [88, 21, -98], [74, 32, -8], [70, 36, -102], [57, 50, -14], [53, 55, -108], [43, 70, -20], [39, 77, -114], [31, 91, -26]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C7-8 19-9 28 0 19 9 7 8 0 0z"/>`).join('')}</svg>
<h3>Your checklist</h3><p class="said" aria-live="polite"></p>
<ol class="needs">${NEEDS.map(([k, t, w, c, n, u]) => `<li data-need="${k}"><h4><a href="${u}">${t}</a></h4><dl><dt>Who signs</dt><dd>${w}</dd><dt>What it covers</dt><dd>${c}</dd></dl><p>${n}</p></li>`).join('')}</ol>
<div class="map-end"><button class="btn send">Send this list to Leslie</button><p class="note">General information, not legal advice. Laws vary by state.</p></div></div></div></section>

<section class="dark sec"><div class="wrap"><div class="center"><h2>Areas of practice</h2></div>
<div class="tabs" role="tablist" aria-label="Areas of practice" hidden>${AREAS.map(a => `<button role="tab" id="t-${a.key}" aria-controls="p-${a.key}">${esc(a.tab)}</button>`).join('')}</div>
${AREAS.map(a => `<article class="area" role="tabpanel" id="p-${a.key}" aria-labelledby="t-${a.key}"><img style="view-transition-name:${a.img}" src="/img/${a.img}.jpg" alt="${a.alt}" loading="lazy"><div><h3>${esc(pages[a.key].title)}</h3><p>${a.sum}</p><ul>${pages[a.key].services.slice(0, 3).map(s => `<li>${s}</li>`).join('')}</ul><a class="btn" href="${pages[a.key].path}">See details</a></div></article>`).join('')}</div></section>

<section class="sec wrap"><h2>How it works</h2>
<svg class="thread" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C80 60 60 20 150 30 S260 90 330 60 S470 0 560 34 S680 88 760 56 S900 4 980 34 S1120 70 1200 40"/><circle r="6"/></svg><div class="cards">${[['Free 20-minute call', 'Tell Leslie about your situation and ask your questions.'], ['Contracts', 'We draft, review and negotiate your donation or surrogacy agreement, covering rights, finances, insurance, privacy and state law.'], ['Parentage orders', 'Where your state requires it, we handle the pre- or post-birth orders that establish who the legal parents are.']].map(([t, d], i) => `<div class="step"><div class="scene" aria-hidden="true">${SCENES[i]}</div><div class="say"><b>${i + 1}</b><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></section>

<section class="wrap who"><div class="who-l"><h2>Who we help</h2><p>We work with single people and couples, regardless of gender identity or sexual orientation.</p></div>
<div class="who-r">${[['flight', 'A large green paper bird flying beside a small coral one', 'Singles and couples', 'We explain your obligations, risks and parental rights before treatment begins.', '/areas-of-practice/intended-parents/', 'Read about intended parents'], ['nest', 'A nest woven from green and coral thread', 'Gestational carriers', 'We review contracts for carriers and represent their legal and financial interests.', '/areas-of-practice/gestational-surrogates/', 'Read about gestational carriers'], ['desk', 'Blank papers tied with green thread beside a pen and glasses', 'Attorneys and clinics', 'Leslie co-counsels with divorce attorneys on embryo disputes and with law firms on appellate matters, and advises practices on informed consent and compliance.', '/areas-of-practice/', 'Read about consulting']].map(([i, alt, t, d, u, l]) => `<article class="person"><img src="/img/${i}.jpg" alt="${alt}" loading="lazy"><div><h3>${t}</h3><p>${d}</p><a href="${u}">${l}</a></div></article>`).join('')}</div></section>

<div style="height:clamp(72px,9vw,136px)"></div>
<section class="dark sec"><div class="wrap"><div class="center"><h2>Births and assisted reproduction</h2></div>
<div class="births" data-year="3700000" data-bird="/img/live/stork.webp" hidden><b>0</b><p>babies born in the U.S. since you opened this page (estimate). <span>Next</span><i></i></p></div>
<div class="nums"><div class="num"><b data-count="3.7" data-dec="1" data-suffix="M">3.7M</b><p>Babies born in the U.S. each year</p></div><div class="num"><b data-count="77256">77,256</b><p>Babies born in the U.S. in 2019 with the use of assistive technology</p></div><div class="num"><b data-count="1000000">1,000,000</b><p>Frozen embryos in the U.S.</p></div></div></div></section>

<section class="sec wrap who"><div class="who-l"><h2>Common questions</h2><div class="ask"><b>Have another question?</b><p>Call to schedule a free 20-minute consultation.</p><a class="btn" href="${TEL}">${PHONE}</a></div></div>
<div class="faq">${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>

<section class="wrap center"><h2>Recent articles</h2><div class="posts">${posts.filter(p => p.slug !== 'minigolf-for-productive-rights').slice(0, 3).map(card).join('')}</div><p style="margin-top:44px"><a class="btn" href="/blog/">All articles</a></p></section>`,
});

const [bio, creds] = (([, a, b]) => [a, b])(pages.about.body.match(/^([\s\S]*?)(<h4>[\s\S]*)$/));
page('/about/', {
  title: 'About Leslie Schreiber', img: 'families.jpg',
  desc: 'Leslie Schreiber is a reproductive law attorney and a member of the Florida, New York and Vermont bars, with over 30 years’ experience.',
  body: `<div class="wrap"><div class="phead"><h1>About Leslie Schreiber</h1></div><img class="banner" src="/img/families.jpg" alt="Five groups of wooden figures on a shelf, each a different kind of family">
<div class="cols"><div class="prose">${bio}${creds}</div><aside class="side"><img src="/img/leslie.jpg" alt="Leslie Schreiber"><h2 style="font-size:36px">Leslie Schreiber</h2><p style="text-align:left;margin:6px 0 24px">Attorney at law. Florida, New York, Vermont.</p><a class="btn" href="/contact/">Schedule a consultation</a><p><a href="${TEL}">${PHONE}</a></p></aside></div></div>`,
});

page('/areas-of-practice/', {
  title: 'Areas of Practice', img: 'chairs.jpg',
  desc: 'Surrogacy contracts, egg, sperm and embryo donation agreements, parentage orders, embryo disputes and consulting on reproductive law.',
  body: `<div class="wrap"><div class="phead"><h1>Areas of practice</h1></div>
<div class="areas">${AREAS.map(a => `<a href="${pages[a.key].path}"><img style="view-transition-name:${a.img}" src="/img/${a.img}.jpg" alt=""><h2>${esc(pages[a.key].title)}</h2></a>`).join('')}</div>
<div class="cols"><div class="prose">${pages['areas-of-practice'].body}</div><aside class="side"><h2 style="font-size:36px">Free consultation</h2><p style="text-align:left;margin:12px 0 24px">The first 20 minutes with Leslie are free.</p><a class="btn" href="/contact/">Schedule a consultation</a><p><a href="${TEL}">${PHONE}</a></p></aside></div></div>`,
});

for (const a of AREAS) {
  const p = pages[a.key];
  page(p.path, {
    title: p.title, desc: clip(text(p.body)), img: a.img + '.jpg',
    body: `<div class="wrap"><div class="phead"><p class="tag">Areas of practice</p><h1>${esc(p.title)}</h1><p class="lede">${a.sum}</p></div><img class="banner" style="view-transition-name:${a.img}" src="/img/${a.img}.jpg" alt="${a.alt}">
<div class="cols"><div class="prose">${p.body}</div><aside class="side"><h2 style="font-size:36px">Services we offer</h2><ul>${p.services.map(s => `<li>${s}</li>`).join('')}</ul><a class="btn" href="/contact/">Schedule a consultation</a><p><a href="${TEL}">${PHONE}</a></p></aside></div>
<div class="res"><h2>Resources</h2><div class="d">${p.resources}</div></div></div>`,
  });
}

page('/our-clients/', { title: 'Our Clients', desc: clip(text(pages['our-clients'].body)), img: 'shoes.jpg',
  body: `<div class="wrap"><div class="phead"><h1>Our clients</h1></div><img class="banner" src="/img/shoes.jpg" alt="A row of shoes by a front door, with one tiny green pair in the middle"><div class="cols"><div class="prose">${pages['our-clients'].body}</div></div></div>` });

page('/contact/', { title: 'Contact', form: false, img: 'desk.jpg', desc: `Schedule a free 20-minute consultation with Leslie Schreiber, P.A. Call ${PHONE}.`,
  body: `<div class="wrap phead"><h1>Contact</h1><p class="lede">Call, email, or use the form below.</p></div>${contact(false)}` });

page('/blog/', { title: 'Blog', desc: 'Articles by Leslie Schreiber on surrogacy, donation, IVF, single parenthood and embryo law.', img: 'flight.jpg',
  body: `<div class="wrap"><div class="phead"><h1>Blog</h1><div class="find" hidden><label>Search the articles<input type="search" placeholder="Try “embryo” or “single”"></label><output></output></div></div><div class="posts" style="margin-top:0">${posts.slice(0, 9).map(card).join('')}</div>
<ul class="list">${posts.slice(9).map(p => `<li${look(p)}><a href="/${p.slug}/">${time(p.date)}<b>${esc(p.title)}</b></a></li>`).join('')}</ul></div>` });

posts.forEach((p, i) => {
  const newer = posts[i - 1], older = posts[i + 1];
  page(`/${p.slug}/`, { title: p.title, desc: clip(text(p.body)) || p.title, img: p.image + '.jpg',
    body: `<div class="progress"></div><article class="wrap"><div class="phead"><p class="tag">${time(p.date)}</p><h1>${esc(p.title)}</h1></div>
<div class="cols" style="padding-top:0"><div><img class="lead-img" style="view-transition-name:p-${p.slug}" src="/img/${p.image}.jpg" alt=""><div class="prose">${p.body}</div>
<nav class="pn" aria-label="More articles">${older ? `<a href="/${older.slug}/"><small>Older</small>${esc(older.title)}</a>` : ''}${newer ? `<a href="/${newer.slug}/"><small>Newer</small>${esc(newer.title)}</a>` : ''}</nav></div>
<aside class="side"><h2 style="font-size:36px">Have a question about this?</h2><p style="text-align:left;margin:12px 0 24px">Laws change and vary by state.</p><a class="btn" href="/contact/">Schedule a consultation</a><p><a href="${TEL}">${PHONE}</a></p></aside></div></article>` });
});

page('/404.html', { title: 'Page not found', desc: 'Page not found', index: false, form: false, body: `<div class="wrap phead"><h1>Page not found</h1><p class="lede">It may have moved. Try the menu above, or call ${PHONE}.</p><p style="margin-top:28px"><a class="btn" href="/">Go to the home page</a></p></div>` });

writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${written.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${written.length} pages`);
