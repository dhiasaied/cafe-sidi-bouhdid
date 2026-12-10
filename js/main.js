// Café Sidi Bouhdid: the closed menu book, its opening and closing, and
// navigation once it is open (contents, arrows, keyboard, drag, swipe, #links).
(function () {
'use strict';
const { computeLayout, createBook } = window.CSB;

const $ = (id) => document.getElementById(id);
const app = $('app');
const bookEl = $('book');
const pagesEl = $('pages');
const cover = $('cover');
const COVER_MS = 1300;   // matches the cover transition in book.css
const FLIP_MS = 900;
const STAGGER_MS = 120;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pageIds = [...pagesEl.querySelectorAll(':scope > .page')].map((p) => p.id);

let state = 'closed'; // closed | opening | open | closing
let timer = 0;

const book = createBook({
  app, book: bookEl, pagesEl,
  canNavigate: () => state === 'open',
  onChange(s) {
    const [a, b] = s.pages;
    $('page-count').textContent = b !== undefined ? `Pages ${a + 1}–${b + 1} sur ${s.total}` : `Page ${a + 1} sur ${s.total}`;
    $('prev').disabled = s.atStart;
    $('next').disabled = s.atEnd;
    if (state === 'open' && location.hash.slice(1) !== s.id) history.replaceState(null, '', `#${s.id}`);
  },
});

function setState(next) {
  state = next;
  if (next === 'closed' || next === 'open') app.dataset.state = next;
  const isOpen = next === 'open' || next === 'opening';
  pagesEl.inert = !isOpen;
  cover.setAttribute('aria-expanded', String(isOpen));
  cover.tabIndex = isOpen ? -1 : 0;
}

function openBook(target) {
  if (state === 'open') { if (target) book.goTo(target); return; }
  if (state !== 'closed') return;
  clearTimeout(timer);
  setState('opening');
  app.dataset.state = 'open';
  timer = setTimeout(() => {
    setState('open');
    if (target && target !== 'sommaire') book.goTo(target);
    else history.replaceState(null, '', '#sommaire');
    bookEl.focus({ preventScroll: true });
    setTimeout(() => book.hintCorner(), 500);
  }, reduceMotion() ? 0 : COVER_MS);
}

function closeBook() {
  if (state !== 'open') return;
  clearTimeout(timer);
  setState('closing');
  // Turn back to the first spread before the cover swings shut
  const spreads = book.mode === 'spread' ? Math.floor(book.page / 2) : 0;
  const wait = reduceMotion() ? 0
    : book.mode === 'spread' ? (spreads ? FLIP_MS + (spreads - 1) * STAGGER_MS + 80 : 0)
    : (book.page ? 620 : 0);
  book.goToPage(0);
  timer = setTimeout(() => {
    app.dataset.state = 'closed';
    history.replaceState(null, '', location.pathname + location.search);
    timer = setTimeout(() => { setState('closed'); cover.focus({ preventScroll: true }); }, reduceMotion() ? 0 : COVER_MS);
  }, wait);
}

// ---------- layout ----------
function applyLayout() {
  const L = computeLayout();
  const root = document.documentElement.style;
  root.setProperty('--page-w', `${L.pageW}px`);
  root.setProperty('--page-h', `${L.pageH}px`);
  book.setMode(L.mode);
  [$('stage'), bookEl, pagesEl].forEach((el) => { el.scrollTop = 0; el.scrollLeft = 0; });
}
let resizeT = 0;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(applyLayout, 120); });
// First layout without animation (otherwise the book would visibly slide into place)
app.classList.add('no-anim');
applyLayout();
setState('closed');
requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('no-anim')));

// ---------- events ----------
cover.addEventListener('click', () => openBook());
$('open-btn').addEventListener('click', () => openBook());
$('close-btn').addEventListener('click', closeBook);
$('toc-btn').addEventListener('click', () => book.goTo('sommaire'));
$('prev').addEventListener('click', () => book.prev());
$('next').addEventListener('click', () => book.next());

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go]');
  if (!link) return;
  e.preventDefault();
  openBook(link.dataset.go);
  if (state === 'open') book.goTo(link.dataset.go);
});

// Swipe left on the closed cover opens the menu (touch screens)
let swipe = null;
cover.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') swipe = { x: e.clientX, y: e.clientY }; }, { passive: true });
cover.addEventListener('pointerup', (e) => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x; const dy = e.clientY - swipe.y;
  swipe = null;
  if (dx < -50 && Math.abs(dx) > Math.abs(dy) * 1.4) openBook();
}, { passive: true });

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (state === 'closed') {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); openBook(); }
    return;
  }
  if (state !== 'open') return;
  if (e.key === 'Escape') { e.preventDefault(); closeBook(); }
  else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); book.next(); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    if (book.page === 0) closeBook(); else book.prev();
  }
  else if (e.key === 'Home') { e.preventDefault(); book.goToPage(0); }
  else if (e.key === 'End') { e.preventDefault(); book.goToPage(Number.MAX_SAFE_INTEGER); }
});

window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (pageIds.includes(id)) openBook(id);
  else if (!id) closeBook();
});

// A link such as index.html#pizzas opens the menu straight at that page
const startId = location.hash.slice(1);
if (pageIds.includes(startId)) setTimeout(() => openBook(startId), 350);

// ---------- icons ----------
function icons() { window.lucide?.createIcons({ attrs: { 'stroke-width': 1.8 } }); }
if (window.lucide) icons(); else window.addEventListener('load', icons);

window.__menu = { book, open: openBook, close: closeBook, get state() { return state; } }; // for tests
})();
