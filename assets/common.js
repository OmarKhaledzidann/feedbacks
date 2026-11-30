// ---------------------------------------------------------------------------
// Settings: paste your Apps Script web app URL here (see README).
// While it's empty, the wall shows sample notes and the form doesn't send anything.
// ---------------------------------------------------------------------------
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwSXSDG4oCU-4G2B34WfEiPHfnPIRAs2CRdYdE5-7cW0RlEX1dQf-PiQ1D5r0J_PrEe/exec';

const PROGRAMS = [
  {
    id: 'playwright',
    icon: '🎭',
    color: 'yellow',
    report: true,
    name: { en: 'Playwright Course', ar: 'كورس Playwright' },
    tagline: { en: 'Software Testing Automation, the practical way.', ar: 'أتمتة اختبار السوفتوير، بشكل عملي.' },
    editionLabel: { en: 'Cohort', ar: 'الدفعة' },
    editions: [
      { id: 'cohort-1', en: 'Cohort 1', ar: 'الدفعة الأولى' },
      { id: 'cohort-2', en: 'Cohort 2', ar: 'الدفعة التانية' },
      { id: 'cohort-3', en: 'Cohort 3', ar: 'الدفعة التالتة' },
    ],
    questions: {
      likedMost: { en: 'What did you like most about the course?', ar: 'إيه أكتر حاجة عجبتك في الكورس؟' },
      improve: { en: 'What should be improved for the next cohort?', ar: 'إيه اللي محتاج يتحسّن في الدفعة الجاية؟' },
    },
  },
  {
    id: 'mentorship',
    icon: '🧭',
    color: 'blue',
    report: false,
    name: { en: 'Mentorship Sessions', ar: 'جلسات الـ Mentorship' },
    tagline: { en: 'One-to-one sessions for your career and growth.', ar: 'جلسات one-to-one لشغلك ومستقبلك.' },
    editionLabel: { en: 'Session type', ar: 'نوع الجلسة' },
    editions: [
      { id: 'career', en: 'Career guidance', ar: 'توجيه في الكارير' },
      { id: 'cv-review', en: 'CV & LinkedIn review', ar: 'مراجعة الـ CV واللينكدإن' },
      { id: 'mock-interview', en: 'Mock interview', ar: 'إنترفيو تجريبي' },
    ],
    questions: {
      likedMost: { en: 'What was most helpful in the session?', ar: 'إيه أكتر حاجة فادتك في الجلسة؟' },
      improve: { en: 'What could make the next session better?', ar: 'إيه اللي ممكن يخلّي الجلسة الجاية أحسن؟' },
    },
  },
];

