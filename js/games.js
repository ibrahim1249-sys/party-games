// Room games. These run only on the host's phone; every phone just draws the "view" it is sent.
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(a|an|the) (?=.)/, '');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOne = a => a[Math.random() * a.length | 0];
const fmt = n => Number(n).toLocaleString('en-CA').replace(/\u00a0/g, ',');
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; }
  return p[b.length];
}
const same = (a, b) => { a = norm(a).replace(/s$/, ''); b = norm(b).replace(/s$/, ''); return a === b || (a.length > 4 && b.length > 4 && lev(a, b) < 2); };
// Hands out prompts without repeats, even between visits.
function deal(key, arr) {
  let used = []; try { used = JSON.parse(localStorage['used_' + (dark ? 'x_' : '') + key] || '[]'); } catch (e) {}
  let left = arr.map((_, i) => i).filter(i => !used.includes(i));
  if (!left.length) { used = []; left = arr.map((_, i) => i); }
  const i = pickOne(left); used.push(i);
  try { localStorage['used_' + (dark ? 'x_' : '') + key] = JSON.stringify(used); } catch (e) {}
  return arr[i];
}

function base(H) {
  const g = { round: 0, ph: '', seq: 0, ps: [], done: new Set(), gain: {}, end: 0, tot: 0, t: 0 };
  g.to = (ph, sec, fn) => {
    clearTimeout(g.t); g.ph = ph; g.done = new Set(); g.seq++; g.tot = (sec || 0) * 1000; g.end = sec ? Date.now() + g.tot : 0; g.onAll = fn;
    if (sec) g.t = setTimeout(fn, g.tot);
    H.push();
  };
  g.newRound = () => { g.round++; g.gain = {}; g.ps = H.online(); };
  g.add = (p, n) => { g.gain[p] = (g.gain[p] || 0) + n; H.add(p, n); };
  g.mark = p => { g.done.add(p); g.check(); };
  g.who = () => g.ps;
  g.check = () => { const w = g.who().filter(p => H.isOn(p)); if (g.onAll && ['write', 'vote', 'steal', 'go'].includes(g.ph) && w.every(p => g.done.has(p))) g.onAll(); else H.push(); };
  g.v = o => ({ k: g.seq, left: g.end ? Math.max(0, g.end - Date.now()) : 0, tot: g.tot, round: g.rounds ? g.round + ' of ' + g.rounds : '', ...o });
  g.prog = () => g.who().map(p => [p, g.done.has(p) ? 1 : 0]);
  g.stop = () => { clearTimeout(g.t); g.dead = true; };
  g.nextOr = fn => g.round >= g.rounds ? H.over() : fn();
  g.nextLabel = () => g.round >= g.rounds ? 'See final scores' : 'Next round';
  g.late = () => g.v({ h: 'You’re in!', p: 'A round is already going. You’ll be dealt in on the next one.' });
  return g;
}

