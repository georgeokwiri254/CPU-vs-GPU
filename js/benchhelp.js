/* ============================================================================
 * SILICON EMPIRE - 📖 Benchmark explained for beginners (LIVE numbers)
 *  Under the results table: what every column means, with today's numbers - your best
 *  chip vs the best rival on sale vs an older classic - written as "x times faster".
 *  Also explains, live, why the main chip may score lower than the product chips
 *  (heat throttling) and what the CTO's clock choice is doing. UI only.
 * ==========================================================================*/
(function () {
  const U = window.UI; if (!U) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n0 = (x) => Math.round(x).toLocaleString();
  const rate = (x) => x >= 1e6 ? (x / 1e6).toFixed(2) + ' M' : x >= 1e3 ? (x / 1e3).toFixed(0) + ' k' : Math.round(x) + '';
  const tm = (s) => s >= 1 ? s.toFixed(2) + ' s' : s >= 1e-3 ? (s * 1e3).toFixed(2) + ' ms' : s >= 1e-6 ? (s * 1e6).toFixed(2) + ' µs' : (s * 1e9).toFixed(0) + ' ns';
  const times = (r) => r >= 1.05 ? '<b class="g">' + (r >= 10 ? Math.round(r) : r.toFixed(1)) + '× faster</b>' : r <= 0.95 ? '<b class="r">' + (1 / r >= 10 ? Math.round(1 / r) : (1 / r).toFixed(1)) + '× slower</b>' : '<b>about the same</b>';
  // bench units: ips per second; add in ns-ish? use SE.benchOf units: add µs*1e6 scale as in ui.js (add/1e6 → s, mul/1e3 → s, mem/1e3 → s)
  const T = { add: (b) => b.add / 1e6, mul: (b) => b.mul / 1e3, mem: (b) => b.mem / 1e3 };

  U.benchExplain = function (rows) {
    const S = SE.S; if (!S || !rows || !rows.length) return '';
    const mine = rows.filter(r => r.me && !r.next), riv = rows.filter(r => !r.me && !r.next);
    if (!mine.length || !riv.length) return '';
    const me = mine.slice().sort((a, b) => b.score - a.score)[0], top = riv.slice().sort((a, b) => b.score - a.score)[0];
    const old = riv.slice().sort((a, b) => a.score - b.score).find(r => r.score >= 300) || riv[0];
    const nm = (r) => esc(String(r.name).replace(/^\S+\s(?=RSE|SE-)/, ''));
    const cmp = (f, inv) => [top, old].map(o => { const a = f(me.b), b = f(o.b); return 'vs ' + nm(o) + ': ' + times(inv ? b / a : a / b); }).join(' · ');
    const main = mine.find(r => !r.prod), hot = SE.cpuTemp() > 85, lead = me.score / Math.max(1, top.score);
    const row = (title, what, val, better, vs) => `<div class="bx-row"><div class="bx-h"><b>${title}</b> <span class="muted">${better}</span></div><div>${what}</div><div class="bx-v">Your best chip: <b class="c">${val}</b> — ${vs}</div></div>`;
    return `<div class="panel bx"><h3 style="margin-top:0">📖 What these numbers mean <span class="tag">LIVE</span></h3>
      <p class="muted" style="font-size:12.5px;margin-top:0">Comparing <b class="c">${nm(me)}</b> (your fastest) with <b>${nm(top)}</b> (the best rival on sale) and <b>${nm(old)}</b> (an older classic). The numbers update as you play.</p>
      ${row('Bits', 'How many binary digits (0/1) the chip handles in ONE step. A 4-bit chip handles numbers up to 15 at a time; 32-bit up to about 4 billion.', me.c.bits + '-bit', 'more = bigger numbers per step', 'vs ' + nm(top) + ': ' + top.c.bits + '-bit · vs ' + nm(old) + ': ' + old.c.bits + '-bit')}
      ${row('Clock', 'How many ticks per second. Every tick moves the chip one step forward. MHz = million ticks per second.', SE.fmtHz(me.k), 'higher = more steps per second', [top, old].map(o => 'vs ' + nm(o) + ': ' + SE.fmtHz(o.k) + ' (' + times(me.k / o.k) + ')').join(' · '))}
      ${row('Instructions / s', 'How many simple commands (ADD, LOAD, JUMP…) it finishes per second. Depends on the clock AND how many ticks each command needs.', rate(me.b.ips), 'higher is better', cmp(b => b.ips))}
      ${row('8-digit add', 'Time to add two 8-digit numbers - what a calculator does when you press +. More bits = fewer steps.', tm(T.add(me.b)), 'lower is better', cmp(T.add, true))}
      ${row('Multiply', 'Time to multiply two 8-digit numbers. Much harder: many repeated steps. Hardware multiply research helps most here.', tm(T.mul(me.b)), 'lower is better', cmp(T.mul, true))}
      ${row('Mem scan', 'Time to read and check a block of memory (RAM). Tests the "roads" (bus) between chip and memory; cache helps.', tm(T.mem(me.b)), 'lower is better', cmp(T.mem, true))}
      <div class="bx-row"><div class="bx-h"><b>Score</b> <span class="muted">100 = Intel 4004 (1971)</span></div><div>A fair average of the four tests compared with the 4004, × 100. So ${n0(me.score)} means about <b>${n0(me.score / 100)}×</b> the first microprocessor overall.</div>
        <div class="bx-v">Your best <b class="c">${n0(me.score)}</b> vs ${nm(top)} <b>${n0(top.score)}</b>: ${lead >= 1 ? 'you lead by <b class="g">' + Math.round((lead - 1) * 100) + '%</b>' : 'you are behind by <b class="r">' + Math.round((1 - lead) * 100) + '%</b>'}${lead > 1.5 ? ' - a very big lead for this year; real leaders were rarely this far ahead.' : ''}.</div></div>
      <div class="bx-row"><div class="bx-h"><b>Price</b></div><div>What one chip sells for today. Old chips get cheaper every year; workstation chips cost more for the same core because businesses pay more.</div></div>
      ${main ? `<div class="bx-row"><div class="bx-h"><b>Your chips compared</b></div><div>${hot ? `Your main chip runs at <b class="r">${Math.round(SE.cpuTemp())} °C</b>. Over 85 °C it slows itself down by 20% to survive, so it scores ${n0(main.score)} while chips built on the same design score more. Cooling research or a smaller process (fewer watts per transistor) fixes it; a slower crystal only helps when the chip still beats the rivals at the lower speed.` : `Your main chip runs at <b class="a">${Math.round(SE.cpuTemp())} °C</b> (safe, under 85 °C).`} ${S.board.crystalKHz < S.cpu.maxKHz * 0.99 ? `It runs at ${SE.fmtHz(SE.clockKHz())} although it is rated ${SE.fmtHz(S.cpu.maxKHz)}: a slower crystal keeps it cool and the lead realistic.` : ''}</div></div>` : ''}
    </div>`;
  };
  const css = document.createElement('style');
  css.textContent = `.bx .bx-row{padding:8px 0;border-top:1px solid rgba(255,255,255,.07);font-size:13px}.bx .bx-row:first-of-type{border-top:0}.bx .bx-h{margin-bottom:2px}.bx .bx-v{margin-top:3px;font-size:12.5px}`;
  document.head.appendChild(css);
})();
