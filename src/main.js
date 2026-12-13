import { identity } from '../content.js';
import { detectLang, persistLang, dict, byPath } from './i18n.js';

let lang = detectLang();

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function setMeta(selector, value) {
  const node = $(selector);
  if (node) node.setAttribute('content', value);
}

function renderStaticText() {
  const d = dict(lang);
  $$('[data-i18n]').forEach((node) => {
    const value = byPath(d, node.dataset.i18n);
    if (typeof value === 'string') node.textContent = value;
  });
  $$('[data-i18n-aria]').forEach((node) => {
    const value = byPath(d, node.dataset.i18nAria);
    if (typeof value === 'string') node.setAttribute('aria-label', value);
  });
}

function renderLists() {
  const d = dict(lang);

  $('#about-body').replaceChildren(
    ...d.about.paragraphs.map((text) => el('p', null, text))
  );

  $('#focus-list').replaceChildren(
    ...d.focus.items.map((item) => {
      const li = el('li');
      li.append(el('span', 'focus-title', item.title), el('span', 'focus-desc', item.desc));
      return li;
    })
  );

  $('#demo-notes').replaceChildren(
    ...d.demo.footnotes.map((line) => el('p', null, line))
  );

  $('#project-list').replaceChildren(
    ...d.projects.items.map((item) => {
      const article = el('article');
      const head = el('div', 'project-head');
      head.append(
        el('span', 'project-code', item.code),
        el('span', 'project-tags mono', item.tags.join(' · '))
      );
      article.append(
        head,
        el('p', 'project-problem', item.problem),
        el('p', 'project-result', item.result)
      );
      return article;
    })
  );

  $('#notes-list').replaceChildren(
    ...d.notes.items.map((item) => {
      const li = el('li');
      li.append(
        el('span', 'note-title', item.title),
        el('span', 'note-year mono', item.year),
        el('span', 'note-summary', item.summary)
      );
      return li;
    })
  );
}

function renderLinks() {
  const d = dict(lang);
  const cvHref = d.requestCVLink;
  ['#cv-link', '#cv-link-2'].forEach((selector) => {
    const node = $(selector);
    if (node) node.setAttribute('href', cvHref);
  });
  const email = $('#contact-email');
  if (email) {
    email.setAttribute('href', `mailto:${identity.email}`);
    email.textContent = identity.email;
  }
}

function renderMeta() {
  const d = dict(lang);
  const displayName = lang === 'zh' ? identity.nameZh : identity.nameEn;
  document.title = d.meta.title;
  setMeta('meta[name="description"]', d.meta.description);
  setMeta('meta[property="og:title"]', d.meta.ogTitle);
  setMeta('meta[property="og:description"]', d.meta.ogDescription);
  setMeta('meta[property="og:site_name"]', displayName);
  setMeta('meta[name="twitter:title"]', d.meta.ogTitle);
  setMeta('meta[name="twitter:description"]', d.meta.ogDescription);
  setMeta('meta[name="author"]', displayName);
}

function renderLangState() {
  $$('.lang button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  });
}

function applyLanguage(next, animate = false) {
  lang = next;
  persistLang(lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

  if (animate) {
    document.body.classList.add('lang-switching');
    window.setTimeout(() => document.body.classList.remove('lang-switching'), 60);
  }

  renderStaticText();
  renderLists();
  renderLinks();
  renderMeta();
  renderLangState();
  if (demoApi && typeof demoApi.setDemoLanguage === 'function') {
    demoApi.setDemoLanguage();
  }
}

function initLangSwitch() {
  $$('.lang button').forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.lang;
      if (next !== lang) applyLanguage(next, true);
    });
  });
}

function initRail() {
  const label = $('#rail-label');
  if (!label || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const num = entry.target.querySelector('.section-num');
        label.textContent = `${num ? num.textContent : '--'} / ${entry.target.dataset.rail}`;
      });
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
  );
  $$('section[data-rail]').forEach((section) => observer.observe(section));
}

let demoApi = null;

function loadDemo() {
  import('./demo.js')
    .then((module) => {
      demoApi = module;
      module.initDemo();
    })
    .catch((error) => console.error('[demo] failed to load', error));
}

function scheduleDemo() {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadDemo, { timeout: 300 });
  } else {
    window.setTimeout(loadDemo, 0);
  }
}

applyLanguage(lang);
initLangSwitch();
initRail();
scheduleDemo();
