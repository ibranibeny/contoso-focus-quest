// Focus Quest hands-on guidance: your own values in every command, and lab progress.
// Values and progress stay in this browser (localStorage); nothing is sent anywhere.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY_VALUES = 'fq-handson-values';
const KEY_DONE = 'fq-handson-done';
const DEFAULTS = { owner: 'your-github-user', repo: 'focus-quest-lab', rg: 'rg-focusquest-lab', loc: 'southeastasia' };
const PATTERNS = {
  owner: /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/,
  repo: /^[A-Za-z0-9._-]{1,100}$/,
  rg: /^[A-Za-z0-9._()-]{1,90}$/,
  loc: /^[a-z0-9]{2,40}$/,
};

const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } };

function initValues() {
  const stored = load(KEY_VALUES, {});
  const values = { ...DEFAULTS };
  for (const [k, v] of Object.entries(stored)) if (PATTERNS[k]?.test(v)) values[k] = v;
  const apply = () => {
    for (const span of $$('.v[data-v]')) span.textContent = values[span.dataset.v] ?? '';
    // Links to "your site" point at the reference build until a learner types their own user name.
    const custom = values.owner !== DEFAULTS.owner;
    for (const a of $$('a[data-href]')) {
      if (a.dataset.fallback === undefined) a.dataset.fallback = a.getAttribute('href') ?? '';
      a.href = custom ? a.dataset.href.replace(/\{(\w+)\}/g, (_, k) => encodeURIComponent(values[k] ?? '')) : a.dataset.fallback;
    }
  };
  for (const input of $$('.values input[data-v]')) {
    const k = input.dataset.v;
    input.value = values[k];
    input.addEventListener('input', () => {
      const v = input.value.trim();
      const ok = PATTERNS[k].test(v);
      input.setAttribute('aria-invalid', String(!ok));
      if (!ok) return;
      values[k] = v;
      save(KEY_VALUES, values);
      apply();
    });
  }
  $('#valuesReset')?.addEventListener('click', () => {
    Object.assign(values, DEFAULTS);
    save(KEY_VALUES, values);
    for (const i of $$('.values input[data-v]')) { i.value = values[i.dataset.v]; i.removeAttribute('aria-invalid'); }
    apply();
  });
  apply();
}

function initProgress() {
  const boxes = $$('input[data-lab]');
  if (!boxes.length) return;
  const known = new Set(boxes.map((b) => b.dataset.lab));
  const done = new Set(load(KEY_DONE, []).filter((id) => known.has(id)));
  const meter = $('#labMeter');
  const label = $('#labCount');
  const render = () => {
    for (const b of boxes) { b.checked = done.has(b.dataset.lab); b.closest('.lab')?.classList.toggle('is-done', b.checked); }
    for (const a of $$('.lab-index a[data-lab]')) a.classList.toggle('is-done', done.has(a.dataset.lab));
    if (meter) { meter.max = boxes.length; meter.value = done.size; }
    if (label) label.textContent = `${done.size} of ${boxes.length} labs done`;
  };
  for (const b of boxes) {
    b.addEventListener('change', () => {
      if (b.checked) done.add(b.dataset.lab); else done.delete(b.dataset.lab);
      save(KEY_DONE, [...done]);
      render();
    });
  }
  $('#progressReset')?.addEventListener('click', () => { done.clear(); save(KEY_DONE, []); render(); });
  render();
}

initValues();
initProgress();
