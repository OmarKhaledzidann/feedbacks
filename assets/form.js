const TEXT_MIN = 20;
const NAME_MIN = 4;

const form = document.querySelector('.feedback-form');
const thanks = document.querySelector('[data-thanks]');
const field = (name) => form.elements.namedItem(name);
const value = (name) => (field(name)?.value ?? '').trim();
const currentProgram = () => PROGRAMS.find((p) => p.id === value('program')) ?? PROGRAMS[0];

// Program cards and star inputs are built once; their labels are refreshed on language change.
const programBox = form.querySelector('[data-programs]');
PROGRAMS.forEach((program, i) => {
  programBox.append(
    el(
      'label',
      { class: `option option-${program.color}` },
      el('input', { type: 'radio', name: 'program', value: program.id, checked: i === 0 }),
      el('span', {}, el('strong', { 'data-program-name': program.id })),
    ),
  );
});

const starBox = form.querySelector('[data-stars]');
for (let n = 1; n <= 5; n++) {
  const label = el('label', {}, el('input', { type: 'radio', name: 'rating', value: String(n), class: 'sr-only' }), el('span', { 'aria-hidden': 'true', text: '★' }), el('span', { class: 'sr-only', 'data-star-label': n }));
  label.addEventListener('mouseenter', () => paintStars(n));
  label.addEventListener('mouseleave', () => paintStars());
  starBox.append(label);
}

function paintStars(hover) {
  const level = hover ?? Number(value('rating'));
  starBox.querySelectorAll('label').forEach((label, i) => label.classList.toggle('on', i < level));
}

function renderProgram() {
  const lang = currentLang();
  const program = currentProgram();
  form.querySelector('[data-question="likedMost"]').textContent = program.questions.likedMost[lang];
  form.querySelector('[data-question="improve"]').textContent = program.questions.improve[lang];
}

function renderLabels() {
  const lang = currentLang();
  PROGRAMS.forEach((p) => (form.querySelector(`[data-program-name="${p.id}"]`).textContent = `${p.icon} ${p.name[lang]}`));
  form.querySelectorAll('[data-star-label]').forEach((s) => (s.textContent = t(s.dataset.starLabel === '1' ? 'star' : 'stars', { n: s.dataset.starLabel })));
  form.querySelector('[data-text-hint]').textContent = t('textHint', { n: TEXT_MIN });
  renderProgram();
  showErrors([]);
}

function renderConsent() {
  form.querySelector('[data-name-optional]').hidden = value('consent') === 'named';
}

function updateCounter() {
  form.querySelector('[data-counter]').textContent = `${field('text').value.length} / 2000`;
}

// Prefill from ?program=… so you can share one link per program.
const params = new URLSearchParams(location.search);
const preset = form.querySelector(`input[name="program"][value="${CSS.escape(params.get('program') ?? '')}"]`);
if (preset) preset.checked = true;
renderProgram();
form.querySelector('[data-demo-notice]').hidden = Boolean(APPS_SCRIPT_URL);

form.addEventListener('change', (e) => {
  if (e.target.name === 'program') renderProgram();
  if (e.target.name === 'rating') {
    paintStars();
    showReaction(Number(value('rating')));
  }
  if (e.target.name === 'consent') {
    renderConsent();
    if (field('name').hasAttribute('aria-invalid')) showNameError(!nameIsValid());
  }
});
field('text').addEventListener('input', updateCounter);
document.addEventListener('langchange', () => {
  renderLabels();
  if (!celebrate.hidden && celebrate.dataset.key) celebrate.querySelector('[data-celebrate-text]').textContent = t(celebrate.dataset.key);
});

const REACTIONS = {
  5: { tone: 'party', face: '🎉', key: 'shawarma5' },
  3: { tone: 'mid', face: '🥪', key: 'shawarma3' },
  1: { tone: 'sad', face: '😢', key: 'shawarma1' },
};

const celebrate = document.querySelector('[data-celebrate]');
let celebrateReturn = null;

function fillConfetti(tone) {
  const fx = celebrate.querySelector('[data-celebrate-fx]');
  fx.replaceChildren();
  if (tone === 'sad' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const count = tone === 'party' ? 90 : 28;
  const colors = ['#ffd23f', '#3b5bfd', '#ff5a7a', '#1f9d55', '#fffdf7'];
  for (let i = 0; i < count; i++) {
    fx.append(el('span', {
      class: 'confetti',
      style: `--x:${(Math.random() * 100).toFixed(2)}vw;--d:${(Math.random() * 1.6).toFixed(2)}s;--c:${colors[i % colors.length]};--s:${8 + Math.random() * 10}px`,
    }));
  }
}

function showReaction(rating) {
  const reaction = REACTIONS[rating];
  if (!reaction) {
    hideReaction();
    return;
  }
  celebrate.dataset.tone = reaction.tone;
  celebrate.dataset.key = reaction.key;
  celebrate.querySelector('[data-celebrate-face]').textContent = reaction.face;
  celebrate.querySelector('[data-celebrate-text]').textContent = t(reaction.key);
  fillConfetti(reaction.tone);
  celebrate.hidden = false;
  celebrateReturn = document.activeElement;
  celebrate.querySelector('[data-celebrate-close]').focus();
}

function hideReaction() {
  if (celebrate.hidden) return;
  celebrate.hidden = true;
  celebrate.querySelector('[data-celebrate-fx]').replaceChildren();
  delete celebrate.dataset.key;
  if (celebrateReturn instanceof HTMLElement) celebrateReturn.focus();
}

celebrate.querySelector('[data-celebrate-close]').addEventListener('click', hideReaction);
celebrate.addEventListener('click', (e) => {
  if (e.target === celebrate) hideReaction();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !celebrate.hidden) hideReaction();
});

