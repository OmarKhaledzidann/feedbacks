// Shown only while APPS_SCRIPT_URL is empty, so the page isn't blank before setup.
const SAMPLE_NOTES = [
  { id: 's1', timestamp: '2026-11-20', program: 'playwright', edition: 'cohort-3', name: 'Sample Learner', role: 'QA Engineer @ Example Co', linkedin: 'https://www.linkedin.com/in/example', rating: 5, text: 'Sample note: the course took me from manual testing to writing a full Playwright suite with fixtures and CI in a few weeks.', lang: 'en', consent: 'named', featured: true },
  { id: 's2', timestamp: '2026-11-18', program: 'playwright', edition: 'cohort-3', name: 'متعلّم تجريبي', role: 'Software Tester', rating: 5, text: 'رأي تجريبي: أول مرة أفهم الـ Page Object Model بجد. الشرح كان عملي جداً والتطبيقات قريبة من الشغل الحقيقي.', lang: 'ar', consent: 'named' },
  { id: 's3', timestamp: '2026-10-02', program: 'playwright', edition: 'cohort-2', rating: 4, text: "Sample note: great pace and very practical. I'd love one more session on API testing.", lang: 'en', consent: 'anonymous' },
  { id: 's4', timestamp: '2026-11-25', program: 'mentorship', edition: 'career', name: 'متعلّمة تجريبية', role: 'QA Engineer', rating: 5, text: 'رأي تجريبي: الجلسة وضّحتلي خطوات واضحة عشان أنقل لـ SDET في ست شهور. أحسن جلسة حضرتها.', lang: 'ar', consent: 'named', featured: true },
  { id: 's5', timestamp: '2026-11-10', program: 'mentorship', edition: 'mock-interview', name: 'Sample Mentee', rating: 5, text: 'Sample note: the mock interview felt real and the feedback afterwards was specific and actionable.', lang: 'en', consent: 'named' },
];

const wall = {
  notes: null,
  error: false,
  tab: PROGRAMS[0].id,
  filter: 'all',
};

/** Re-apply privacy rules on the client too, in case the Sheet is misconfigured. */
function cleanNotes(rows) {
  return rows
    .filter((r) => r && r.consent !== 'private' && r.text && r.rating >= 1 && r.rating <= 5)
    .map((r) => {
      const anonymous = r.consent === 'anonymous' || !r.name;
      return {
        ...r,
        name: anonymous ? null : r.name,
        role: anonymous ? null : r.role,
        linkedin: !anonymous && r.linkedin && isLinkedInUrl(r.linkedin) ? r.linkedin : null,
        lang: r.lang === 'ar' || r.lang === 'en' ? r.lang : detectTextLang(r.text),
      };
    })
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || String(b.timestamp).localeCompare(String(a.timestamp)));
}

async function loadNotes() {
  if (!APPS_SCRIPT_URL) {
    wall.notes = cleanNotes(SAMPLE_NOTES);
    document.querySelector('[data-sample-notice]').hidden = false;
    return renderWall();
  }
  try {
    const response = await fetch(APPS_SCRIPT_URL);
    const data = await response.json();
    if (!data.ok) throw new Error(data.error);
    wall.notes = cleanNotes(data.feedbacks);
  } catch (error) {
    console.error(error);
    wall.error = true;
  }
  renderWall();
}

function tiltFor(id) {
  let hash = 0;
  for (const ch of String(id)) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return ((Math.abs(hash) % 51) - 25) / 10;
}

function initials(name) {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((p) => [...p][0]).join('').toUpperCase();
}