const STRINGS = {
  en: {
    siteName: 'The Feedback Wall',
    navWall: 'The wall',
    navForm: 'Leave a note',
    switchLang: 'العربية',
    toggleTheme: 'Toggle dark mode',
    footer: 'Every note here was written by a real learner and pinned after review.',

    wallEyebrow: 'Feedback, pinned by hand',
    wallTitle: 'Notes from the people',
    wallTitleAccent: "I've learned with",
    wallLede: 'Honest words from learners of the Playwright course and mentorship sessions, in Arabic and English.',
    cta: 'Leave your note',
    totals: '{count} notes so far',
    filterLabel: 'Language:',
    filterAll: 'All',
    loading: 'Loading notes…',
    loadError: "Couldn't load the notes right now. Please try again in a bit.",
    empty: 'No notes pinned here yet. Be the first!',
    emptyFiltered: 'No notes in this language yet.',
    featured: 'Featured',
    anonymous: 'Anonymous learner',
    ratingLabel: '{n} out of 5 stars',
    statNotes: 'notes',
    statAverage: 'average rating',
    reportPassed: '{n} passed',
    reportAverage: 'avg {n} ★',
    reportCohorts: '{n} cohorts',
    sampleNotice: 'Showing sample notes. Add your Apps Script URL in assets/common.js to show real feedback.',

    formEyebrow: 'Your turn',
    formTitle: 'Leave a note on the wall',
    formLede: "Write in Arabic or English, whichever feels natural. Every note is reviewed before it's pinned.",
    program: 'Which program?',
    edition: 'Cohort / session',
    editionNone: 'Not sure / other',
    rating: 'How would you rate it?',
    star: '{n} star',
    stars: '{n} stars',
    text: 'Your note',
    textHint: 'This is what appears on the wall. At least {n} characters.',
    textPlaceholder: 'What changed for you? What would you tell a friend?',
    name: 'Your name',
    role: 'Role & company',
    rolePlaceholder: 'e.g. QA Engineer @ Acme',
    linkedin: 'LinkedIn profile URL',
    optional: '(optional)',
    consent: 'How can I show your note?',
    consentNamed: 'With my name',
    consentNamedHint: 'Name, role and LinkedIn appear on the note.',
    consentAnonymous: 'Anonymously',
    consentAnonymousHint: "Your words appear, your name doesn't.",
    consentPrivate: 'Keep it private',
    consentPrivateHint: 'Only I read it. It will never be published.',
    privateTitle: '🔒 Just between us',
    privateHint: 'These answers are never published. They help me improve.',
    submit: 'Pin my note',
    submitting: 'Pinning…',
    demoNotice: 'Demo mode: no Apps Script URL is set in assets/common.js, so nothing is sent.',
    errSummary: 'Please fix the highlighted fields.',
    errRating: 'Please pick a rating.',
    errText: 'Please write at least {n} characters.',
    errName: 'Please add your name, or choose to stay anonymous.',
    errLinkedin: 'Please enter a full linkedin.com URL, or leave it empty.',
    errNetwork: "Couldn't send your note. Check your connection and try again.",
    errGeneric: 'Something went wrong. Please try again.',
    thanksTitle: 'Thank you!',
    thanksBody: 'Your note is on its way to the wall. It will appear after a quick review.',
    thanksPrivate: 'Your note reached me privately. Thank you for being honest.',
    thanksWall: 'See the wall',
    thanksAgain: 'Write another note',
  },
  ar: {
    siteName: 'حيطة الآراء',
    navWall: 'الحيطة',
    navForm: 'سيب رأيك',
    switchLang: 'English',
    toggleTheme: 'الوضع الليلي',
    footer: 'كل رأي هنا كتبه متعلّم حقيقي، واتعلّق بعد ما اتراجع.',

    wallEyebrow: 'آراء حقيقية، متعلّقة بإيدي',
    wallTitle: 'كلام الناس',
    wallTitleAccent: 'اللي اتعلّموا معايا',
    wallLede: 'آراء بجد من اللي حضروا كورس Playwright وجلسات الـ Mentorship، بالعربي والإنجليزي.',
    cta: 'اكتب رأيك',
    totals: '{count} رأي لحد دلوقتي',
    filterLabel: 'اللغة:',
    filterAll: 'الكل',
    loading: 'بنجيب الآراء…',
    loadError: 'معرفناش نجيب الآراء دلوقتي. جرّب تاني كمان شوية.',
    empty: 'لسه مفيش آراء هنا. خليك أول واحد!',
    emptyFiltered: 'مفيش آراء باللغة دي لسه.',
    featured: 'مميّز',
    anonymous: 'من غير اسم',
    ratingLabel: '{n} من 5 نجوم',
    statNotes: 'رأي',
    statAverage: 'متوسط التقييم',
    reportPassed: '{n} عدّوا',
    reportAverage: 'المتوسط {n} ★',
    reportCohorts: '{n} دفعات',
    sampleNotice: 'دي آراء تجريبية. حط رابط الـ Apps Script في assets/common.js عشان الآراء الحقيقية تظهر.',

    formEyebrow: 'دورك',
    formTitle: 'سيب رأيك على الحيطة',
    formLede: 'اكتب بالعربي أو بالإنجليزي، زي ما تحب. كل رأي بيتراجع قبل ما يتنشر.',
    program: 'أنهي برنامج؟',
    edition: 'الدفعة / الجلسة',
    editionNone: 'مش متأكد / حاجة تانية',
    rating: 'تقيّمه بكام؟',
    star: '{n} نجمة',
    stars: '{n} نجوم',
    text: 'رأيك',
    textHint: 'ده اللي هيظهر على الحيطة. {n} حرف على الأقل.',
    textPlaceholder: 'إيه اللي اتغيّر معاك؟ هتقول إيه لصاحبك عنه؟',
    name: 'اسمك',
    role: 'شغلك والشركة',
    rolePlaceholder: 'مثلاً: QA Engineer @ Acme',
    linkedin: 'لينك اللينكدإن بتاعك',
    optional: '(اختياري)',
    consent: 'تحب رأيك يظهر إزاي؟',
    consentNamed: 'باسمي',
    consentNamedHint: 'اسمك وشغلك واللينكدإن هيظهروا مع الرأي.',
    consentAnonymous: 'من غير اسم',
    consentAnonymousHint: 'كلامك هيظهر، واسمك لأ.',
    consentPrivate: 'خاص',
    consentPrivateHint: 'أنا بس اللي هقراه، ومش هيتنشر خالص.',
    privateTitle: '🔒 بيني وبينك',
    privateHint: 'الإجابات دي مش بتتنشر خالص، بس بتساعدني أتحسّن.',
    submit: 'علّق رأيي',
    submitting: 'بنعلّقه…',
    demoNotice: 'وضع تجريبي: لسه مفيش رابط Apps Script في assets/common.js، فمفيش حاجة هتتبعت.',
    errSummary: 'فيه كام حاجة محتاجة تتظبط.',
    errRating: 'اختار تقييم.',
    errText: 'اكتب {n} حرف على الأقل.',
    errName: 'اكتب اسمك، أو اختار إنه يظهر من غير اسم.',
    errLinkedin: 'حط لينك linkedin.com كامل، أو سيبه فاضي.',
    errNetwork: 'الرأي متبعتش. اتأكد من النت وجرّب تاني.',
    errGeneric: 'حصلت مشكلة. جرّب تاني.',
    thanksTitle: 'شكراً ليك!',
    thanksBody: 'رأيك في السكة للحيطة، وهيظهر بعد مراجعة سريعة.',
    thanksPrivate: 'رأيك وصلني وهيفضل بيني وبينك. شكراً على صراحتك.',
    thanksWall: 'شوف الحيطة',
    thanksAgain: 'اكتب رأي تاني',
  },
};

// ---------------------------------------------------------------------------
// Language & theme
// ---------------------------------------------------------------------------

function currentLang() {
  return document.documentElement.lang === 'ar' ? 'ar' : 'en';
}

function t(key, values) {
  const text = STRINGS[currentLang()][key] ?? key;
  return values ? text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '') : text;
}

function setLang(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  localStorage.setItem('lang', lang);
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
  document.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  document.title = `${t(document.body.dataset.titleKey)} · ${t('siteName')}`;
  document.dispatchEvent(new Event('langchange'));
}

function formatNumber(n, digits = 0) {
  return n.toLocaleString(currentLang() === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function detectTextLang(text) {
  const arabic = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return arabic > latin ? 'ar' : 'en';
}

function isLinkedInUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && /(^|\.)linkedin\.com$/i.test(url.hostname);
  } catch {
    return false;
  }
}

/** Small DOM helper: el('p', { class: 'x', text: 'hi' }, child1, child2) */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

document.addEventListener('DOMContentLoaded', () => {
  setLang(currentLang());

  document.querySelector('[data-lang-toggle]')?.addEventListener('click', () => setLang(currentLang() === 'ar' ? 'en' : 'ar'));
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  });
});
