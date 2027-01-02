/* Talk instead of typing: turns what is said into text with the phone's or browser's own speech service.
   Nothing is recorded or kept. Where speech isn't allowed, the keyboard's microphone does the same job. */
(function () {
  'use strict';
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Some phones repeat themselves ("good", "good visit", "good visit today"), so a longer version replaces the shorter one
  const plain = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  function join(parts) {
    let out = ''; for (const raw of parts) { const p = String(raw || '').trim(); if (!p) continue; const a = plain(out), b = plain(p); if (!a || b === a || b.startsWith(a + ' ')) out = p; else if (!a.endsWith(' ' + b)) out += ' ' + p; } return out;
  }
  // Capital letters, a period at the end, and the names speech services get wrong
  function tidy(s) {
    let t = String(s || '').replace(/\s+/g, ' ').trim(); if (!t) return '';
    t = t.replace(/\btip[ -]?top (k ?-?9|k nine|canines?|kanine|cake 9)(?![a-z])/gi, 'Tip Top K9').replace(/\bk (nine|9)\b/gi, 'K9').replace(/\bi('m|'ll|'ve|'d)?\b/g, m => 'I' + m.slice(1)).replace(/\s+([,.!?])/g, '$1');
    t = t.replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()); return /[.!?]$/.test(t) ? t : t + '.';
  }
  const Talk = {
    join, tidy, can: () => !!R, on: null,
    // o.text(words so far, still changing), o.state('on' | 'off', why)
    start(o) {
      Talk.stop(); if (!R) { o.state('off', 'none'); return null; }
      const r = new R(); let dead = false, heard = '', why = ''; r.lang = 'en-US'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
      const end = () => { if (dead) return; dead = true; if (Talk.on === h) Talk.on = null; o.state('off', why || (heard ? '' : 'quiet')); }, h = { stop() { try { r.stop(); } catch (e) { end(); } setTimeout(end, 1500); }, drop() { dead = true; if (Talk.on === h) Talk.on = null; try { r.abort(); } catch (e) {} } };
      r.onresult = e => { if (dead) return; heard = join([...e.results].map(x => x[0].transcript)); o.text(heard); };
      r.onerror = e => { why = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'blocked' : e.error === 'audio-capture' ? 'nomic' : e.error === 'network' ? 'net' : e.error === 'no-speech' ? 'quiet' : e.error === 'aborted' ? why : 'none'; };
      r.onend = end;
      try { r.start(); Talk.on = h; o.state('on'); return h; } catch (e) { dead = true; o.state('off', 'none'); return null; }
    },
    stop() { if (Talk.on) Talk.on.drop(); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && Talk.on) Talk.on.stop(); });
  window.Talk = Talk;
})();