// A name is required when publishing "with my name"; any name entered must be at least NAME_MIN characters.
function nameIsValid() {
  const name = value('name');
  if (!name && value('consent') !== 'named') return true;
  return [...name].length >= NAME_MIN;
}

function showNameError(show) {
  const p = form.querySelector('[data-error-for="name"]');
  p.textContent = t('errName');
  p.hidden = !show;
  if (show) field('name').setAttribute('aria-invalid', 'true');
  else field('name').removeAttribute('aria-invalid');
}

field('name').addEventListener('blur', () => {
  if (value('name')) showNameError(!nameIsValid());
});
field('name').addEventListener('input', () => {
  if (field('name').hasAttribute('aria-invalid') && nameIsValid()) showNameError(false);
});

function validate() {
  const errors = [];
  if (!value('rating')) errors.push(['rating', t('errRating')]);
  if (value('text').length < TEXT_MIN) errors.push(['text', t('errText', { n: TEXT_MIN })]);
  if (!nameIsValid()) errors.push(['name', t('errName')]);
  if (!isLinkedInUrl(value('linkedin'))) errors.push(['linkedin', t('errLinkedin')]);
  return errors;
}

function showErrors(errors) {
  form.querySelectorAll('[data-error-for]').forEach((p) => (p.hidden = true));
  form.querySelectorAll('[aria-invalid]').forEach((input) => input.removeAttribute('aria-invalid'));
  for (const [name, message] of errors) {
    const p = form.querySelector(`[data-error-for="${name}"]`);
    p.textContent = message;
    p.hidden = false;
    if (name !== 'rating') field(name).setAttribute('aria-invalid', 'true');
  }
  const summary = form.querySelector('[data-error-summary]');
  summary.hidden = errors.length === 0;
  form.querySelector('[data-error-list]').replaceChildren(...errors.map(([, message]) => el('li', { text: message })));
  if (errors.length) summary.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function send(payload) {
  if (!APPS_SCRIPT_URL) {
    console.info('Demo mode, not sent:', payload);
    return new Promise((resolve) => setTimeout(resolve, 500));
  }
  // text/plain avoids a CORS preflight, which Apps Script doesn't support.
  const response = await fetch(APPS_SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!data.ok) throw new Error(data.error || 'server');
}

function showThanks(payload) {
  const program = PROGRAMS.find((p) => p.id === payload.program);
  const note = thanks.querySelector('[data-thanks-note]');
  note.className = `note note-${program.color}`;
  thanks.querySelector('[data-thanks-stars]').textContent = '★'.repeat(payload.rating) + '☆'.repeat(5 - payload.rating);
  const text = thanks.querySelector('[data-thanks-text]');
  text.textContent = payload.text;
  text.lang = payload.lang;
  thanks.querySelector('[data-thanks-public]').hidden = payload.consent === 'private';
  thanks.querySelector('[data-thanks-private]').hidden = payload.consent !== 'private';

  form.hidden = true;
  thanks.hidden = false;
  void note.offsetWidth;
  note.classList.add('pinning');
  thanks.focus();
  thanks.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errors = validate();
  showErrors(errors);
  if (errors.length) return;

  const text = value('text');
  const payload = {
    program: value('program'),
    rating: Number(value('rating')),
    text,
    lang: detectTextLang(text),
    consent: value('consent'),
    name: value('name'),
    role: value('role'),
    linkedin: value('linkedin'),
    likedMost: value('likedMost'),
    improve: value('improve'),
    website: value('website'),
  };

  const button = form.querySelector('[data-submit]');
  const formError = form.querySelector('[data-error-for="form"]');
  button.disabled = true;
  button.textContent = t('submitting');
  formError.hidden = true;
  try {
    await send(payload);
    showThanks(payload);
  } catch (error) {
    formError.textContent = error instanceof TypeError ? t('errNetwork') : t('errGeneric');
    formError.hidden = false;
  } finally {
    button.disabled = false;
    button.textContent = t('submit');
  }
});

thanks.querySelector('[data-again]').addEventListener('click', () => {
  const program = value('program');
  form.reset();
  form.querySelector(`input[name="program"][value="${program}"]`).checked = true;
  renderProgram();
  paintStars();
  hideReaction();
  renderConsent();
  updateCounter();
  thanks.hidden = true;
  form.hidden = false;
  field('text').focus();
});