const MAKE = {
  bluff(H) {
    const g = base(H); g.rounds = 5; let q, lies, opts, votes;
    const go = () => { g.newRound(); q = deal('bluff', C('bluff')); lies = {}; votes = {}; g.to('write', 75, toVote); };
    const toVote = () => {
      opts = [{ l: q[1], real: true, by: [] }];
      for (const p in lies) { const o = opts.find(o => !o.real && norm(o.l) === norm(lies[p])); o ? o.by.push(p) : opts.push({ l: lies[p], by: [p] }); }
      for (const d of shuffle(C('bluff'))) { if (opts.length >= 4) break; if (!opts.some(o => same(o.l, d[1]))) opts.push({ l: d[1], by: [] }); }
      opts = shuffle(opts); g.to('vote', 45, reveal);
    };
    const reveal = () => {
      for (const p in votes) { const o = opts[votes[p]]; if (o.real) g.add(p, 1000); else o.by.forEach(b => g.add(b, 500)); }
      g.to('reveal');
    };
    g.start = go;
    g.msg = (p, m) => {
      if (g.ph === 'write' && m.a === 'in' && g.ps.includes(p) && !g.done.has(p)) {
        const x = String(m.x).trim().slice(0, 40); if (!norm(x)) return;
        if (q.slice(1).some(a => same(a, x))) return H.toast(p, 'That’s the real answer! Write a lie instead.');
        lies[p] = x; g.mark(p);
      } else if (g.ph === 'vote' && m.a === 'pick' && g.ps.includes(p) && !g.done.has(p) && opts[m.i] && !opts[m.i].by.includes(p)) { votes[p] = m.i; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: q[0], fill: q[1], scores: g.gain, next: g.nextLabel(),
        list: [...opts].sort((a, b) => !!a.real - !!b.real).filter(o => o.real || o.by.length || Object.values(votes).includes(opts.indexOf(o)))
          .map(o => ({ l: o.l, hi: o.real, tag: o.real ? 'The truth' : o.by.length ? 'Lie by' : 'Decoy', by: o.by, votes: Object.keys(votes).filter(v => opts[votes[v]] === o) })) });
      if (!g.ps.includes(p)) return g.late();
      if (g.ph === 'write') return g.v({ h: q[0], prog: g.prog(), ...(g.done.has(p) ? { wait: 'Lie locked in. Keep a straight face.' } : { p: 'Fill the blank with a believable lie.', input: { ph: 'Your lie', max: 40, btn: 'Submit lie' } }) });
      return g.v({ h: q[0], prog: g.prog(), ...(g.done.has(p) ? { wait: 'Vote in. Waiting on the others.' } : { p: 'Which one is true?', choices: opts.map((o, i) => ({ i, l: o.l, off: o.by.includes(p) ? 'yours' : '' })) }) });
    };
    return g;
  },

  punch(H) {
    const g = base(H); g.rounds = 5; let q, ans, order, votes;
    const go = () => { g.newRound(); q = deal('punch', C('punch')); ans = {}; votes = {}; g.to('write', 90, toVote); };
    const toVote = () => { order = shuffle(Object.keys(ans)); if (order.length < 2) return reveal(); g.to('vote', 45, reveal); };
    const reveal = () => {
      const n = Object.keys(votes).length;
      order.forEach((p, i) => { const c = Object.values(votes).filter(v => v === i).length; if (c) g.add(p, c * 100 + (n > 2 && c >= n - 1 ? 150 : 0)); });
      g.to('reveal');
    };
    g.start = go;
    g.msg = (p, m) => {
      if (g.ph === 'write' && m.a === 'in' && g.ps.includes(p) && !g.done.has(p)) { const x = String(m.x).trim().slice(0, 90); if (x) { ans[p] = x; g.mark(p); } }
      else if (g.ph === 'vote' && m.a === 'pick' && g.ps.includes(p) && !g.done.has(p) && order[m.i] && order[m.i] !== p) { votes[p] = m.i; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      if (g.ph === 'reveal') {
        const c = i => Object.keys(votes).filter(v => votes[v] === i), top = Math.max(1, ...order.map((_, i) => c(i).length));
        return g.v({ h: q, scores: g.gain, next: g.nextLabel(), p: order.length ? '' : 'Nobody wrote anything. Tough crowd.',
          list: order.map((o, i) => ({ l: ans[o], by: [o], tag: '', votes: c(i), hi: c(i).length === top })).sort((a, b) => b.votes.length - a.votes.length) });
      }
      if (!g.ps.includes(p)) return g.late();
      if (g.ph === 'write') return g.v({ h: q, prog: g.prog(), ...(g.done.has(p) ? { wait: 'Locked in. Comedy takes time.' } : { p: 'Funniest answer wins.', input: { ph: 'Your answer', max: 90, btn: 'Send it', area: 1 } }) });
      return g.v({ h: q, prog: g.prog(), ...(g.done.has(p) ? { wait: 'Vote in. Waiting on the others.' } : { p: 'Vote for the funniest.', choices: order.map((o, i) => ({ i, l: ans[o], off: o === p ? 'yours' : '' })) }) });
    };
    return g;
  },

  sketch(H) {
    const g = base(H); let queue = [], drawer, opts, word, ops, feed, got, hintT;
    const next = () => {
      queue = queue.filter(p => H.isOn(p)); if (!queue.length) return H.over();
      drawer = queue.shift(); g.newRound(); ops = []; feed = []; got = []; word = '';
      opts = []; while (opts.length < 3) { const w = deal('sketch', C('sketch')); if (!opts.includes(w)) opts.push(w); }
      H.raw({ k: 'clear' }); g.to('pick', 15, () => draw(pickOne(opts)));
    };
    const draw = w => { word = w; g.to('draw', 80, reveal); };
    const reveal = () => { if (g.ph === 'draw') g.to('reveal', 9, next); };
    g.start = () => { const on = shuffle(H.online()); queue = on.length <= 4 ? [...on, ...on] : on; g.rounds = queue.length; next(); };
    const guessers = () => H.online().filter(p => p !== drawer);
    g.check = () => { if (g.ph === 'draw' && (!H.isOn(drawer) || guessers().every(p => got.includes(p)))) reveal(); else if (g.ph === 'pick' && !H.isOn(drawer)) next(); else H.push(); };
    g.sync = send => ops.forEach(o => send(o));
    g.msg = (p, m) => {
      if (g.ph === 'pick' && p === drawer && m.a === 'pick' && opts[m.i]) draw(opts[m.i]);
      else if (g.ph === 'draw' && p === drawer && m.a === 'ink') {
        if (m.clear) { ops = []; return H.raw({ k: 'clear' }, p); }
        if (!Array.isArray(m.p) || m.p.length > 400 || ops.length > 6000) return;
        const o = { k: 'ink', n: !!m.n, c: m.c & 7, w: m.w & 3, p: m.p.map(x => x | 0) }; ops.push(o); H.raw(o, p);
      } else if (g.ph === 'draw' && p !== drawer && m.a === 'in' && !got.includes(p)) {
        const x = String(m.x).trim().slice(0, 30); if (!norm(x)) return;
        const a = norm(x).replace(/ /g, ''), b = norm(word).replace(/ /g, '');
        if (a === b || a === b + 's' || a + 's' === b) {
          got.push(p); g.add(p, 100 + Math.round(200 * Math.max(0, g.end - Date.now()) / g.tot)); g.add(drawer, 75); feed.push([p, '', 1]); H.sfx('good'); g.check();
        } else { if (lev(a, b) === 1) H.toast(p, 'So close!'); feed.push([p, x, 0]); feed = feed.slice(-5); H.push(); }
      } else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) next();
    };
    g.view = p => {
      const d = H.name(drawer);
      if (g.ph === 'pick') return p === drawer ? g.v({ h: 'You’re drawing!', p: 'Pick a word.', choices: opts.map((l, i) => ({ i, l })) }) : g.v({ h: d + ' is picking a word', wait: 'Get ready to guess.' });
      if (g.ph === 'reveal') return g.v({ h: 'It was “' + word + '”', pad: 'view', scores: g.gain, next: queue.length ? 'Next drawing' : 'See final scores' });
      const mask = [...word].map(c => c === ' ' ? '\u2003' : '_').join(' ');
      if (p === drawer) return g.v({ h: 'Draw: ' + word, pad: 'draw', feed });
      return g.v({ mask, h: '', pad: 'view', feed, ...(got.includes(p) ? { wait: 'Got it! It’s “' + word + '”.' } : { input: { ph: 'What is it?', max: 30, btn: 'Guess', stay: 1 } }) });
    };
    return g;
  },

  imposter(H) {
    const g = base(H); g.rounds = 3; let cat, word, imp, votes, first, caught, opts, stole;
    const go = () => { g.newRound(); cat = pickOne(Object.keys(C('imposter'))); word = pickOne(C('imposter')[cat]); imp = pickOne(g.ps); first = pickOne(g.ps); votes = {}; caught = stole = false; g.to('talk', 240, vote); };
    const vote = () => g.to('vote', 40, tally);
    const tally = () => {
      const c = {}; Object.values(votes).forEach(v => c[v] = (c[v] || 0) + 1); const top = Math.max(0, ...Object.values(c));
      caught = top > 0 && c[imp] === top && Object.values(c).filter(x => x === top).length === 1;
      if (caught && H.isOn(imp)) { opts = shuffle([word, ...shuffle(C('imposter')[cat].filter(w => w !== word)).slice(0, 5)]); g.to('steal', 25, reveal); } else reveal();
    };
    const reveal = () => {
      if (!caught) g.add(imp, 300); else if (stole) g.add(imp, 200);
      for (const p in votes) if (votes[p] === imp && p !== imp) g.add(p, 100);
      if (caught && !stole) g.ps.forEach(p => p !== imp && g.add(p, 100));
      g.to('reveal');
    };
    g.start = go; g.who = () => g.ph === 'steal' ? [imp] : g.ps;
    g.msg = (p, m) => {
      if (g.ph === 'talk' && m.a === 'next' && H.isHost(p)) vote();
      else if (g.ph === 'vote' && m.a === 'pick' && g.ps.includes(p) && !g.done.has(p) && g.ps.includes(m.i) && m.i !== p) { votes[p] = m.i; g.mark(p); }
      else if (g.ph === 'steal' && p === imp && m.a === 'pick' && opts[m.i]) { stole = opts[m.i] === word; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: H.name(imp) + ' was the imposter', p: 'The word was “' + word + '”. ' + (!caught ? 'They got away with it.' : stole ? 'Caught, but they guessed the word and stole it back.' : 'Caught red-handed.'),
        scores: g.gain, next: g.nextLabel(), list: g.ps.filter(x => Object.values(votes).includes(x)).map(x => ({ l: H.name(x), hi: x === imp, tag: '', by: [], votes: Object.keys(votes).filter(v => votes[v] === x) })) });
      if (!g.ps.includes(p)) return g.late();
      if (g.ph === 'talk') return g.v({ secret: p === imp ? 'You’re the imposter' : word, cat, h: 'Category: ' + cat, next: 'Start the vote',
        p: H.name(first) + ' goes first. Take turns out loud saying one word about it. Too obvious helps the imposter; too vague makes you look guilty.' });
      if (g.ph === 'vote') return g.v({ h: 'Who’s the imposter?', prog: g.prog(), ...(g.done.has(p) ? { wait: 'Accusation made.' } : { choices: g.ps.filter(x => x !== p).map(x => ({ i: x, l: H.name(x), who: x })) }) });
      return p === imp ? g.v({ h: 'Busted! Guess the word to steal it back.', choices: opts.map((l, i) => ({ i, l })) }) : g.v({ h: H.name(imp) + ' is caught!', wait: 'They get one guess at the secret word…' });
    };
    return g;
  },

  likely(H) {
    const g = base(H); g.rounds = 8; let q, votes;
    const go = () => { g.newRound(); q = deal('likely', C('likely')); votes = {}; g.to('vote', 40, reveal); };
    const tally = () => { const c = {}; for (const p in votes) (c[votes[p]] = c[votes[p]] || []).push(p); return Object.entries(c).sort((a, b) => b[1].length - a[1].length); };
    const reveal = () => { const t = tally(), top = t.length ? t[0][1].length : 0; t.filter(x => x[1].length === top).forEach(x => x[1].forEach(p => g.add(p, 100))); g.to('reveal'); };
    g.start = go;
    g.msg = (p, m) => {
      if (g.ph === 'vote' && m.a === 'pick' && g.ps.includes(p) && !g.done.has(p) && g.ps.includes(m.i)) { votes[p] = m.i; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      const h = 'Who’s most likely to ' + q + '?';
      if (g.ph === 'reveal') { const t = tally(); return g.v({ h, p: t.length ? 'Points if you voted with the crowd.' : 'Nobody voted.', scores: g.gain, next: g.nextLabel(), list: t.map(([x, v]) => ({ l: H.name(x), hi: v.length === t[0][1].length, tag: '', by: [], votes: v })) }); }
      if (!g.ps.includes(p)) return g.late();
      return g.v({ h, prog: g.prog(), ...(g.done.has(p) ? { wait: 'Judgement passed.' } : { choices: g.ps.map(x => ({ i: x, l: H.name(x) + (x === p ? ' (you)' : ''), who: x })) }) });
    };
    return g;
  },

  hive(H) {
    const g = base(H); g.rounds = 7; let q, ans, groups;
    const go = () => { g.newRound(); q = deal('hive', C('hive')); ans = {}; g.to('write', 40, reveal); };
    const reveal = () => {
      groups = []; for (const p in ans) { const o = groups.find(o => same(o.l, ans[p])); o ? o.ps.push(p) : groups.push({ l: ans[p], ps: [p] }); }
      groups.sort((a, b) => b.ps.length - a.ps.length); groups.forEach(o => o.ps.length > 1 && o.ps.forEach(p => g.add(p, o.ps.length * 50))); g.to('reveal');
    };
    g.start = go;
    g.msg = (p, m) => {
      if (g.ph === 'write' && m.a === 'in' && g.ps.includes(p) && !g.done.has(p)) { const x = String(m.x).trim().slice(0, 30); if (norm(x)) { ans[p] = x; g.mark(p); } }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: q, scores: g.gain, next: g.nextLabel(), p: groups.some(o => o.ps.length > 1) ? '' : 'Not one match. You people have never met.', list: groups.map(o => ({ l: o.l, hi: o.ps.length > 1, tag: '', by: o.ps, votes: [] })) });
      if (!g.ps.includes(p)) return g.late();
      return g.v({ h: q, prog: g.prog(), ...(g.done.has(p) ? { wait: 'Beaming your thoughts to the hive.' } : { p: 'Type what you think everyone else will type.', input: { ph: 'One answer', max: 30, btn: 'Lock it in' } }) });
    };
    return g;
  },

  ball(H) {
    const g = base(H); g.rounds = 7; let q, ans, rank;
    const go = () => { g.newRound(); q = deal('ball', C('ball')); ans = {}; g.to('write', 40, reveal); };
    const reveal = () => {
      rank = Object.entries(ans).map(([p, x]) => ({ p, x, d: Math.abs(x - q[1]) })).sort((a, b) => a.d - b.d);
      const ds = [...new Set(rank.map(r => r.d))]; rank.forEach(r => { r.pl = ds.indexOf(r.d); const s = [300, 200, 100][r.pl] || 0; if (s) g.add(r.p, s + (r.d === 0 ? 200 : 0)); }); g.to('reveal');
    };
    g.start = go;
    g.msg = (p, m) => {
      if (g.ph === 'write' && m.a === 'in' && g.ps.includes(p) && !g.done.has(p)) { const s = String(m.x).replace(/[, ]/g, ''), x = Number(s); if (!s || !isFinite(x)) return H.toast(p, 'Numbers only.'); ans[p] = x; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    const show = n => q[2] === '' ? String(n) : fmt(n) + ' ' + q[2];
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: q[0], big: show(q[1]), scores: g.gain, next: g.nextLabel(), list: rank.map(r => ({ l: show(r.x), hi: r.pl === 0, tag: r.d === 0 ? 'Bang on!' : 'off by ' + fmt(r.d), by: [r.p], votes: [] })) });
      if (!g.ps.includes(p)) return g.late();
      return g.v({ h: q[0], prog: g.prog(), ...(g.done.has(p) ? { wait: 'Guess is in.' } : { p: 'Closest guess wins. No looking it up.', input: { ph: 'Your guess', max: 14, num: 1, btn: 'Lock it in' } }) });
    };
    return g;
  },

  trail(H) {
    const g = base(H); g.rounds = 5; const W = 40, HH = 48, D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let S, grid, loop, n, winner;
    const go = () => {
      clearTimeout(loop); g.newRound(); grid = new Array(W * HH).fill(0); n = 0; winner = null; const c = g.ps.length, off = Math.random() * 6.28;
      S = shuffle(g.ps).map((p, i) => {
        const a = off + i / c * 6.283, x = Math.round(W / 2 + Math.cos(a) * W * .34), y = Math.round(HH / 2 + Math.sin(a) * HH * .34);
        const tx = W / 2 - x, ty = HH / 2 - y; return { p, x, y, d: Math.abs(tx) > Math.abs(ty) ? (tx > 0 ? 1 : 3) : (ty > 0 ? 2 : 0), q: [], on: true, gap: 14 + Math.random() * 14 | 0 };
      });
      S.forEach((s, i) => grid[s.y * W + s.x] = i + 1);
      H.raw(reset()); g.to('ready', 3, () => { g.to('run'); H.sfx('go'); tick(); });
    };
    const reset = () => ({ k: 'reset', W, H: HH, s: S.map(s => [s.p, s.x, s.y, s.d]), g: grid.map(c => String.fromCharCode(48 + c)).join('') });
    const tick = () => {
      if (g.dead || g.ph !== 'run') return; n++;
      const live = S.filter(s => s.on), dead = [];
      live.forEach(s => { if (!H.isOn(s.p)) return dead.push(s); if (s.q.length) s.d = s.q.shift(); s.nx = s.x + D[s.d][0]; s.ny = s.y + D[s.d][1]; if (s.nx < 0 || s.ny < 0 || s.nx >= W || s.ny >= HH || grid[s.ny * W + s.nx]) dead.push(s); });
      live.forEach(s => { if (!dead.includes(s) && live.some(o => o !== s && !dead.includes(o) && o.nx === s.nx && o.ny === s.ny)) s.hit = 1; });
      live.forEach(s => { if (s.hit) dead.push(s); }); dead.forEach(s => s.on = false);
      const out = [];
      live.forEach(s => { const i = S.indexOf(s); if (s.on) { s.x = s.nx; s.y = s.ny; const solid = --s.gap > 2 || s.gap < 0; if (s.gap < 0) s.gap = 14 + Math.random() * 16 | 0; if (solid) grid[s.y * W + s.x] = i + 1; out.push([i, s.x, s.y, solid ? 1 : 0]); } else out.push([i, -1, 0, 0]); });
      H.raw({ k: 'step', s: out });
      const alive = S.filter(s => s.on);
      if (dead.length) { alive.forEach(s => g.add(s.p, 50 * dead.length)); H.sfx('boom'); }
      if (alive.length < 2) { winner = alive[0] ? alive[0].p : null; if (winner) g.add(winner, 50); loop = setTimeout(() => g.dead || g.to('reveal'), 900); return; }
      loop = setTimeout(tick, Math.max(70, 125 - n * .22));
    };
    const stop = g.stop; g.stop = () => { clearTimeout(loop); stop(); };
    g.start = go; g.sync = send => send(reset());
    g.msg = (p, m) => {
      if (m.a === 'dir' && (g.ph === 'run' || g.ph === 'ready')) { const s = S.find(s => s.p === p && s.on), d = m.d & 3; if (!s || s.q.length > 2) return; const last = s.q.length ? s.q[s.q.length - 1] : s.d; if ((last + d) % 2) s.q.push(d); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: winner ? H.name(winner) + ' survives!' : 'Everybody crashed!', arena: 'still', scores: g.gain, next: g.nextLabel() });
      return g.v({ h: '', arena: 'live', ready: g.ph === 'ready', p: g.ps.includes(p) ? 'Swipe anywhere to turn. Don’t hit anything.' : 'Watching this one. You’re in next round.' });
    };
    return g;
  },

  trivia(H) {
    const g = base(H); g.rounds = 10; let q, opts, votes, streak = {};
    const go = () => { g.newRound(); q = deal('trivia', C('trivia')); opts = shuffle(q.slice(2)); votes = {}; g.to('vote', 18, reveal); };
    const reveal = () => {
      g.ps.forEach(p => { const v = votes[p]; if (v && opts[v.i] === q[2]) { streak[p] = (streak[p] || 0) + 1; g.add(p, 500 + Math.round(500 * v.f) + Math.min(streak[p] - 1, 4) * 50); } else streak[p] = 0; });
      g.to('reveal', 10, () => g.nextOr(go));
    };
    g.start = go;
    g.msg = (p, m) => {
      if (g.ph === 'vote' && m.a === 'pick' && g.ps.includes(p) && !g.done.has(p) && opts[m.i]) { votes[p] = { i: m.i, f: Math.max(0, g.end - Date.now()) / g.tot }; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ cat: q[0], h: q[1], verdict: g.ps.includes(p) ? (g.gain[p] ? 'right' : 'wrong') : '', scores: g.gain, next: g.nextLabel(),
        list: opts.map((l, i) => ({ l, hi: l === q[2], tag: '', by: [], votes: Object.keys(votes).filter(x => votes[x].i === i) })).filter(o => o.hi || o.votes.length).sort((a, b) => b.hi - a.hi) });
      if (!g.ps.includes(p)) return g.late();
      return g.v({ cat: q[0], h: q[1], prog: g.prog(), quiz: 1, mine: votes[p] ? votes[p].i : -1, choices: opts.map((l, i) => ({ i, l })) });
    };
    return g;
  },

  react(H) {
    const g = base(H); g.rounds = 7; let ms, rank, fakes;
    const go = () => { g.newRound(); ms = {}; const wait = 2 + Math.random() * 5; fakes = Math.random() < .5 ? [[.35 + Math.random() * .4, pickOne(C('fakes'))]] : []; g.to('hold', wait, () => { if (!g.dead) g.to('go', 4, reveal); }); g.tot = 0; };
    const reveal = () => {
      rank = Object.entries(ms).map(([p, x]) => ({ p, x })).sort((a, b) => a.x - b.x); const ok = rank.filter(r => r.x < 9000);
      ok.forEach((r, i) => g.add(r.p, [300, 200, 100][i] || 50)); rank.filter(r => r.x >= 9000).forEach(r => g.add(r.p, -100)); g.to('reveal');
    };
    g.start = go;
    g.msg = (p, m) => {
      if (m.a === 'hit' && g.ps.includes(p) && ms[p] == null) {
        if (g.ph === 'hold') { ms[p] = 9999; H.sfx('bad'); H.push(); }
        else if (g.ph === 'go') { ms[p] = m.early ? 9999 : Math.min(4000, Math.max(60, +m.ms || 4000)); g.mark(p); }
      } else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
    };
    // someone who jumped early counts as finished for this round
    const mark0 = g.to; g.to = (ph, s, fn) => { mark0(ph, s, fn); if (ph === 'go') { g.ps.forEach(p => ms[p] != null && g.done.add(p)); g.check(); } };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: rank.length && rank[0].x < 9000 ? H.name(rank[0].p) + ' is fastest' : 'Nobody got it', scores: g.gain, next: g.nextLabel(), list: rank.map((r, i) => ({ l: r.x >= 9000 ? 'Too early!' : Math.round(r.x) + ' ms', hi: i === 0 && r.x < 9000, tag: '', by: [r.p], votes: [] })) });
      if (!g.ps.includes(p)) return g.late();
      const o = g.v({ react: ms[p] >= 9000 ? 'early' : ms[p] != null ? 'done' : g.ph, fakes: g.ph === 'hold' ? fakes.map(f => [f[0] * Math.max(0, g.end - Date.now()), f[1]]) : [] }); o.left = o.tot = 0; return o;
    };
    return g;
  },

  truths(H) {
    const g = base(H); let sub = {}, queue = [], who, opts, votes;
    const write = () => { g.ps = H.online(); g.to('write', 150, begin); };
    const begin = () => { queue = shuffle(Object.keys(sub)); g.rounds = queue.length; if (!queue.length) return H.over(); next(); };
    const next = () => { if (!queue.length) return H.over(); g.newRound(); who = queue.shift(); votes = {}; opts = shuffle(sub[who].map((l, i) => ({ l, lie: i === 2 }))); g.to('vote', 60, reveal); };
    const reveal = () => { for (const p in votes) if (opts[votes[p]].lie) g.add(p, 200); else g.add(who, 100); g.to('reveal'); };
    g.start = write; g.who = () => g.ph === 'write' ? g.ps : g.ps.filter(p => p !== who);
    g.msg = (p, m) => {
      if (g.ph === 'write' && m.a === 'in3' && g.ps.includes(p) && !g.done.has(p) && Array.isArray(m.x) && m.x.length === 3) { const x = m.x.map(s => String(s).trim().slice(0, 70)); if (x.every(Boolean)) { sub[p] = x; g.mark(p); } }
      else if (g.ph === 'vote' && m.a === 'pick' && g.who().includes(p) && !g.done.has(p) && opts[m.i]) { votes[p] = m.i; g.mark(p); }
      else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) next();
    };
    g.view = p => {
      if (g.ph === 'reveal') return g.v({ h: H.name(who) + '’s lie was…', scores: g.gain, next: queue.length ? 'Next person' : 'See final scores', list: opts.map((o, i) => ({ l: o.l, hi: o.lie, tag: o.lie ? 'The lie' : 'True', by: [], votes: Object.keys(votes).filter(v => votes[v] === i) })).sort((a, b) => b.hi - a.hi) });
      if (!g.ps.includes(p)) return g.late();
      if (g.ph === 'write') return g.v({ h: 'Two truths and a lie', prog: g.prog(), ...(g.done.has(p) ? { wait: 'Saved. Practise your poker face.' } : { p: dark ? 'About you, and the filthier the better. They’ll be shuffled.' : 'About you. They’ll be shuffled.', three: 1 }) });
      if (p === who) return g.v({ h: 'They’re guessing your lie', wait: 'Look innocent.', prog: g.prog() });
      return g.v({ h: 'Which one is ' + H.name(who) + '’s lie?', prog: g.prog(), ...(g.done.has(p) ? { wait: 'Vote in. Make them sweat.' } : { choices: opts.map((o, i) => ({ i, l: o.l })) }) });
    };
    return g;
  }
};

