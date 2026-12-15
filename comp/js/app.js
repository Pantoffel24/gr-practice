/* Computational Physics practice: app logic.
   Data: comp/data/problems.js (window.COMP_SECTIONS, window.COMP_PROBLEMS) and comp/data/harness.js.
   Code execution: comp/js/pyrunner.js (Pyodide in a Web Worker).
   Progress and the student's saved code live in localStorage only. */
(() => {
  'use strict';

  const STORE_KEY = 'comppractice.progress.v1';
  const CODE_KEY = 'comppractice.code.v1';
  const SECTIONS = window.COMP_SECTIONS || [];
  const PROBLEMS = window.COMP_PROBLEMS || [];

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

  const KIND_LABEL = { guided: 'Guided', open: 'Open-ended' };

  // Reading pointers. Chapter numbers follow the cited editions; other editions may differ.
  const BOOKS = {
    Newman: {
      cite: 'M. Newman, <em>Computational Physics</em> (2013)',
      chapters: {
        1: 'Introduction', 2: 'Python programming for physicists', 3: 'Graphics and visualization',
        4: 'Accuracy and speed', 5: 'Integrals and derivatives', 6: 'Solution of linear and nonlinear equations',
        7: 'Fourier transforms', 8: 'Ordinary differential equations', 9: 'Partial differential equations',
        10: 'Random processes and Monte Carlo methods', 11: 'Using what you know',
      },
    },
    Schutz: {
      cite: 'B. F. Schutz, <em>A First Course in General Relativity</em>, 2nd ed., Cambridge University Press (2009)',
      chapters: { 11: 'Schwarzschild geometry and black holes' },
    },
    Carroll: {
      cite: 'S. M. Carroll, <em>Spacetime and Geometry: An Introduction to General Relativity</em>, Addison-Wesley (2004)',
      chapters: { 7: 'The Schwarzschild solution and black holes' },
    },
  };

  const $ = (sel) => document.querySelector(sel);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };

  // ---------- Storage ----------
  const readJSON = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } };
  const writeJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ } };

  let progress = readJSON(STORE_KEY);
  let savedCode = readJSON(CODE_KEY);

  // ---------- State ----------
  let currentId = null;
  let shown = 0;
  let stages = [];
  let ui = {};          // handles to the editor and output elements of the open problem
  let busy = false;

  const getProblem = (id) => PROBLEMS.find((p) => p.id === id);
  const renderMath = (node) => { if (window.renderMathInElement) window.renderMathInElement(node, MATH_OPTS); };

  // ---------- Filters and sidebar list ----------
  function filters() {
    return {
      level: Number($('#filter-level').value),
      kind: $('#filter-kind').value,
      hideDone: $('#filter-hide-done').checked,
    };
  }
  function passes(p, f) {
    if (f.level && p.level !== f.level) return false;
    if (f.kind !== 'all' && p.kind !== f.kind) return false;
    if (f.hideDone && progress[p.id] && progress[p.id].status === 'own') return false;
    return true;
  }
  const visibleProblems = () => { const f = filters(); return PROBLEMS.filter((p) => passes(p, f)); };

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
          (p.kind === 'open' ? '<span class="tag">open</span>' : '') +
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
    $('#progress-summary').textContent = `${done} of ${PROBLEMS.length} solved on your own, ${tried} attempted`;
  }

  // ---------- Help ladder ----------
  function buildStages(p) {
    const out = [];
    p.hints.forEach((h, i) => out.push({
      kind: 'hint', title: `Hint ${i + 1}`, label: `Hint ${i + 1} of ${p.hints.length}`, html: h,
    }));
    out.push({ kind: 'approach', title: 'Approach', label: 'Approach', html: p.approach });
    p.steps.forEach((s, i) => out.push({
      kind: 'step', title: s.title ? `Step ${i + 1}: ${s.title}` : `Step ${i + 1}`,
      label: `Solution step ${i + 1} of ${p.steps.length}`, html: s.body,
    }));
    out.push({ kind: 'solution', title: 'Reference solution', label: 'Reference solution (full code)' });
    out.push({ kind: 'answer', title: 'Final answer', label: 'Final answer', html: p.answer });
    return out;
  }

  function copyText(text, button) {
    const done = () => { const old = button.textContent; button.textContent = 'Copied'; setTimeout(() => { button.textContent = old; }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => window.alert('Could not copy automatically. Select the code and copy it by hand.'));
    } else {
      window.alert('Could not copy automatically. Select the code and copy it by hand.');
    }
  }

  function stageNode(stage, fresh, p) {
    const n = el('section', `block ${stage.kind}${fresh ? ' fresh' : ''}`);
    n.appendChild(el('h3', null, stage.title));

    if (stage.kind === 'solution') {
      const pre = el('pre');
      const code = el('code');
      code.textContent = p.solution;
      if (window.PyHighlight) window.PyHighlight.block(code);
      pre.appendChild(code);
      n.appendChild(pre);
      const row = el('div', 'solution-actions');
      const copy = el('button', 'btn'); copy.type = 'button'; copy.textContent = 'Copy code';
      copy.addEventListener('click', () => copyText(p.solution, copy));
      const put = el('button', 'btn'); put.type = 'button'; put.textContent = 'Replace my code with this';
      put.addEventListener('click', () => {
        if (ui.editor.value !== p.solution && !window.confirm('Replace the code in the editor with the reference solution?')) return;
        setEditorValue(p.solution);
        ui.editor.scrollIntoView({ block: 'center' });
      });
      row.append(copy, put);
      n.appendChild(row);
      return n;
    }

    n.appendChild(el('div', 'body', stage.html));
    if (stage.kind === 'answer' && p.output) {
      const exp = el('div', 'expected');
      exp.appendChild(el('h4', null, 'Output of the reference solution'));
      const pre = el('pre'); const code = el('code'); code.textContent = p.output; pre.appendChild(code);
      exp.appendChild(pre);
      n.appendChild(exp);
    }
    renderMath(n);
    return n;
  }

  // ---------- Reading pointers ----------
  function parseRef(str) {
    const book = Object.keys(BOOKS).find((k) => str.startsWith(k + ' '));
    if (!book) return null;
    const rest = str.slice(book.length);
    const range = rest.match(/(\d+)\s*-\s*(\d+)/);
    let nums;
    if (range) { nums = []; for (let n = Number(range[1]); n <= Number(range[2]); n++) nums.push(n); }
    else nums = (rest.match(/\d+/g) || []).map(Number);
    return { book, chapters: nums };
  }

  function buildReadMore(p) {
    const box = el('details', 'readmore');
    box.appendChild(el('summary', null, 'Where to read more: textbooks and sources'));
    const body = el('div', 'rm-body');
    box.appendChild(body);
    body.appendChild(el('p', 'origin',
      'This is an original exercise, written for this app, on a topic covered in the sources below. ' +
      'It is not copied from any of them. Read the relevant chapters to see how the methods are introduced and what notation is used.'));

    const list = el('ul', 'readmore-list');
    const others = [];
    p.refs.forEach((r) => {
      const parsed = parseRef(r);
      if (!parsed) { others.push(r); return; }
      const info = BOOKS[parsed.book];
      const li = el('li');
      li.appendChild(el('div', 'cite', info.cite));
      const ch = el('ul', 'chapters');
      parsed.chapters.forEach((n) => {
        const title = info.chapters[n];
        ch.appendChild(el('li', null, `<strong>Chapter ${n}</strong>${title ? ': ' + title : ''}`));
      });
      li.appendChild(ch);
      list.appendChild(li);
    });
    others.forEach((o) => { const li = el('li'); li.appendChild(el('div', 'cite', o)); list.appendChild(li); });
    body.appendChild(list);
    body.appendChild(el('p', 'fine',
      'Chapter numbers refer to the editions cited. Other editions may be numbered differently, so check your own copy.'));
    return box;
  }

  // ---------- Editor ----------
  function persistCode(id, value, starter) {
    if (value === starter) delete savedCode[id]; else savedCode[id] = value;
    writeJSON(CODE_KEY, savedCode);
  }

  function autosize(ta) {
    const lines = ta.value.split('\n').length;
    ta.rows = Math.min(Math.max(lines + 1, 12), 36);
  }

  function setEditorValue(value) {
    ui.editor.value = value;
    ui.editor.dispatchEvent(new Event('input'));
  }

  function wireEditor(ta, p) {
    autosize(ta);
    ta.addEventListener('input', () => { autosize(ta); persistCode(p.id, ta.value, p.starter); });
    ta.addEventListener('focus', () => { if (window.PyRunner) window.PyRunner.warm(); }, { once: true });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { ta.blur(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runNow(e.shiftKey); return; }

      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart;
        const val = ta.value;
        if (e.shiftKey) {
          const lineStart = val.lastIndexOf('\n', s - 1) + 1;
          const m = val.slice(lineStart).match(/^ {1,4}/);
          if (m) {
            ta.setRangeText('', lineStart, lineStart + m[0].length, 'preserve');
            ta.selectionStart = ta.selectionEnd = Math.max(lineStart, s - m[0].length);
            ta.dispatchEvent(new Event('input'));
          }
        } else {
          ta.setRangeText('    ', s, ta.selectionEnd, 'end');
          ta.dispatchEvent(new Event('input'));
        }
        return;
      }

      if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        const s = ta.selectionStart;
        const before = ta.value.slice(0, s);
        const line = before.slice(before.lastIndexOf('\n') + 1);
        const indent = line.match(/^\s*/)[0];
        const extra = /:\s*$/.test(line) ? '    ' : '';
        ta.setRangeText('\n' + indent + extra, s, ta.selectionEnd, 'end');
        ta.dispatchEvent(new Event('input'));
      }
    });
  }

  // ---------- Running code ----------
  function setStatus(text) { if (ui.status) ui.status.textContent = text || ''; }

  function setBusy(b) {
    busy = b;
    if (!ui.runBtn) return;
    ui.runBtn.disabled = b;
    ui.checkBtn.disabled = b;
    ui.resetBtn.disabled = b;
    ui.stopBtn.hidden = !b;
  }

  async function runNow(withChecks) {
    if (busy || !window.PyRunner) return;
    const p = getProblem(currentId);
    const code = ui.editor.value.replace(/\r\n?/g, '\n');
    setBusy(true);
    ui.outBox.hidden = true;
    ui.checksBox.hidden = true;
    setStatus('Starting...');

    const res = await window.PyRunner.run({
      code,
      harness: withChecks ? window.COMP_HARNESS : null,
      tests: withChecks ? p.tests : null,
      timeoutMs: withChecks ? 90000 : 30000,
      onStatus: setStatus,
    });

    if (currentId !== p.id) return;     // the student moved to another problem meanwhile
    setBusy(false);
    showResult(res, withChecks);
  }

  function showResult(res, withChecks) {
    if (res.stopped) { setStatus('Stopped.'); return; }
    const secs = res.ms ? ` in ${(res.ms / 1000).toFixed(2)} s` : '';
    setStatus(res.error && !res.results ? 'Finished with an error.' : `Done${secs}.`);

    const hasStdout = res.stdout && res.stdout.trim() !== '';
    ui.outText.textContent = '';
    ui.errText.textContent = '';
    if (hasStdout) ui.outText.textContent = res.stdout.replace(/\n+$/, '');
    ui.outText.hidden = !hasStdout;
    if (res.error) ui.errText.textContent = res.error;
    ui.errText.hidden = !res.error;
    if (!hasStdout && !res.error && !withChecks) {
      ui.outText.textContent = '(no output: use print() to show values)';
      ui.outText.hidden = false;
    }
    ui.outBox.hidden = !(hasStdout || res.error || !withChecks);
    ui.checksBox.hidden = true;

    if (withChecks && res.results && res.results.length) renderChecks(res.results, !!res.error);
  }

  function renderChecks(results, hadError) {
    const total = results.length;
    const passed = results.filter((r) => r[1]).length;
    const box = ui.checksBox;
    box.innerHTML = '';
    const all = passed === total && total > 0 && !hadError;
    box.appendChild(el('p', `checks-summary${all ? ' all-pass' : ''}`, ''));
    box.firstChild.textContent = all ? `All ${total} checks passed` : `${passed} of ${total} checks passed`;

    const ul = el('ul');
    results.forEach((r) => {
      const ok = r[1];
      const li = el('li', ok ? 'pass' : 'fail');
      const mark = el('span', 'mark', ok ? '✓' : '✗');
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', ok ? 'passed' : 'failed');
      const name = el('span', 'name', '');
      name.innerHTML = r[0];
      renderMath(name);
      li.append(mark, name);
      if (r[2]) { const d = el('span', 'detail'); d.textContent = r[2]; li.appendChild(d); }
      ul.appendChild(li);
    });
    box.appendChild(ul);

    if (all) {
      box.appendChild(el('p', 'note',
        'The checks cannot prove your code is right, but this is good evidence. Compare your approach with the reference solution if you want, then record how it went below.'));
    }
    box.hidden = false;
  }

  // ---------- Problem view ----------
  function openProblem(id, opts) {
    const p = getProblem(id);
    if (!p) return;
    if (window.PyRunner && window.PyRunner.isRunning()) window.PyRunner.stop();
    busy = false;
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
    meta.appendChild(el('span', 'badge kind', KIND_LABEL[p.kind] || p.kind));
    const section = SECTIONS.find((s) => s.id === p.section);
    if (section) { const b = el('span', 'badge'); b.textContent = section.name; meta.appendChild(b); }
    head.appendChild(meta);
    card.appendChild(head);

    card.appendChild(el('div', 'statement', p.statement));
    if (p.conventions) card.appendChild(el('p', 'given', p.conventions));

    card.appendChild(buildWorkbench(p));

    // Help ladder controls
    const controls = el('div', 'controls');
    const next = el('button', 'btn btn-primary'); next.type = 'button'; next.id = 'btn-next';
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

  function buildWorkbench(p) {
    const wb = el('section', 'workbench');
    wb.setAttribute('aria-label', 'Code editor');

    const head = el('div', 'wb-head');
    head.appendChild(el('h3', null, 'Your code'));
    head.appendChild(el('span', 'wb-tip', 'Ctrl+Enter runs. Ctrl+Shift+Enter runs the checks. Esc leaves the editor.'));
    wb.appendChild(head);

    const ta = el('textarea', 'editor');
    ta.spellcheck = false;
    ta.setAttribute('autocapitalize', 'off');
    ta.setAttribute('autocomplete', 'off');
    ta.setAttribute('autocorrect', 'off');
    ta.setAttribute('wrap', 'off');
    ta.setAttribute('aria-label', 'Python code for this problem');
    ta.value = typeof savedCode[p.id] === 'string' ? savedCode[p.id] : p.starter;
    const wrap = el('div', 'editor-wrap');
    const hl = el('pre', 'editor-hl');
    hl.setAttribute('aria-hidden', 'true');
    const hlCode = el('code');
    hl.appendChild(hlCode);
    const gutter = el('pre', 'editor-gutter');
    gutter.setAttribute('aria-hidden', 'true');
    wrap.append(hl, ta, gutter);
    wb.appendChild(wrap);
    let lineCount = 0;
    const paint = () => {
      const n = ta.value.split('\n').length;
      if (n !== lineCount) {   // only rebuild the numbers when the line count changes
        lineCount = n;
        gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
      }
      // trailing newline keeps the last empty line the same height in both layers
      hlCode.innerHTML = (window.PyHighlight ? window.PyHighlight.html(ta.value) : ta.value.replace(/&/g, '&amp;').replace(/</g, '&lt;')) + '\n';
    };
    const syncScroll = () => { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gutter.scrollTop = ta.scrollTop; };
    ta.addEventListener('input', paint);
    ta.addEventListener('scroll', syncScroll);
    paint();

    const actions = el('div', 'wb-actions');
    const runBtn = el('button', 'btn'); runBtn.type = 'button'; runBtn.textContent = 'Run';
    const checkBtn = el('button', 'btn btn-primary'); checkBtn.type = 'button'; checkBtn.textContent = 'Run checks';
    const stopBtn = el('button', 'btn'); stopBtn.type = 'button'; stopBtn.textContent = 'Stop'; stopBtn.hidden = true;
    const status = el('span', 'wb-status'); status.setAttribute('aria-live', 'polite');
    const spacer = el('span', 'spacer');
    const resetBtn = el('button', 'btn btn-ghost'); resetBtn.type = 'button'; resetBtn.textContent = 'Reset code';
    actions.append(runBtn, checkBtn, stopBtn, status, spacer, resetBtn);
    wb.appendChild(actions);

    const outBox = el('div', 'out'); outBox.hidden = true;
    outBox.appendChild(el('div', 'out-title', 'Output'));
    const outText = el('pre'); const errText = el('pre', 'err');
    outBox.append(outText, errText);
    wb.appendChild(outBox);

    const checksBox = el('div', 'checks'); checksBox.hidden = true;
    checksBox.setAttribute('role', 'region');
    checksBox.setAttribute('aria-label', 'Check results');
    wb.appendChild(checksBox);

    ui = { editor: ta, runBtn, checkBtn, stopBtn, resetBtn, status, outBox, outText, errText, checksBox };
    wireEditor(ta, p);

    runBtn.addEventListener('click', () => runNow(false));
    checkBtn.addEventListener('click', () => runNow(true));
    stopBtn.addEventListener('click', () => { if (window.PyRunner) window.PyRunner.stop(); setBusy(false); setStatus('Stopped.'); });
    resetBtn.addEventListener('click', () => {
      if (ta.value !== p.starter && !window.confirm('Replace your code with the original starter code?')) return;
      setEditorValue(p.starter);
      outBox.hidden = true; checksBox.hidden = true; setStatus('');
    });
    return wb;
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
        writeJSON(STORE_KEY, progress);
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
    $('#stage-count').textContent = shown === 0 ? 'No help used yet' : `${shown} of ${stages.length} help items shown`;
    syncAssess();
  }

  function revealNext() {
    if (shown >= stages.length) return;
    $('#reveals').appendChild(stageNode(stages[shown], true, getProblem(currentId)));
    shown += 1;
    syncControls();
  }
  function revealAll() {
    while (shown < stages.length) {
      $('#reveals').appendChild(stageNode(stages[shown], false, getProblem(currentId)));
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
    openProblem(list[(i + delta + list.length) % list.length].id);
  }

  function randomProblem() {
    const list = visibleProblems();
    const fresh = list.filter((p) => !progress[p.id] && p.id !== currentId);
    const pool = fresh.length ? fresh : list.filter((p) => p.id !== currentId);
    if (!pool.length) return;
    openProblem(pool[Math.floor(Math.random() * pool.length)].id);
  }

  function resetProgress() {
    if (!window.confirm('Clear your saved progress and the code you have saved on this device?')) return;
    progress = {};
    savedCode = {};
    writeJSON(STORE_KEY, progress);
    writeJSON(CODE_KEY, savedCode);
    renderList();
    if (currentId) openProblem(currentId, { keepHash: true });
  }

  // ---------- Drawer ----------
  const drawerOpen = () => !$('#drawer').hidden;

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

  const toggleDrawer = () => { if (drawerOpen()) closeDrawer(); else openDrawer(); };

  // ---------- Wiring ----------
  function init() {
    if (!PROBLEMS.length) {
      $('#main').innerHTML = '<div class="card"><p>No problems loaded. Check that comp/data/problems.js is present.</p></div>';
      return;
    }
    $('#filter-level').addEventListener('change', renderList);
    $('#filter-kind').addEventListener('change', renderList);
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
    const start = getProblem(fromHash) ? fromHash : (PROBLEMS.find((p) => !progress[p.id]) || PROBLEMS[0]).id;
    openProblem(start, { keepHash: !!getProblem(fromHash) });
  }

  init();
})();