function renderNote(note, program) {
  const lang = currentLang();
  const name = note.name || t('anonymous');
  const edition = program.editions.find((e) => e.id === note.edition);
  const date = new Date(note.timestamp);

  const stars = el('span', { class: 'stars', role: 'img', 'aria-label': t('ratingLabel', { n: note.rating }) });
  for (let i = 1; i <= 5; i++) stars.append(el('span', { class: i > note.rating ? 'off' : null, text: '★' }));

  return el(
    'article',
    { class: `note note-${program.color}${note.featured ? ' note-featured' : ''}`, style: `--rot: ${tiltFor(note.id)}deg`, 'data-note': '', 'data-lang': note.lang },
    el('span', { class: note.featured ? 'pin' : 'tape', 'aria-hidden': 'true' }),
    el('div', { class: 'note-top' }, stars, note.featured ? el('span', { class: 'badge', text: t('featured') }) : null),
    el('blockquote', { lang: note.lang, dir: note.lang === 'ar' ? 'rtl' : 'ltr', text: note.text }),
    el(
      'footer',
      {},
      el('span', { class: 'avatar', 'aria-hidden': 'true', text: initials(note.name) }),
      el(
        'div',
        { class: 'who' },
        note.linkedin
          ? el('a', { class: 'name', href: note.linkedin, target: '_blank', rel: 'noopener noreferrer', dir: 'auto', text: `${name} ↗` })
          : el('span', { class: 'name', dir: 'auto', text: name }),
        note.role ? el('span', { class: 'role', dir: 'auto', text: note.role }) : null,
      ),
    ),
    el(
      'p',
      { class: 'meta' },
      edition ? el('span', { class: 'edition', text: edition[lang] }) : null,
      Number.isNaN(date.valueOf()) ? null : el('time', { text: date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short', year: 'numeric' }) }),
    ),
  );
}

function renderStats(program, notes) {
  const count = notes.length;
  const avg = count ? notes.reduce((sum, n) => sum + n.rating, 0) / count : 0;
  const editions = new Set(notes.map((n) => n.edition).filter(Boolean)).size;
  const avgText = count ? formatNumber(avg, 1) : '–';

  if (!program.report) {
    const stat = (value, label) => el('div', { class: 'stat' }, el('strong', { text: value }), el('span', { text: label }));
    return el('div', { class: 'stats' }, stat(formatNumber(count), t('statNotes')), stat(`${avgText} ★`, t('statAverage')), stat(formatNumber(editions), program.editionLabel[currentLang()]));
  }

  const chart = el('div', { class: 'bar-chart', dir: 'ltr', 'aria-hidden': 'true' });
  for (const r of [5, 4, 3, 2, 1]) {
    const n = notes.filter((x) => x.rating === r).length;
    if (!n) continue;
    const tone = r >= 4 ? 'pass' : r === 3 ? 'warn' : 'fail';
    chart.append(el('span', { class: `segment segment-${tone}`, style: `flex-grow: ${n}`, text: `${r}★` }));
  }

  const terminal = el('div', { class: 'terminal', dir: 'ltr', 'aria-hidden': 'true' }, el('b', { text: '$ ' }), 'npx playwright test feedback --reporter=wall');
  return el(
    'div',
    { class: 'report', 'data-report': '' },
    terminal,
    el(
      'div',
      { class: 'pills' },
      el('span', { class: 'pill pill-pass', text: `✓ ${t('reportPassed', { n: formatNumber(count) })}` }),
      el('span', { class: 'pill', text: t('reportAverage', { n: avgText }) }),
      el('span', { class: 'pill', text: t('reportCohorts', { n: formatNumber(editions) }) }),
    ),
    chart,
  );
}

function renderWall() {
  const root = document.querySelector('[data-wall]');
  const lang = currentLang();
  if (wall.error) return root.replaceChildren(el('p', { class: 'empty', text: t('loadError') }));
  if (!wall.notes) return root.replaceChildren(el('p', { class: 'empty', text: t('loading') }));

  document.querySelector('[data-totals]').textContent = t('totals', { count: formatNumber(wall.notes.length) });

  const tablist = el('div', { class: 'tablist', role: 'tablist' });
  for (const program of PROGRAMS) {
    const count = wall.notes.filter((n) => n.program === program.id).length;
    const selected = program.id === wall.tab;
    const tab = el(
      'button',
      { class: 'tab', type: 'button', role: 'tab', id: `tab-${program.id}`, 'aria-selected': String(selected), 'aria-controls': 'panel', tabindex: selected ? '0' : '-1', 'data-tab': program.id, style: `--tab-bg: var(--note-${program.color})` },
      el('span', { class: 'icon', 'aria-hidden': 'true', text: program.icon }),
      el('span', { class: 'tab-name', text: program.name[lang] }),
      el('span', { class: 'count', text: String(count) }),
    );
    tab.addEventListener('click', () => selectTab(program.id));
    tablist.append(tab);
  }
  tablist.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const index = PROGRAMS.findIndex((p) => p.id === wall.tab);
    const next = PROGRAMS[(index + step * (lang === 'ar' ? -1 : 1) + PROGRAMS.length) % PROGRAMS.length];
    selectTab(next.id);
    document.getElementById(`tab-${next.id}`).focus();
  });

  const program = PROGRAMS.find((p) => p.id === wall.tab);
  const notes = wall.notes.filter((n) => n.program === program.id);
  const visible = notes.filter((n) => wall.filter === 'all' || n.lang === wall.filter);

  const grid = visible.length
    ? el('div', { class: 'grid' }, ...visible.map((n) => renderNote(n, program)))
    : el('p', { class: 'empty', text: notes.length ? t('emptyFiltered') : t('empty') });

  const panel = el(
    'section',
    { class: 'panel', role: 'tabpanel', id: 'panel', 'aria-labelledby': `tab-${program.id}` },
    el(
      'div',
      { class: 'panel-head' },
      el('div', {}, el('h2', { text: `${program.icon} ${program.name[lang]}` }), el('p', { text: program.tagline[lang] })),
      el('a', { class: 'btn', href: `feedback.html?program=${program.id}`, text: t('cta') }),
    ),
    renderStats(program, notes),
    grid,
  );

  root.replaceChildren(tablist, panel);
}

function selectTab(id) {
  wall.tab = id;
  history.replaceState(null, '', `#${id}`);
  renderWall();
}

const hashTab = decodeURIComponent(location.hash.slice(1));
if (PROGRAMS.some((p) => p.id === hashTab)) wall.tab = hashTab;

document.querySelectorAll('[data-lang-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    wall.filter = button.dataset.langFilter;
    document.querySelectorAll('[data-lang-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    renderWall();
  });
});

document.addEventListener('langchange', renderWall);
loadNotes();
