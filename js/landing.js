/* Landing page: shows how many problems each section has and how many you solved.
   Reads progress from localStorage; each section keeps its own key. */
(() => {
  'use strict';

  function solved(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key)) || {};
      return {
        own: Object.values(data).filter((v) => v && v.status === 'own').length,
        tried: Object.keys(data).length,
      };
    } catch (e) {
      return { own: 0, tried: 0 };
    }
  }

  function fill(metaId, problems, sections, key) {
    const node = document.getElementById(metaId);
    if (!node) return;
    if (!problems || !problems.length) { node.textContent = 'Coming soon'; return; }
    const s = solved(key);
    const topics = sections ? sections.length : 0;
    node.textContent =
      `${problems.length} problems${topics ? ` in ${topics} topics` : ''}` +
      (s.tried ? ` · ${s.own} solved on your own, ${s.tried} attempted` : '');
  }

  fill('meta-gr', window.PROBLEMS, window.SECTIONS, 'grpractice.progress.v1');
  fill('meta-comp', window.COMP_PROBLEMS, window.COMP_SECTIONS, 'comppractice.progress.v1');
})();