MAKE.never = H => {
  const g = base(H); g.rounds = 10; let q, votes;
  const go = () => { g.newRound(); q = deal('never', DARK.never); votes = {}; g.to('vote', 30, reveal); };
  const reveal = () => { for (const p in votes) if (votes[p] === 0) g.add(p, 100); g.to('reveal'); };
  g.start = go;
  g.msg = (p, m) => {
    if (g.ph === 'vote' && m.a === 'pick' && g.ps.includes(p) && !g.done.has(p) && (m.i === 0 || m.i === 1)) { votes[p] = m.i; g.mark(p); }
    else if (g.ph === 'reveal' && m.a === 'next' && H.isHost(p)) g.nextOr(go);
  };
  g.view = p => {
    const h = 'Never have I ever ' + q; const who = i => Object.keys(votes).filter(v => votes[v] === i);
    if (g.ph === 'reveal') return g.v({ h, p: who(0).length ? 'Guilty parties, explain yourselves.' : 'Not one of you. Sure.', scores: g.gain, next: g.nextLabel(), list: [['Guilty', 0], ['Never', 1]].filter(x => who(x[1]).length).map(([l, i]) => ({ l, hi: i === 0, tag: '', by: who(i), votes: [] })) });
    if (!g.ps.includes(p)) return g.late();
    return g.v({ h, prog: g.prog(), ...(g.done.has(p) ? { wait: 'Confession received.' } : { p: 'Everyone sees the answers. Skip it by letting the timer run out.', choices: [{ i: 0, l: 'I have' }, { i: 1, l: 'Never' }] }) });
  };
  return g;
};

