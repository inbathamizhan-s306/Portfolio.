
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

// mobile menu
const menu = $('.menu'), links = $('#links');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', links.classList.toggle('open')));

// coloured page transition, in the destination page's colour
const curtain = $('.curtain');
$$('a[data-color]').forEach(a => a.addEventListener('click', e => {
  if (calm || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  curtain.style.background = a.dataset.color;
  curtain.classList.add('go');
  setTimeout(() => location.href = a.href, 520);
}));
addEventListener('pageshow', e => { if (e.persisted) curtain.classList.remove('go'); });

// scroll reveal + progress bar
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .08 });
$$('.reveal').forEach(el => io.observe(el));
const bar = $('.progress');
addEventListener('scroll', () => bar.style.transform = `scaleX(${scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`, { passive: true });

// cursor glow, 3D tilt, magnetic buttons
if (fine && !calm) {
  const glow = $('.glow');
  addEventListener('pointermove', e => glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`);
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
      el.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -8 + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
  $$('.magnet').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * .2}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
    });
    el.addEventListener('pointerleave', () => el.style.translate = '');
  });
}

// count up
if (!calm) $$('[data-count]').forEach(el => {
  const end = +el.dataset.count, suffix = el.dataset.suffix || '';
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    let t0;
    requestAnimationFrame(function step(t) {
      t0 ??= t;
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    });
  }).observe(el);
});

// audience particles flowing down the funnel
const cv = $('#flow');
if (cv && !calm) {
  const c = cv.getContext('2d');
  const size = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; };
  size(); addEventListener('resize', size);
  const dots = Array.from({ length: 110 }, () => ({ y: Math.random(), x: Math.random() * 2 - 1, v: .001 + Math.random() * .002 }));
  (function draw() {
    c.clearRect(0, 0, cv.width, cv.height);
    for (const d of dots) {
      d.y += d.v; if (d.y > 1) { d.y = 0; d.x = Math.random() * 2 - 1; }
      const half = cv.width * (.43 - .34 * d.y);
      c.fillStyle = d.y > .7 ? '#8ff0c8' : '#c9b8ff';
      c.beginPath(); c.arc(cv.width / 2 + d.x * half, d.y * cv.height, 2.4, 0, 7); c.fill();
    }
    requestAnimationFrame(draw);
  })();
}

// skill filter
$$('.filters button').forEach(b => b.addEventListener('click', () => {
  $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.group').forEach(g => { g.hidden = b.dataset.f !== 'all' && g.dataset.g !== b.dataset.f; g.classList.add('in'); });
}));

// flip certificates
$$('.cert button').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

// copy buttons
$$('.copy').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select and copy'; }
  setTimeout(() => b.textContent = 'Copy', 2000);
}));

// enquiry form: email (FormSubmit) or WhatsApp
const form = $('#enquiry');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const d = new FormData(form), status = $('#status'), btn = e.submitter;
  if (d.get('_honey')) return;
  const text = `Name: ${d.get('name')}\nEmail: ${d.get('email')}\nSubject: ${d.get('subject')}\n\n${d.get('message')}`;
  if (btn && btn.value === 'whatsapp') {
    const url = `https://wa.me/916383750134?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    status.innerHTML = 'Press send in WhatsApp to deliver your message. If it did not open, <a target="_blank" rel="noopener noreferrer">open the WhatsApp chat</a>.';
    $('a', status).href = url;
    return;
  }
  const buttons = $$('button[type=submit]', form);
  buttons.forEach(x => x.disabled = true);
  status.textContent = 'Sending...';
  try {
    const r = await fetch('https://formsubmit.co/ajax/inbathamizhan30@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: d.get('name'), email: d.get('email'), subject: d.get('subject'), message: d.get('message'), _subject: `Portfolio: ${d.get('subject')}` })
    });
    const out = await r.json();
    if (!r.ok || String(out.success) !== 'true') throw 0;
    form.reset();
    status.textContent = 'Message sent. Thank you.';
  } catch {
    status.textContent = 'The email could not be sent. Use WhatsApp, or write to inbathamizhan30@gmail.com.';
  }
  buttons.forEach(x => x.disabled = false);
});

// resume viewer (an image, so it shows on phones too)
let viewer;
$$('a[href$="Resume.pdf"]:not([download])').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  if (!viewer) {
    viewer = document.createElement('dialog');
    viewer.className = 'resume';
    viewer.setAttribute('aria-label', 'Resume');
    viewer.innerHTML = '<div><a href="assets/Inbathamizhan-S-Resume.pdf" download>Download PDF</a><button type="button">Close</button></div><img src="assets/resume.png" alt="Resume of Inbathamizhan S">';
    document.body.append(viewer);
    $('button', viewer).addEventListener('click', () => viewer.close());
  }
  viewer.showModal();
}));

// goal planner
$$('.goals button').forEach(b => b.addEventListener('click', () => {
  $$('.goals button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.plan').forEach(p => p.hidden = p.dataset.plan !== b.dataset.goal);
}));
