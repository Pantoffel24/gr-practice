# Physics Practice

A small static website with two practice sections. In both, you attempt a problem first and then reveal help one step at a time: hints, the approach, the solution step by step, and the final answer. You can record how each problem went, and your progress is saved in your own browser.

- **General Relativity**: 16 worked problems in introductory GR (geodesics, curvature, redshift, Schwarzschild orbits, classic tests), with maths rendered in the page.
- **Computational Physics**: 19 Python problems (computational foundations, numerical methods, orbit and GR numerics, cosmology, Monte Carlo). The code runs in the browser. You edit starter code, run it, and press "Run checks" to test it automatically.

There is no backend, no build step and no account system. It is plain HTML, CSS and JavaScript, so it runs from any static host.

## Folder layout

```
index.html              landing page with the two section cards
css/                    shared styles (style.css), landing.css, comp.css
js/landing.js           landing page progress counts
vendor/katex/           KaTeX 0.19.1, bundled so maths renders offline
gr/                     General Relativity section
  index.html
  js/app.js
  data/problems.js      the 16 problems
comp/                   Computational Physics section
  index.html
  js/app.js             problem pages, editor, checks, help ladder
  js/pyrunner.js        runs Python in the browser (Pyodide in a Web Worker)
  data/problems.js      the 19 problems (text, starter code, tests, solution)
  data/harness.js       small Python helper used by the checks
```

## Running it locally

For the GR section, opening `gr/index.html` directly should work. For the Computational section, use a local server, which is also how GitHub Pages will serve it. From inside this folder:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>.

## How the computational section runs code

The code runs in your browser with [Pyodide](https://pyodide.org) (Python compiled to WebAssembly) with NumPy and SciPy, inside a Web Worker so that an infinite loop can be stopped with the Stop button. There is also a time limit (30 seconds for Run, 90 seconds for Run checks).

- The Pyodide runtime is loaded from the jsDelivr CDN the first time someone presses Run (version pinned in `comp/js/pyrunner.js`). That step needs an internet connection and takes a few seconds on a good connection. Reading problems, hints and solutions works offline.
- This means a visitor's browser contacts jsDelivr when they first run code. Nothing they type is sent anywhere. Mention this if you publish a privacy note.
- Pyodide changes between releases (for example, recent versions need an ES-module worker). If you change the pinned version, retest every problem.
- Plots are not supported yet: the problems print numbers instead.

## Adding a GR problem

Open `gr/data/problems.js`, copy an entry, give it a unique `id`, and set `section` to one of the ids in `window.SECTIONS`. The fields are `level` (1 to 3), `conventions`, `statement`, `hints`, `approach`, `steps` (each `{ title, body }`), `answer` and `refs` (chapter-level pointers such as `"Schutz Ch. 11"`).

Writing rules for the data files:

- Strings use `String.raw` so LaTeX backslashes are written as normal, for example `\frac{1}{2}`.
- Inline maths is `$...$` and display maths is `$$...$$`.
- Do not write a dollar sign directly followed by a curly brace, do not use a backtick, and do not use a bare less-than sign in text. Write `\lt` inside maths.
- State the metric signature and units in `conventions`.

## Adding a computational problem

Open `comp/data/problems.js` and copy an entry. In addition to the GR fields, a computational problem has:

| Field | Meaning |
| --- | --- |
| `kind` | `"guided"` (starter code with TODO markers) or `"open"` (only function names given) |
| `starter` | the code shown in the editor |
| `tests` | Python run after the student's code, using `check_close(name, fn, expected, rtol, atol)`, `check_true(name, fn)` and `check_raises(name, fn, exception)` |
| `solution` | the reference solution, revealed at the end of the help ladder |
| `output` | what the reference solution prints, shown with the final answer |

Always check a new problem in the real runtime before publishing: the reference solution must pass all its checks, and the unsolved starter must not. With the site open on that problem, paste this in the browser console (replace the id):

```js
const p = COMP_PROBLEMS.find(x => x.id === 'your-problem-id');
const sol = await PyRunner.run({ code: p.solution, harness: COMP_HARNESS, tests: p.tests });
console.log(sol.results, sol.error);
```

All 19 problems were verified this way in Pyodide 314.0.8 (every reference solution passes every check, and every starter fails at least one). The supernova-style data in the cosmology fitting problem is synthetic and is labelled as such in the problem.

## Publishing on GitHub Pages

1. Create a new repository on GitHub, for example `physics-practice`.
2. Put the contents of this folder in the repository (so `index.html` sits at the top level) and push.
3. In the repository, go to Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", select the `main` branch and the `/ (root)` folder, and save.
4. After a minute or two the site is live at `https://<your-username>.github.io/<repository-name>/`.

Before making it public, decide whose name goes on it. If it carries the research group or university name, check that this is approved first.

## Content notes

- All problems are written in original wording on standard topics. None is copied from a textbook or problem set.
- The "Where to read more" boxes give chapter-level pointers: Schutz, *A First Course in General Relativity* (2nd ed.); Carroll, *Spacetime and Geometry*; Newman, *Computational Physics*; Hogg, "Distance measures in cosmology" (arXiv:astro-ph/9905116); Efron and Tibshirani, *An Introduction to the Bootstrap*. The chapter titles were written from memory of the contents pages. Check them against your own copies before publishing, especially for Newman (edition and year).
- GR results were checked with SymPy and NumPy. The derivations were written by hand and should still be read critically.
- The tidal-force problem in the GR section uses a Newtonian estimate, and the statement that the full GR result has the same radial form is quoted, not derived.
- The computational checks test code against known values or properties, so a pass is good evidence but not proof of correctness. Tolerances are deliberately a little loose where results are statistical.

## Licence of bundled software

KaTeX is MIT licensed. Its licence is in `vendor/katex/LICENSE`. Pyodide, NumPy and SciPy are loaded from a CDN at run time and are not bundled. Add a licence for your own content when you publish.
