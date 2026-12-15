/* Intro GR Practice: app logic.
   Data lives in data/problems.js (window.SECTIONS, window.PROBLEMS).
   Progress is stored in the browser's localStorage only. */
(() => {
  'use strict';

  const STORE_KEY = 'grpractice.progress.v1';
  const SECTIONS = window.SECTIONS || [];
  const PROBLEMS = window.PROBLEMS || [];

  const MATH_OPTS = {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
    throwOnError: false,
  };

  const STATUS = {
    own:      { symbol: '●', label: 'Solved on my own' },
    hints:    { symbol: '◐', label: 'Needed hints' },
    solution: { symbol: '○', label: 'Needed the full solution' },
  };

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };

  // ---------- State ----------
  let progress = loadProgress();
  let currentId = null;
  let shown = 0;          // how many reveal stages are visible for the current problem
  let stages = [];

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); }
    catch (e) { /* storage may be unavailable (private mode); app still works */ }
  }

  function getProblem(id) { return PROBLEMS.find((p) => p.id === id); }

  function renderMath(node) {
    if (window.renderMathInElement) window.renderMathInElement(node, MATH_OPTS);
  }

  // ---------- Filtering ----------
  function filters() {
    return {
      level: Number($('#filter-level').value),
      hideDone: $('#filter-hide-done').checked,
    };
  }
  function passes(p, f) {
    if (f.level && p.level !== f.level) return false;
    if (f.hideDone && progress[p.id] && progress[p.id].status === 'own') return false;
    return true;
  }
  function visibleProblems() {
    const f = filters();
    return PROBLEMS.filter((p) => passes(p, f));
  }

  // ---------- Sidebar ----------
  function renderList() {
    const nav = $('#problem-list');
    nav.innerHTML = '';
    const f = filters();
    let any = false;

    SECTIONS.forEach((s) => {
      const items = PROBLEMS.filter((p) => p.section === s.id && passes(p, f));
      if (!items.length) return;
      any = true;
      nav.appendChild(el('div', 'section-title', s.name));
      items.forEach((p) => {
        const st = progress[p.id] && progress[p.id].status;
        const b = el('button', 'problem-link');
        b.type = 'button';
        b.dataset.id = p.id;
        if (p.id === currentId) b.setAttribute('aria-current', 'true');
        const sym = st ? STATUS[st].symbol : '·';
        const lbl = st ? STATUS[st].label : 'Not attempted';
        b.innerHTML =
          `<span class="status ${st || ''}" role="img" aria-label="${lbl}" title="${lbl}">${sym}</span>` +
          `<span class="ptitle"></span>` +
          `<span class="lvl" title="Difficulty ${p.level} of 3" aria-label="Difficulty ${p.level} of 3">${'★'.repeat(p.level)}</span>`;
        b.querySelector('.ptitle').textContent = p.title;
        b.addEventListener('click', () => { openProblem(p.id); closeDrawer(true); });
        nav.appendChild(b);
      });
    });

    if (!any) nav.appendChild(el('p', 'empty', 'No problems match the current filters.'));
    updateSummary();
  }

  function updateSummary() {
    const done = PROBLEMS.filter((p) => progress[p.id] && progress[p.id].status === 'own').length;
    const tried = PROBLEMS.filter((p) => progress[p.id]).length;
    $('#progress-summary').textContent =
      `${done} of ${PROBLEMS.length} solved on your own, ${tried} attempted`;
  }

  // ---------- Problem view ----------
  function buildStages(p) {
    const out = [];
    p.hints.forEach((h, i) => out.push({
      kind: 'hint', title: `Hint ${i + 1}`,
      label: `Hint ${i + 1} of ${p.hints.length}`, html: h,
    }));
    out.push({ kind: 'approach', title: 'Approach', label: 'Approach', html: p.approach });
    p.steps.forEach((s, i) => out.push({
      kind: 'step', title: s.title ? `Step ${i + 1}: ${s.title}` : `Step ${i + 1}`,
      label: `Solution step ${i + 1} of ${p.steps.length}`, html: s.body,
    }));
    out.push({ kind: 'answer', title: 'Final answer', label: 'Final answer', html: p.answer });
    return out;
  }

  function stageNode(stage, fresh) {
    const n = el('section', `block ${stage.kind}${fresh ? ' fresh' : ''}`);
    n.appendChild(el('h3', null, stage.title));
    n.appendChild(el('div', 'body', stage.html));
    renderMath(n);
    return n;
  }

  function openProblem(id, opts) {
    const p = getProblem(id);
    if (!p) return;
    currentId = id;
    stages = buildStages(p);
    shown = 0;
    if (!(opts && opts.keepHash)) history.replaceState(null, '', `#${id}`);

    const main = $('#main');
    main.innerHTML = '';
    const card = el('article', 'card');

    const head = el('div', 'card-head');
    head.appendChild(el('h2', null, ''));
    head.firstChild.textContent = p.title;
    const meta = el('div', 'meta');
    meta.appendChild(el('span', 'badge level', `Difficulty ${p.level} of 3`));
    const section = SECTIONS.find((s) => s.id === p.section);
    if (section) {
      const b = el('span', 'badge', '');
      b.textContent = section.name;
      meta.appendChild(b);
    }
    head.appendChild(meta);
    card.appendChild(head);

    card.appendChild(el('div', 'statement', p.statement));
    if (p.conventions) card.appendChild(el('p', 'given', p.conventions));

    const controls = el('div', 'controls');
    const next = el('button', 'btn btn-primary');
    next.type = 'button'; next.id = 'btn-next';
    const all = el('button', 'btn'); all.type = 'button'; all.id = 'btn-all'; all.textContent = 'Show everything';
    const hide = el('button', 'btn btn-ghost'); hide.type = 'button'; hide.id = 'btn-hide'; hide.textContent = 'Hide help';
    const count = el('span', 'stage-count'); count.id = 'stage-count';
    controls.append(next, all, hide, count);
    card.appendChild(controls);

    const reveals = el('div', 'reveals'); reveals.id = 'reveals';
    card.appendChild(reveals);

    const after = el('div', 'after');
    after.appendChild(buildAssess(p));
    if (p.refs && p.refs.length) after.appendChild(buildReadMore(p));

    const navRow = el('div', 'nav-row');
    const prev = el('button', 'btn btn-ghost'); prev.type = 'button'; prev.textContent = '← Previous';
    const nxt = el('button', 'btn btn-ghost'); nxt.type = 'button'; nxt.textContent = 'Next problem →';
    prev.addEventListener('click', () => step(-1));
    nxt.addEventListener('click', () => step(1));
    navRow.append(prev, nxt);
    after.appendChild(navRow);
    card.appendChild(after);

    main.appendChild(card);
    renderMath(card);

    next.addEventListener('click', revealNext);
    all.addEventListener('click', revealAll);
    hide.addEventListener('click', hideAll);

    syncControls();
    renderList();
    window.scrollTo({ top: 0 });
  }

  // Chapter titles for the two reference texts (Schutz 2nd ed.; Carroll 2004).
  // Numbering can differ in other editions, which the note in the box says.
  const BOOKS = {
    Schutz: {
      cite: 'B. F. Schutz, <em>A First Course in General Relativity</em>, 2nd ed., Cambridge University Press (2009)',
      chapters: {
        1: 'Special relativity', 2: 'Vector analysis in special relativity',
        3: 'Tensor analysis in special relativity', 4: 'Perfect fluids in special relativity',
        5: 'Preface to curvature', 6: 'Curved manifolds', 7: 'Physics in a curved spacetime',
        8: 'The Einstein field equations', 9: 'Gravitational radiation',
        10: 'Spherical solutions for stars', 11: 'Schwarzschild geometry and black holes', 12: 'Cosmology',
      },
    },
    Carroll: {
      cite: 'S. M. Carroll, <em>Spacetime and Geometry: An Introduction to General Relativity</em>, Addison-Wesley (2004)',
      chapters: {
        1: 'Special relativity and flat spacetime', 2: 'Manifolds', 3: 'Curvature', 4: 'Gravitation',
        5: 'More geometry', 6: 'Weak fields and gravitational radiation',
        7: 'The Schwarzschild solution and black holes', 8: 'Cosmology',
      },
    },
  };

  // Turn pointers such as "Schutz Ch. 5 - 6" or "Carroll Ch. 4 and 6" into {book, chapters[]}.
  function parseRef(str) {
    const book = Object.keys(BOOKS).find((k) => str.startsWith(k));
    if (!book) return null;
    const rest = str.slice(book.length);
    const range = rest.match(/(\d+)\s*-\s*(\d+)/);
    let nums;
    if (range) {
      nums = [];
      for (let n = Number(range[1]); n <= Number(range[2]); n++) nums.push(n);
    } else {
      nums = (rest.match(/\d+/g) || []).map(Number);
    }
    return { book, chapters: nums };
  }

  function buildReadMore(p) {
    const box = el('details', 'readmore');
    box.appendChild(el('summary', null, 'Where to read more: textbooks and chapters'));
    const body = el('div', 'rm-body');
    box.appendChild(body);
    body.appendChild(el('p', 'origin',
      'This is an original problem, written for this app, on a topic covered in the textbooks below. ' +
      'It is not an exercise copied from either book. Read the chapters to see how the ideas are introduced and what notation is used.'));

    const list = el('ul', 'readmore-list');
    p.refs.map(parseRef).filter(Boolean).forEach((r) => {
      const info = BOOKS[r.book];
      const li = el('li');
      li.appendChild(el('div', 'cite', info.cite));
      const ch = el('ul', 'chapters');
      r.chapters.forEach((n) => {
        const title = info.chapters[n];
        ch.appendChild(el('li', null, `<strong>Chapter ${n}</strong>${title ? ': ' + title : ''}`));
      });
      li.appendChild(ch);
      list.appendChild(li);
    });
    body.appendChild(list);
    body.appendChild(el('p', 'fine',
      'Chapter numbers refer to the editions cited. Other editions may be numbered differently, so check your own copy.'));
    return box;
  }

  function buildAssess(p) {
    const box = el('div', 'self-assess');
    box.appendChild(el('p', null, 'How did it go?'));
    const row = el('div', 'assess-row');
    Object.keys(STATUS).forEach((key) => {
      const b = el('button', 'btn');
      b.type = 'button';
      b.textContent = `${STATUS[key].symbol} ${STATUS[key].label}`;
      b.dataset.status = key;
      b.addEventListener('click', () => {
        if (progress[p.id] && progress[p.id].status === key) delete progress[p.id];
        else progress[p.id] = { status: key, at: new Date().toISOString() };
        saveProgress();
        syncAssess();
        renderList();
      });
      row.appendChild(b);
    });
    box.appendChild(row);
    return box;
  }

  function syncAssess() {
    const st = progress[currentId] && progress[currentId].status;
    document.querySelectorAll('.assess-row .btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.status === st));
    });
  }

  function syncControls() {
    const next = $('#btn-next');
    const done = shown >= stages.length;
    next.disabled = done;
    next.textContent = done ? 'Everything revealed' : `Reveal: ${stages[shown].label}`;
    $('#btn-all').disabled = done;
    $('#btn-hide').disabled = shown === 0;
    $('#stage-count').textContent = shown === 0
      ? 'No help used yet'
      : `${shown} of ${stages.length} help items shown`;
    syncAssess();
  }

  function revealNext() {
    if (shown >= stages.length) return;
    $('#reveals').appendChild(stageNode(stages[shown], true));
    shown += 1;
    syncControls();
  }
  function revealAll() {
    while (shown < stages.length) {
      $('#reveals').appendChild(stageNode(stages[shown], false));
      shown += 1;
    }
    syncControls();
  }
  function hideLast() {
    if (shown === 0) return;
    const r = $('#reveals');
    if (r.lastChild) r.removeChild(r.lastChild);
    shown -= 1;
    syncControls();
  }
  function hideAll() {
    $('#reveals').innerHTML = '';
    shown = 0;
    syncControls();
  }

  // ---------- Navigation ----------
  function step(delta) {
    const list = visibleProblems();
    if (!list.length) return;
    let i = list.findIndex((p) => p.id === currentId);
    if (i === -1) i = delta > 0 ? -1 : 0;
    const j = (i + delta + list.length) % list.length;
    openProblem(list[j].id);
  }

  function randomProblem() {
    const list = visibleProblems();
    const fresh = list.filter((p) => !progress[p.id] && p.id !== currentId);
    const pool = fresh.length ? fresh : list.filter((p) => p.id !== currentId);
    if (!pool.length) return;
    openProblem(pool[Math.floor(Math.random() * pool.length)].id);
  }

  function resetProgress() {
    if (!window.confirm('Clear all your saved progress on this device?')) return;
    progress = {};
    saveProgress();
    renderList();
    if (currentId) syncAssess();
  }

  // ---------- Drawer (problem list) ----------
  function drawerOpen() { return !$('#drawer').hidden; }

  function openDrawer() {
    $('#drawer').hidden = false;
    $('#scrim').hidden = false;
    $('#btn-drawer').setAttribute('aria-expanded', 'true');
    const current = $('#problem-list .problem-link[aria-current="true"]') || $('#btn-close-drawer');
    current.focus();
    if (current.scrollIntoView) current.scrollIntoView({ block: 'center' });
  }

  function closeDrawer(skipFocus) {
    if (!drawerOpen()) return;
    $('#drawer').hidden = true;
    $('#scrim').hidden = true;
    $('#btn-drawer').setAttribute('aria-expanded', 'false');
    if (skipFocus) $('#main').focus(); else $('#btn-drawer').focus();
  }

  function toggleDrawer() { if (drawerOpen()) closeDrawer(); else openDrawer(); }

  // ---------- Wiring ----------
  function init() {
    if (!PROBLEMS.length) {
      $('#main').innerHTML = '<div class="card"><p>No problems loaded. Check that data/problems.js is present.</p></div>';
      return;
    }
    $('#filter-level').addEventListener('change', renderList);
    $('#filter-hide-done').addEventListener('change', renderList);
    $('#btn-random').addEventListener('click', randomProblem);
    $('#btn-reset').addEventListener('click', resetProgress);
    $('#btn-drawer').addEventListener('click', toggleDrawer);
    $('#btn-close-drawer').addEventListener('click', () => closeDrawer());
    $('#scrim').addEventListener('click', () => closeDrawer());

    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && drawerOpen()) { closeDrawer(); return; }
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
      if (e.key === 'p' || e.key === 'P') toggleDrawer();
      else if (drawerOpen()) return;
      else if (e.key === 'ArrowRight') { e.preventDefault(); revealNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); hideLast(); }
      else if (e.key === 'j' || e.key === 'J') step(1);
      else if (e.key === 'k' || e.key === 'K') step(-1);
    });

    window.addEventListener('hashchange', () => {
      const id = location.hash.slice(1);
      if (id && id !== currentId && getProblem(id)) openProblem(id, { keepHash: true });
    });

    const fromHash = location.hash.slice(1);
    const start = getProblem(fromHash) ? fromHash
      : (PROBLEMS.find((p) => !progress[p.id]) || PROBLEMS[0]).id;
    openProblem(start, { keepHash: !!getProblem(fromHash) });
  }

  init();
})();
