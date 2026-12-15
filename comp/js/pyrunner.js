/* In-browser Python runner.
   Runs Pyodide (Python compiled to WebAssembly) inside an ES-module Web Worker, so an infinite loop
   in a student's code can be stopped without freezing the page.

   The Pyodide files are loaded from the jsDelivr CDN the first time code is run. Later runs
   reuse the loaded runtime. Nothing the student writes is sent anywhere.

   API (window.PyRunner):
     run({ code, harness, tests, timeoutMs, onStatus }) -> Promise<result>
       result = { stdout, error, results, ms, timedOut, stopped, loadError }
         results: array of [name, passed, detail] when tests were supplied
     stop()   abort the current run (the runtime reloads on the next run)
     warm(onStatus)   start loading the runtime in the background
*/
(() => {
  'use strict';

  const PYODIDE_VERSION = '314.0.8';
  const BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
  const PACKAGES = ['numpy', 'scipy'];
  const MAX_OUTPUT = 20000;

  // ---- Code that runs inside the worker (serialised with toString) ----
  function workerMain() {
    let pyodide = null;
    const post = (msg) => self.postMessage(msg);

    async function init(cfg) {
      post({ type: 'status', text: 'Downloading the Python runtime (first run only)...' });
      const mod = await import(cfg.base + 'pyodide.mjs');
      pyodide = await mod.loadPyodide({ indexURL: cfg.base });
      post({ type: 'status', text: 'Loading NumPy and SciPy...' });
      await pyodide.loadPackage(cfg.packages);
      post({ type: 'ready' });
    }

    // Keep only the part of a Python traceback that refers to the student's code.
    function tidy(message) {
      const lines = String(message).split('\n');
      const first = lines.findIndex((l) => l.indexOf('File "<exec>"') !== -1);
      if (first === -1) return String(message).trim();
      return ['Traceback (most recent call last):'].concat(lines.slice(first)).join('\n').trim();
    }

    async function runCode(msg) {
      let out = '';
      let truncated = false;
      const add = (s) => {
        if (out.length < msg.maxOutput) out += s + '\n';
        else truncated = true;
      };
      pyodide.setStdout({ batched: add });
      pyodide.setStderr({ batched: add });

      const ns = pyodide.globals.get('dict')();
      ns.set('__name__', '__main__');
      let error = null;
      let results = null;
      const t0 = performance.now();

      try {
        if (msg.harness) await pyodide.runPythonAsync(msg.harness, { globals: ns });
        await pyodide.runPythonAsync(msg.code, { globals: ns });
        if (msg.tests) {
          try {
            await pyodide.runPythonAsync(msg.tests, { globals: ns });
          } catch (e) {
            error = 'The checks stopped early because your code raised an error:\n' + tidy(e && e.message ? e.message : e);
          }
          const r = ns.get('_results');
          if (r) {
            results = r.toJs({ depth: 2 });
            r.destroy();
          }
        }
      } catch (e) {
        error = tidy(e && e.message ? e.message : e);
      }
      ns.destroy();
      if (truncated) out += '[output truncated]\n';
      post({ type: 'result', id: msg.id, stdout: out, error, results, ms: performance.now() - t0 });
    }

    self.onmessage = async (ev) => {
      const msg = ev.data;
      try {
        if (msg.type === 'init') await init(msg);
        else if (msg.type === 'run') await runCode(msg);
      } catch (e) {
        post({ type: 'fatal', id: msg.id, error: String(e && e.message ? e.message : e) });
      }
    };
  }

  // ---- Main-thread side ----
  let worker = null;
  let ready = null;          // promise that resolves when the runtime is loaded
  let statusCb = null;
  let pending = null;        // { id, resolve, timer }
  let nextId = 1;

  function spawn() {
    // Pyodide now requires an ES-module worker (classic workers are not supported).
    const blob = new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const w = new Worker(url, { type: 'module' });
    URL.revokeObjectURL(url);
    worker = w;

    ready = new Promise((resolve, reject) => {
      w.onmessage = (ev) => {
        const m = ev.data;
        if (m.type === 'status') { if (statusCb) statusCb(m.text); }
        else if (m.type === 'ready') resolve();
        else if (m.type === 'result') finish(m);
        else if (m.type === 'fatal') {
          if (pending) finish({ id: pending.id, stdout: '', error: m.error, results: null, ms: 0 });
          else reject(new Error(m.error));
        }
      };
      w.onerror = (ev) => {
        const text = (ev && ev.message) || 'The Python worker failed to start.';
        reject(new Error(text));
      };
      w.postMessage({ type: 'init', base: BASE, packages: PACKAGES });
    });
    ready.catch(() => { teardown(); });
    return ready;
  }

  function teardown() {
    if (worker) { worker.terminate(); }
    worker = null;
    ready = null;
  }

  function finish(result) {
    if (!pending || (result.id && result.id !== pending.id)) return;
    clearTimeout(pending.timer);
    const p = pending;
    pending = null;
    p.resolve(result);
  }

  function ensure(onStatus) {
    statusCb = onStatus || null;
    if (!ready) spawn();
    return ready;
  }

  async function run(opts) {
    if (pending) return { stdout: '', error: 'Another run is still in progress.', results: null, ms: 0 };
    try {
      await ensure(opts.onStatus);
    } catch (e) {
      return {
        stdout: '', results: null, ms: 0, loadError: true,
        error: 'Could not load the Python runtime. This section needs an internet connection the first time it runs.\n' +
               'Details: ' + e.message,
      };
    }
    if (opts.onStatus) opts.onStatus('Running...');
    const id = nextId++;
    return new Promise((resolve) => {
      const timeoutMs = opts.timeoutMs || 30000;
      const timer = setTimeout(() => {
        if (!pending || pending.id !== id) return;
        teardown();
        const p = pending;
        pending = null;
        p.resolve({
          stdout: '', results: null, ms: timeoutMs, timedOut: true,
          error: `Stopped: the code ran for more than ${Math.round(timeoutMs / 1000)} seconds. Check for an infinite loop or a very large calculation.`,
        });
      }, timeoutMs);
      pending = { id, resolve, timer };
      worker.postMessage({
        type: 'run', id, code: opts.code, harness: opts.harness || null,
        tests: opts.tests || null, maxOutput: MAX_OUTPUT,
      });
    });
  }

  function stop() {
    if (!pending) return;
    clearTimeout(pending.timer);
    const p = pending;
    pending = null;
    teardown();
    p.resolve({ stdout: '', results: null, ms: 0, stopped: true, error: 'Stopped.' });
  }

  function warm(onStatus) {
    if (ready || pending) return;
    ensure(onStatus).catch(() => { /* reported on the first real run */ });
  }

  window.PyRunner = { run, stop, warm, isRunning: () => !!pending, version: PYODIDE_VERSION };
})();
