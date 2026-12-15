/* Minimal Python syntax highlighter (no dependencies).
   window.PyHighlight.html(source)   -> HTML string with <span class="tok-..."> wrappers
   window.PyHighlight.block(codeEl)  -> highlights the text content of a <code> element in place
   Token classes: tok-kw, tok-const, tok-str, tok-num, tok-com, tok-bi, tok-fn, tok-cls, tok-call, tok-dec. */
(() => {
  'use strict';

  const KEYWORDS = new Set([
    'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else',
    'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not',
    'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield',
  ]);
  const CONSTANTS = new Set(['True', 'False', 'None']);
  const BUILTINS = new Set([
    'abs', 'all', 'any', 'bool', 'complex', 'dict', 'enumerate', 'float', 'int', 'isinstance', 'len', 'list',
    'map', 'max', 'min', 'open', 'print', 'range', 'reversed', 'round', 'set', 'sorted', 'str', 'sum', 'super',
    'tuple', 'type', 'zip',
  ]);

  // Alternatives, in order: comment | string (with optional prefix) | number | identifier | decorator
  const TOKEN = new RegExp(
    '(#[^\\n]*)' +
    '|((?:[rRbBfFuU]{0,2})(?:"""[\\s\\S]*?(?:"""|$)|\'\'\'[\\s\\S]*?(?:\'\'\'|$)|"(?:\\\\.|[^"\\\\\\n])*(?:"|$)|\'(?:\\\\.|[^\'\\\\\\n])*(?:\'|$)))' +
    '|(\\b\\d[\\d_]*(?:\\.\\d*)?(?:[eE][+-]?\\d+)?j?|\\.\\d+(?:[eE][+-]?\\d+)?)' +
    '|([A-Za-z_][A-Za-z_0-9]*)' +
    '|(@[A-Za-z_][\\w.]*)',
    'g'
  );

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const span = (cls, text) => `<span class="tok-${cls}">${esc(text)}</span>`;

  function html(src) {
    let out = '';
    let last = 0;
    let prevWord = '';   // previous keyword/identifier, to spot def/class names
    let prevChar = '';   // previous non-space character, to spot attribute access
    TOKEN.lastIndex = 0;
    let m;
    while ((m = TOKEN.exec(src)) !== null) {
      if (m.index === TOKEN.lastIndex) { TOKEN.lastIndex++; continue; }   // safety: never loop on an empty match

      if (m.index > last) {
        const gap = src.slice(last, m.index);
        out += esc(gap);
        const sig = gap.replace(/\s+/g, '');
        if (sig) { prevChar = sig.slice(-1); prevWord = ''; }
      }

      const text = m[0];
      const end = m.index + text.length;
      if (m[1] !== undefined) { out += span('com', text); prevWord = ''; prevChar = ''; }
      else if (m[2] !== undefined) { out += span('str', text); prevWord = ''; prevChar = '"'; }
      else if (m[3] !== undefined) { out += span('num', text); prevWord = ''; prevChar = '0'; }
      else if (m[5] !== undefined) { out += span('dec', text); prevWord = ''; prevChar = ''; }
      else {
        const isAttr = prevChar === '.';
        const nextCall = /^\s*\(/.test(src.slice(end, end + 40));
        let cls = null;
        if (!isAttr && KEYWORDS.has(text)) cls = 'kw';
        else if (!isAttr && CONSTANTS.has(text)) cls = 'const';
        else if (prevWord === 'def') cls = 'fn';
        else if (prevWord === 'class') cls = 'cls';
        else if (!isAttr && BUILTINS.has(text) && nextCall) cls = 'bi';
        else if (nextCall) cls = 'call';
        out += cls ? span(cls, text) : esc(text);
        prevWord = (!isAttr && KEYWORDS.has(text)) ? text : '';
        prevChar = 'a';
      }
      last = end;
    }
    if (last < src.length) out += esc(src.slice(last));
    return out;
  }

  function block(codeEl) {
    codeEl.innerHTML = html(codeEl.textContent);
  }

  window.PyHighlight = { html, block };
})();