MAKE.mafia = H => {
  const g = base(H); let role = {}, alive = [], night = 0, picks = {}, saved = null, out = null, news = '', clue = '', won = '', picksDay = {};
  const R = { mafia: 'Mafia', doc: 'Doctor', cop: 'Detective', town: 'Townsperson' };
  const JOB = { mafia: 'Each night, quietly pick someone to take out. By day, act innocent.', doc: 'Each night, protect one person. Not the same one twice in a row.', cop: 'Each night, check one person to learn if they’re Mafia.', town: 'No powers. Watch, argue and vote out the Mafia.' };
  const on = p => alive.includes(p), team = r => alive.filter(p => role[p] === r), LIST = ['roles', 'night', 'vote'];
  const top = o => { const c = {}; Object.values(o).forEach(v => c[v] = (c[v] || 0) + 1); const m = Math.max(0, ...Object.values(c)); return Object.keys(c).filter(k => c[k] === m); };
  g.who = () => alive;
  g.check = () => { const w = alive.filter(p => H.isOn(p)); if (g.onAll && LIST.includes(g.ph) && w.length && w.every(p => g.done.has(p))) g.onAll(); else H.push(); };
  const finished = () => {
    const m = team('mafia').length; if (m && m < alive.length - m) return false;
    won = m ? 'mafia' : 'town'; g.ps.forEach(p => { if ((role[p] === 'mafia') === (won === 'mafia')) g.add(p, 100); }); g.to('end'); H.sfx(m ? 'boom' : 'good'); return true;
  };
  g.start = () => {
    g.newRound(); const o = shuffle(g.ps), n = o.length, k = n < 7 ? 1 : n < 11 ? 2 : 3;
    o.forEach((p, i) => role[p] = i < k ? 'mafia' : i === k ? 'cop' : i === k + 1 && n > 4 ? 'doc' : 'town'); alive = [...g.ps]; g.to('roles', 40, dusk);
  };
  const dusk = () => {
    const gone = alive.filter(p => !H.isOn(p)); alive = alive.filter(p => H.isOn(p)); // anyone whose phone left is out
    if (gone.length && finished()) return; night++; picks = {}; clue = ''; g.to('night', 45, dawn);
  };
  const dawn = () => {
    const hits = {}; team('mafia').forEach(p => { if (picks[p]) hits[p] = picks[p]; });
    const t = top(hits), hit = t.length && night > 1 ? pickOne(t) : null, doc = team('doc')[0], safe = doc ? picks[doc] : null; saved = night > 1 && safe || null;
    const cop = g.ps.find(p => role[p] === 'cop'); if (cop && on(cop) && picks[cop]) { clue = H.name(picks[cop]) + (role[picks[cop]] === 'mafia' ? ' is Mafia' : ' is not Mafia'); }
    out = hit && hit !== safe ? hit : null;
    if (out) { alive = alive.filter(p => p !== out); news = deal('mafia', C('mafia')).replace('{n}', H.name(out)); } else news = hit ? 'The Mafia struck, but the doctor got there in time. Nobody died.' : night === 1 ? 'The first night passes quietly. The Mafia is among you.' : 'A quiet night. Nobody died.';
    if (finished()) return; g.to('day', 240, () => g.to('vote', 45, verdict)); if (out) H.sfx('boom');
  };
  const verdict = () => {
    const t = top(picksDay); out = t.length === 1 && t[0] !== 'skip' ? t[0] : null; if (out) alive = alive.filter(p => p !== out);
    if (finished()) return; g.to('verdict', 20, dusk);
  };
  const to = g.to; g.to = (ph, s, fn) => { if (ph === 'vote') picksDay = {}; to(ph, s, fn); };
  g.msg = (p, m) => {
    if (m.a === 'next' && H.isHost(p)) { if (g.ph === 'day') g.to('vote', 45, verdict); else if (g.ph === 'verdict') dusk(); else if (g.ph === 'end') H.over(); return; }
    if (m.a !== 'pick' || !on(p) || g.done.has(p)) return;
    if (g.ph === 'roles') g.mark(p);
    else if (g.ph === 'night' && on(m.i) && (role[p] === 'doc' ? m.i !== saved : m.i !== p) && !(role[p] === 'mafia' && role[m.i] === 'mafia')) { picks[p] = m.i; g.mark(p); }
    else if (g.ph === 'vote' && (m.i === 'skip' || (on(m.i) && m.i !== p))) { picksDay[p] = m.i; g.mark(p); }
  };
  const tally = () => { const c = {}; for (const p in picksDay) (c[picksDay[p]] = c[picksDay[p]] || []).push(p); return Object.entries(c).sort((a, b) => b[1].length - a[1].length).map(([x, v]) => ({ l: x === 'skip' ? 'Skip' : H.name(x), hi: x === out, tag: '', by: [], votes: v })); };
  const ch = f => alive.filter(f).map(x => ({ i: x, l: H.name(x), who: x }));
  g.view = p => {
    const r = role[p], mates = g.ps.filter(x => x !== p && role[x] === 'mafia').map(H.name.bind(H)), me = R[r] + (r === 'mafia' && mates.length ? ', with ' + mates.join(' & ') : '');
    const v = o => g.v({ label: night ? (g.ph === 'night' ? 'Night ' : 'Day ') + night : 'Roles', ...o });
    if (g.ph === 'end') return v({ h: won === 'mafia' ? 'The Mafia wins' : 'The town wins', p: (out ? H.name(out) + ' was the last to go. ' : '') + (won === 'mafia' ? 'There’s nobody left to stop them.' : 'Every last one of them is gone.'), scores: g.gain, next: 'Final scores',
      list: [...g.ps].sort((a, b) => (role[b] === 'mafia') - (role[a] === 'mafia')).map(x => ({ l: H.name(x), hi: role[x] === 'mafia', tag: R[role[x]] + (on(x) ? '' : ', eliminated'), by: [], votes: [] })) });
    const dead = !on(p), sec = r && !dead ? { secret: me, lab: 'Hold to see your role' } : {}, note = !r ? 'You’re watching this one. You’ll be dealt in next game.' : 'You’re out. Watch, and don’t say a word.';
    if (g.ph === 'verdict') return v({ h: out ? H.name(out) + ' is voted out' : 'Nobody is voted out', p: out ? 'They were ' + (role[out] === 'mafia' ? 'Mafia!' : 'innocent. Role: ' + R[role[out]] + '.') : 'The town couldn’t agree.', list: tally(), next: 'Night falls' });
    if (g.ph === 'day') return v({ ...(clue && r === 'cop' && !dead ? { secret: clue, lab: 'Hold to see what you found' } : sec), h: news, p: dead ? note : 'Talk it out. Who’s acting shady?', next: 'Start the vote' });
    if (dead) return v({ h: g.ph === 'night' ? 'The town is asleep' : g.ph === 'vote' ? 'The town is voting' : 'Roles are being dealt', wait: note, prog: g.ph === 'vote' ? g.prog() : [] });
    if (g.ph === 'roles') return v({ ...sec, h: 'Check your role', p: 'Hold the black box where nobody else can see it.', prog: g.prog(), ...(g.done.has(p) ? { wait: 'Waiting on the others.' } : { choices: [{ i: 0, l: 'Got it' }] }) });
    if (g.ph === 'vote') return v({ ...sec, h: 'Who goes?', prog: g.prog(), ...(g.done.has(p) ? { wait: 'Vote is in.' } : { p: 'Most votes is out. A tie saves everyone.', choices: [...ch(x => x !== p), { i: 'skip', l: 'Skip, not sure yet' }] }) });
    if (g.done.has(p)) return v({ h: 'Night ' + night, wait: r === 'cop' ? 'Noted. You’ll get your answer in the morning.' : 'Done. Keep a straight face.', prog: g.prog() });
    const want = r === 'mafia' ? team('mafia').filter(x => x !== p && picks[x]).map(x => H.name(x) + ' picked ' + H.name(picks[x])).join('. ') : '';
    return v({ h: { mafia: night === 1 ? 'Who worries you most?' : 'Who do you take out?', doc: 'Who do you protect?', cop: 'Who do you investigate?', town: 'Who do you suspect?' }[r], prog: g.prog(),
      p: want ? want + '.' : r === 'town' ? 'Just a hunch. It keeps everyone tapping, so nobody can spot the Mafia.' : night === 1 && (r === 'mafia' || r === 'doc') ? 'Practice round. Nobody dies on the first night.' : JOB[r], choices: ch(x => r === 'mafia' ? role[x] !== 'mafia' : r === 'doc' ? x !== saved : x !== p) });
  };
  return g;
};

