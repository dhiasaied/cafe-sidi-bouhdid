// The menu book: two-page spreads with 3D page turns on wide screens, one page
// at a time on phones. Navigation: table of contents, arrows, keyboard,
// grab-a-corner dragging (desktop) and swipes (touch).
(function () {
'use strict';
const CSB = (window.CSB = window.CSB || {});

const FLIP_MS = 900;
const STAGGER_MS = 120;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function computeLayout() {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  // Two-page spread: leave room for the controls under the book and the footer
  const availH = vh - 64 - 30 - 48;
  let pageH = Math.min(availH, 860);
  let pageW = Math.min(pageH * 0.7, (vw - 120) / 2);
  pageH = Math.min(pageH, pageW * 1.5);
  if (vw >= 860 && pageW >= 340 && pageH >= 500) {
    return { mode: 'spread', pageW: Math.floor(pageW), pageH: Math.floor(pageH) };
  }
  // Single page (phones, tablets in portrait)
  const sw = Math.min(vw - 36, 560);
  const sh = Math.min(vh - 64 - 30 - 34, sw * 1.75);
  return { mode: 'single', pageW: Math.floor(sw), pageH: Math.floor(Math.max(sh, 360)) };
}

function createBook({ app, book, pagesEl, onChange, canNavigate = () => true }) {
  const pages = [...pagesEl.querySelectorAll(':scope > .page')];
  const P = pages.length;
  const S = P / 2; // spreads
  let mode = null;
  let cur = 0; // first visible page (even in spread mode)
  let sheets = [];
  let slots = [];
  let bases = {};
  let settleTimer = 0;

  // ---------- helpers ----------
  const spreadOf = (p) => Math.floor(p / 2);
  const indexOfId = (id) => pages.findIndex((el) => el.id === id);
  const groupId = (p) => {
    // nearest page at or before p that carries an id
    for (let i = p; i >= 0; i -= 1) if (pages[i].id) return pages[i].id;
    return 'sommaire';
  };
  const visiblePages = () => (mode === 'spread' ? [cur, cur + 1] : [cur]);

  function setInert() {
    const vis = new Set(visiblePages());
    pages.forEach((el, i) => {
      const hidden = !vis.has(i);
      el.inert = hidden;
      el.setAttribute('aria-hidden', hidden ? 'true' : 'false');
    });
  }

  function emit() {
    setInert();
    const vis = visiblePages();
    const id = groupId(vis[0]);
    onChange?.({ mode, pages: vis, total: P, id, atStart: cur === 0, atEnd: vis[vis.length - 1] >= P - 1 });
  }

  function cornerBtn(side) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `corner corner--${side}`;
    b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true');
    return b;
  }

  // ---------- spread mode ----------
  function zOrder(activeSet = new Map()) {
    sheets.forEach((sh, j) => {
      if (activeSet.has(j)) { sh.style.zIndex = String(100 + activeSet.get(j)); return; }
      sh.style.zIndex = sh.classList.contains('is-flipped') ? String(j + 1) : String(2 * S - j);
    });
  }

  function buildSpread() {
    pagesEl.textContent = '';
    bases.left = document.createElement('div'); bases.left.className = 'base base--left';
    bases.right = document.createElement('div'); bases.right.className = 'base base--right';
    bases.left.append(pages[0], cornerBtn('l'));
    bases.right.append(pages[P - 1], cornerBtn('r'));
    bases.left.querySelector('.corner').hidden = true; // nothing before page 1
    pagesEl.append(bases.left, bases.right);
    sheets = [];
    for (let j = 0; j < S - 1; j += 1) {
      const sh = document.createElement('div');
      sh.className = 'sheet';
      sh.dataset.sheet = String(j);
      const front = document.createElement('div'); front.className = 'face face--front';
      const back = document.createElement('div'); back.className = 'face face--back';
      front.append(pages[2 * j + 1], cornerBtn('r'));
      back.append(pages[2 * j + 2], cornerBtn('l'));
      sh.append(front, back);
      pagesEl.append(sh);
      sheets.push(sh);
    }
    bases.right.querySelector('.corner').hidden = true; // nothing after the last page
    cur -= cur % 2;
    sheets.forEach((sh, j) => sh.classList.toggle('is-flipped', j < spreadOf(cur)));
    zOrder();
  }

  function flipToSpread(t, animate = true) {
    const s = spreadOf(cur);
    t = Math.max(0, Math.min(S - 1, t));
    if (t === s) return;
    clearTimeout(settleTimer);
    const order = [];
    if (t > s) for (let j = s; j < t; j += 1) order.push(j);
    else for (let j = s - 1; j >= t; j -= 1) order.push(j);
    const fast = !animate || reduceMotion();
    const active = new Map(order.map((j, k) => [j, k]));
    zOrder(active);
    order.forEach((j, k) => {
      const run = () => {
        const sh = sheets[j];
        sh.classList.remove('is-dragging');
        sh.style.transform = '';
        sh.style.removeProperty('--shade');
        sh.classList.toggle('is-flipped', t > s);
        if (!fast) {
          sh.classList.remove('is-turning'); void sh.offsetWidth; sh.classList.add('is-turning');
        }
      };
      if (fast || k === 0) run(); else setTimeout(run, k * STAGGER_MS);
    });
    cur = t * 2;
    settleTimer = setTimeout(() => {
      sheets.forEach((sh) => sh.classList.remove('is-turning'));
      zOrder();
    }, fast ? 0 : FLIP_MS + order.length * STAGGER_MS);
    emit();
  }

  // Drag a page corner to turn it
  function setupDrag() {
    let drag = null;
    pagesEl.addEventListener('pointerdown', (e) => {
      const corner = e.target.closest('.corner');
      if (!corner || mode !== 'spread' || e.button !== 0 || !canNavigate()) return;
      const s = spreadOf(cur);
      const forward = corner.classList.contains('corner--r');
      const j = forward ? s : s - 1;
      if (j < 0 || j >= sheets.length) return;
      // only the currently visible corners are draggable
      const face = corner.parentElement;
      const isVisible = forward ? face === sheets[j].querySelector('.face--front') : face === sheets[j].querySelector('.face--back');
      if (!isVisible) return;
      e.preventDefault();
      corner.setPointerCapture(e.pointerId);
      drag = { j, forward, x0: e.clientX, angle: forward ? 0 : 180, moved: false, corner, w: pagesEl.offsetWidth / 2 };
      const sh = sheets[j];
      sh.classList.add('is-dragging');
      sh.style.zIndex = '200';
    });
    pagesEl.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x0;
      if (Math.abs(dx) > 4) drag.moved = true;
      const a = drag.forward ? Math.min(180, Math.max(0, (-dx / drag.w) * 90)) : Math.min(180, Math.max(0, 180 - (dx / drag.w) * 90));
      drag.angle = a;
      const sh = sheets[drag.j];
      sh.style.transform = `rotateY(${-a}deg)`;
      sh.style.setProperty('--shade', String(Math.sin((a * Math.PI) / 180) * 0.9));
    });
    const end = () => {
      if (!drag) return;
      const { j, forward, angle, moved } = drag;
      const sh = sheets[j];
      drag = null;
      const commit = !moved || (forward ? angle > 45 : angle < 135);
      if (commit) {
        flipToSpread(forward ? j + 1 : j);
      } else {
        sh.classList.remove('is-dragging');
        sh.style.transform = '';
        sh.style.removeProperty('--shade');
        setTimeout(() => zOrder(), FLIP_MS);
      }
    };
    pagesEl.addEventListener('pointerup', end);
    pagesEl.addEventListener('pointercancel', end);
  }

  // ---------- single mode ----------
  function buildSingle() {
    pagesEl.textContent = '';
    slots = pages.map((pg, i) => {
      const slot = document.createElement('div');
      slot.className = 'slot';
      slot.append(pg);
      slot.classList.toggle('is-hidden', i !== cur);
      pagesEl.append(slot);
      return slot;
    });
  }

  function turnToPage(t, animate = true) {
    t = Math.max(0, Math.min(P - 1, t));
    if (t === cur) return;
    const from = slots[cur]; const to = slots[t];
    slots.forEach((s) => s.classList.remove('turn-in', 'turn-out'));
    const fast = !animate || reduceMotion();
    slots.forEach((s, i) => s.classList.toggle('is-hidden', !(i === t || (!fast && i === cur))));
    if (!fast) {
      if (t > cur) { from.classList.add('turn-out'); to.style.zIndex = '1'; from.style.zIndex = '2'; }
      else { to.classList.add('turn-in'); to.style.zIndex = '2'; from.style.zIndex = '1'; }
      const done = () => {
        from.classList.remove('turn-out'); to.classList.remove('turn-in');
        if (slots.indexOf(from) !== cur) from.classList.add('is-hidden');
        from.style.zIndex = ''; to.style.zIndex = '';
      };
      setTimeout(done, 620);
    }
    to.querySelector('.page__inner')?.scrollTo(0, 0);
    cur = t;
    emit();
  }

  function setupSwipe() {
    let start = null;
    book.addEventListener('pointerdown', (e) => {
      if (mode !== 'single' || e.pointerType === 'mouse' || !canNavigate()) return;
      start = { x: e.clientX, y: e.clientY, t: performance.now() };
    }, { passive: true });
    book.addEventListener('pointerup', (e) => {
      if (!start || mode !== 'single') return;
      const dx = e.clientX - start.x; const dy = e.clientY - start.y;
      const quick = performance.now() - start.t < 700;
      start = null;
      if (quick && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) (dx < 0 ? api.next : api.prev)();
    }, { passive: true });
    book.addEventListener('pointercancel', () => { start = null; });
  }

  // ---------- public ----------
  const api = {
    get mode() { return mode; },
    get page() { return cur; },
    setMode(next) {
      if (next === mode) return;
      mode = next;
      app.dataset.mode = mode;
      if (mode === 'spread') buildSpread(); else buildSingle();
      emit();
    },
    goToPage(p, animate = true) {
      if (mode === 'spread') flipToSpread(spreadOf(p), animate);
      else turnToPage(p, animate);
    },
    goTo(id, animate = true) {
      const i = indexOfId(id);
      if (i >= 0) api.goToPage(i, animate);
      return i >= 0;
    },
    next() { api.goToPage(mode === 'spread' ? cur + 2 : cur + 1); },
    prev() { api.goToPage(mode === 'spread' ? cur - 2 : cur - 1); },
    hintCorner() {
      if (mode !== 'spread' || reduceMotion()) return;
      book.classList.add('hint-corner');
      setTimeout(() => book.classList.remove('hint-corner'), 1600);
    },
  };

  setupDrag();
  setupSwipe();
  return api;
}

Object.assign(CSB, { computeLayout, createBook });
})();
