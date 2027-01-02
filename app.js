(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const iso = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const today = iso(new Date());
  const plus = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  // The home page is written once and read for weeks: what has passed disappears by itself.
  if (document.body.classList.contains('home')) $('.day').forEach(d => { if (d.dataset.date < today) d.remove(); });
  const films = $('.film'), form = document.getElementById('filters');

  // Share: WhatsApp, email, X and copy link, built from where the page is served, so the link works wherever it is sent.
  const enc = encodeURIComponent;
  const ICONS = {"whatsapp": "<svg class=\"ico\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/></svg>", "mail": "<svg class=\"ico\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z\"/></svg>", "x": "<svg class=\"ico\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z\"/></svg>", "link": "<svg class=\"ico\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z\"/></svg>", "more": "<svg class=\"ico\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path fill=\"currentColor\" d=\"M16 5l-1.42 1.42-1.59-1.59V16h-1.98V4.83L9.42 6.42 8 5l4-4 4 4zm4 5v11c0 1.1-.9 2-2 2H6c-1.11 0-2-.9-2-2V10c0-1.11.89-2 2-2h3v2H6v11h12V10h-3V8h3c1.1 0 2 .89 2 2z\"/></svg>"}; // filled in when the site is built
  $('details.menu.share').forEach(m => {
    const d = m.dataset, url = new URL(d.path, location.href).href, ics = new URL(d.ics, location.href).href;
    const item = (label, icon, href, kind) => `<li><a href="${href}" rel="noopener" title="${label}" data-goatcounter-click="share/${kind}/${d.ev}">${ICONS[icon]}<span class="sr">${label}</span></a></li>`;
    m.querySelector('ul').innerHTML =
      item('WhatsApp', 'whatsapp', `https://wa.me/?text=${enc(d.text + ' ' + url)}`, 'whatsapp') +
      item('Email', 'mail', `mailto:?subject=${enc(d.title)}&body=${enc(d.text + '\n\n' + url + '\n\nAdd it to your calendar: ' + ics)}`, 'email') +
      item('Post on X', 'x', `https://x.com/intent/post?text=${enc(d.text)}&url=${enc(url)}`, 'x') +
      `<li><button type="button" class="copy" title="Copy link" data-goatcounter-click="share/copy/${d.ev}">${ICONS.link}<span class="sr">Copy link</span></button></li>` +
      (navigator.share ? `<li><button type="button" class="native" title="More options">${ICONS.more}<span class="sr">More options</span></button></li>` : '') +
      '<li class="said" role="status"></li>';
    m.querySelector('.copy').addEventListener('click', async e => {
      const b = e.currentTarget;
      const said = m.querySelector('.said');
      try { await navigator.clipboard.writeText(url); said.textContent = 'Link copied'; b.classList.add('done'); }
      catch { prompt('Copy this link', url); }
      setTimeout(() => { said.textContent = ''; b.classList.remove('done'); }, 2500);
    });
    m.querySelector('.native')?.addEventListener('click', async () => {
      try { await navigator.share({ title: d.title, text: d.text, url }); } catch { /* the reader closed the share sheet */ }
    });
    m.hidden = false;
  });
  // one menu open at a time; Escape closes it and returns to its button
  $('details.menu').forEach(m => m.addEventListener('toggle', () => { if (m.open) $('details.menu[open]').forEach(o => { if (o !== m) o.open = false; }); }));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const m = document.activeElement?.closest('details.menu[open]');
    if (m) { m.open = false; m.querySelector('summary').focus(); }
  });
  if (!form) return;

  const box = document.querySelector('.filters'), count = document.getElementById('count'), none = document.getElementById('none');
  box.hidden = count.hidden = false;
  const read = () => Object.fromEntries([...new FormData(form)].filter(([, v]) => v));
  const wd = (new Date(today + 'T12:00:00Z').getUTCDay() + 6) % 7; // Monday is 0
  const range = { today: [today, today], week: [today, plus(today, 6)], weekend: wd === 6 ? [today, today] : [wd === 5 ? today : plus(today, 5 - wd), plus(today, 6 - wd)] };

  function apply(write) {
    const f = read(), r = range[f.when];
    let n = 0;
    films.forEach(x => {
      const d = x.dataset;
      const ok = (!r || (d.date >= r[0] && d.date <= r[1])) && (!f.on || d.date === f.on) && (!f.venue || d.venue === f.venue)
        && (!f.lang || d.lang.split('|').includes(f.lang)) && (!f.strand || d.strand === f.strand) && (!f.format || d.format === f.format)
        && (!f.free || d.free === '1') && (!f.nonstop || d.nonstop === 'yes') && (!f.q || f.q.toLowerCase().split(/\s+/).every(w => d.text.includes(w)));
      x.hidden = !ok; n += ok;
    });
    $('.day').forEach(d => { d.hidden = !d.querySelector('.film:not([hidden])'); });
    none.hidden = n > 0;
    const k = Object.keys(f).length;
    count.textContent = k ? `${n} of ${films.length} screenings` : `${films.length} screenings`;
    document.getElementById('active').textContent = k ? `(${k} on)` : '';
    if (write) { const q = new URLSearchParams(f).toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); }
  }
  for (const [k, v] of new URLSearchParams(location.search)) {
    const el = form.elements[k];
    if (el && el.type === 'checkbox') el.checked = v === '1'; else if (el) el.value = v;
  }
  box.open = matchMedia('(min-width:46rem)').matches || Object.keys(read()).length > 0;
  form.addEventListener('input', () => apply(true));
  form.addEventListener('submit', ev => ev.preventDefault());
  form.addEventListener('reset', () => setTimeout(() => apply(true)));
  apply(false);
})();

// Glimpses: the arrows scroll the strip by about one screenful. Without this script the strip still scrolls by hand.
(() => {
  document.querySelectorAll('.glimpses').forEach(g => {
    const strip = g.querySelector('.strip'), nav = g.querySelector('.glimpses-nav');
    const prev = nav.querySelector('.prev'), next = nav.querySelector('.next');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = dir => strip.scrollBy({ left: dir * strip.clientWidth * 0.85, behavior: still ? 'auto' : 'smooth' });
    const ends = () => { prev.disabled = strip.scrollLeft < 4; next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 4; };
    prev.onclick = () => go(-1); next.onclick = () => go(1);
    strip.addEventListener('scroll', ends, { passive: true });
    strip.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') { ev.preventDefault(); go(1); } if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(-1); } });
    nav.hidden = false; ends();
  });
})();

// Feedback: the message opens in the reader's own email, addressed to the newsletter. Nothing is sent from here.
(() => {
  document.querySelectorAll('form.feedback').forEach(f => f.addEventListener('submit', ev => {
    ev.preventDefault();
    const t = f.elements.message.value.trim();
    if (!t) return;
    const enc = encodeURIComponent;
    location.href = `mailto:${f.dataset.to}?subject=${enc(f.dataset.subject)}&body=${enc(t + '\n\n(Sent from ' + location.href + ')')}`;
  }));
})();