const GAMES = [
  { id: 'bluff', n: 'A', s: '♠', name: 'Bluff It', min: 2, blurb: 'Make up a lie, spot the truth.', how: 'Everyone gets a weird true fact with a blank in it. Write a fake answer, then try to pick the real one. 1,000 points for finding the truth, 500 for every friend you fool.' },
  { id: 'punch', n: '2', s: '♥', name: 'Punchline', min: 3, blurb: 'Funniest answer wins.', how: 'Everyone answers the same silly prompt. Answers are shown without names and you vote for the best one. Win the whole room for a bonus.' },
  { id: 'sketch', n: '3', s: '♣', name: 'Bad Art', min: 2, blurb: 'Draw it. They guess it live.', how: 'One person draws on their phone and everyone else types guesses as it appears. Faster guesses score more, and the artist scores for every right guess.' },
  { id: 'imposter', n: '4', s: '♦', name: 'Imposter', min: 3, blurb: 'One of you doesn’t know the word.', how: 'Everyone sees a secret word except the imposter. Take turns saying one word about it, argue, then vote. A caught imposter can still steal the round by guessing the word. Be in the same room or on a call.' },
  { id: 'trail', n: '5', s: '♠', name: 'Tail Chase', min: 2, blurb: 'Swipe, dodge, don’t crash.', how: 'Everyone steers a line that never stops and leaves a trail. Hit a wall or any trail and you’re out. Slip through the small gaps. Last one alive wins, and it keeps speeding up.' },
  { id: 'likely', n: '6', s: '♥', name: 'Most Likely To', min: 3, blurb: 'Vote on your friends. Brutal.', how: 'A scenario comes up and everyone secretly votes for who fits it best. You score when you agree with the crowd.' },
  { id: 'hive', n: '7', s: '♣', name: 'Hive Mind', min: 3, blurb: 'Think like everyone else.', how: 'Type the answer you think everyone else will type. The more people you match, the more you score. Original thinkers get nothing.' },
  { id: 'ball', n: '8', s: '♦', name: 'Ballpark', min: 2, blurb: 'Closest guess takes it.', how: 'A question with a number for an answer. Nobody knows it, so guess. Closest three score, and a perfect hit gets a bonus.' },
  { id: 'forehead', n: '9', s: '♠', name: 'Forehead', solo: 1, blurb: 'Phone on your head, friends give clues.', how: 'Pick a deck and hold the phone on your forehead, screen facing your friends. They act it out or describe it. Nod down when you get it, tip up to skip. You can tap instead: right half got it, left half skip.' },
  { id: 'bomb', n: '10', s: '♥', name: 'Time Bomb', solo: 1, blurb: 'Say one, pass it, pray.', how: 'Say something that fits the category, tap, and pass the phone. No repeats. Whoever is holding it when it blows is out. Nobody knows how long the fuse is.' },
  { id: 'trivia', n: 'J', s: '♣', name: 'Trivia Night', min: 2, blurb: 'Ten questions. Speed counts.', how: 'Ten multiple choice questions from all over. Right answers score more the faster you tap, and streaks add a bonus.' },
  { id: 'react', n: 'Q', s: '♦', name: 'Quick Draw', min: 2, blurb: 'Tap on green. Not before.', how: 'Wait for the screen to go green, then tap as fast as you can. Jump early and you lose points. Watch for fake-outs.' },
  { id: 'truths', n: 'K', s: '♠', name: 'Two Truths', min: 3, blurb: 'Two are true. One is a lie.', how: 'Everyone writes two true things and one lie about themselves. Take turns being guessed. You score for catching lies and for fooling people.' },
  { id: 'mafia', n: '★', s: '♠', name: 'Mafia', min: 4, blurb: 'Killers by night. Liars by day.', how: 'Everyone gets a secret role. Nobody dies on the first night. After that, each night the Mafia picks a victim, the Doctor protects someone and the Detective checks someone. By day you argue and vote someone out. Town wins by getting rid of all the Mafia; the Mafia wins once they match the town. The phones run it, so nobody has to narrate. Best with 6 or more, all in one room or on a call.' },
  { id: 'never', n: '★', s: '♥', name: 'Never Have I Ever', min: 3, dark: 1, blurb: 'Confess. Everyone sees.', how: 'A confession comes up and you tap “I have” or “Never”. Then everyone sees who’s guilty. Most guilty wins. Don’t want to answer? Let the timer run out.' }
];
const DARK_BLURB = { mafia: 'Same murders, dirtier alibis.', bluff: 'Filthy facts, filthier lies.', punch: 'Dirtiest answer usually wins.', sketch: 'Yes, you have to draw that.', imposter: 'Same game, worse words.', trail: 'Clean fun. Take a breather.', likely: 'Friendships will be tested.', hive: 'Same gutter, same answer?', ball: 'Size and other numbers.', forehead: 'Act it out. We’re sorry.', bomb: 'Don’t get caught holding it.', trivia: 'Ten very adult questions.', react: 'Don’t go too early.', truths: 'The filthier the better.' };
