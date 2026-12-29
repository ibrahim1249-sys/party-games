// What you see. Draws whatever view the host sends and sends taps back.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const store = { get: k => { try { return localStorage[k]; } catch (e) {} }, set: (k, v) => { try { localStorage[k] = v; } catch (e) {} } };
const EMS = ['🦊', '🐸', '🦖', '🐙', '🦝', '🐔', '🦄', '🐻', '👽', '🤠', '🤖', '👻', '🧀', '🌵', '🍕', '🔥'];
let tok = store.get('tok'); if (!tok) { tok = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('tok', tok); }
let me = { tok, name: store.get('name') || '', em: store.get('em') || pickOne(EMS) };
let host = null, guest = null, S = null, sig = '', lastK = '', endAt = 0, tot = 0, lastTick = 0, connState = '';
const ink = { ops: [] }, tr = { s: [], g: [], W: 40, H: 48 };

let tt; function toast(x) { const t = $('#toast'); t.textContent = x; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 2600); }
const act = m => host ? host.act(S.you, m) : guest && guest.act(m);
const P = id => (S && S.pl.find(p => p.id === id)) || { n: '?', e: '', c: 0 };
const dot = p => `<i style="background:${COLORS[p.c]}">${esc(p.e)}</i>`;
const mini = id => { const p = P(id); return `<span class="mini">${dot(p)}${esc(p.n)}</span>`; };
const amHost = () => S && S.you === S.host;

/* ---------- home ---------- */
const darkSw = () => `<button class="dsw" data-dark aria-pressed="${dark}"><span><b>After Dark</b><small>${dark ? 'On. 18+ prompts.' : '18+ version, for adults only'}</small></span><i></i></button>`;
let okDark = (() => { try { return sessionStorage.adult === '1'; } catch (e) { return false; } })();
function setDark(on) { dark = on; document.documentElement.classList.toggle('dark', on); }
function askDark(yes, no) { if (okDark) return yes(); dlg(`<h2>After Dark is 18+</h2><p>Sexual jokes and very personal questions. Only turn it on if everyone playing is an adult and up for it. Anyone can skip anything.</p><button class="btn" data-v="y">${no ? 'I’m 18 or older' : 'We’re all 18 or older'}</button><button class="btn ghost" data-v="">${no ? 'Leave the room' : 'Never mind'}</button>`, v => { if (v) { okDark = true; try { sessionStorage.adult = '1'; } catch (e) {} yes(); } else no && no(); }, !!no); }
const cards = room => `<div class="deck">${GAMES.filter(g => !g.dark || dark).map(g => { const short = room && !g.solo && S.pl.filter(p => p.on).length < g.min; return `<button class="pc ${short ? 'off' : ''}" data-game="${g.id}"><div class="ix ${'♥♦'.includes(g.s) ? 'red' : ''}">${g.n}<span>${g.s}</span></div><b>${g.name}</b><small>${dark && DARK_BLURB[g.id] || g.blurb}</small>${g.solo ? '<em>One phone</em>' : g.min > 2 ? `<em>${g.min}+ players</em>` : ''}</button>`; }).join('')}</div>`;
function home(msg) {
  S = null; sig = ''; endAt = 0; document.body.className = ''; const code = (location.hash.slice(1).match(/^[a-z]{4}$/i) || [''])[0].toUpperCase();
  app.innerHTML = `<header class="hero"><h1>Rumpus</h1><p>${code ? 'You’ve been invited. Pick a name and jump in.' : 'Fourteen party games on your phones. No app, no sign-up.'}</p></header>
  <section class="sheet"><div><label for="nm">Your name</label><input id="nm" maxlength="12" autocomplete="off" value="${esc(me.name)}" placeholder="What do they call you?"></div>
  <div class="ems" role="group" aria-label="Your icon">${EMS.map(e => `<button data-em="${e}" aria-pressed="${e === me.em}" aria-label="Icon ${e}">${e}</button>`).join('')}</div>
  ${code ? `<button class="btn" data-join="${code}">Join room ${code}</button><button class="btn ghost" data-nocode>Not my room</button>` : `<button class="btn" data-host>Start a room</button><form class="row" id="jf"><input class="code grow" id="cd" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Room code"><button class="btn gold" style="width:auto">Join</button></form>`}</section>
  ${code ? '' : `<div class="sec"><h2>The deck</h2><span>Tap a card for the rules</span></div>${darkSw()}${cards()}`}<p class="foot">Free, no ads, no accounts. Nothing you type is saved anywhere.</p>`;
  if (msg) toast(msg);
}
function saveMe() { const n = $('#nm'); if (n) me.name = n.value.trim().slice(0, 12); if (!me.name) { toast('Pick a name first.'); n && n.focus(); return false; } store.set('name', me.name); store.set('em', me.em); return true; }
function waiting(t, p) { app.innerHTML = `<section class="sheet" style="margin:auto 0"><h2>${t}</h2><p class="p">${p}</p><button class="btn ghost" data-leave>Cancel</button></section>`; }
function startHost() {
  if (!saveMe()) return; Snd.wake(); stayAwake(); waiting('Opening a room…', 'One second.');
  let ready = false; host = new Host(me, m => ready && onMsg(m), c => { ready = true; history.replaceState(null, '', '#' + c); }, () => { host.close(); host = null; home('Couldn’t open a room. Check your internet and try again.'); });
}
function joinRoom(code) {
  if (!saveMe()) return; code = code.toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 4) return toast('Room codes are 4 letters.');
  Snd.wake(); stayAwake(); history.replaceState(null, '', '#' + code); waiting('Joining ' + code + '…', 'Knocking on the door.');
  guest = new Guest(me, code, onMsg, s => { connState = s; if (s === 'failed') { guest = null; home('Couldn’t reach room ' + code + '. Check the code, and that the host still has it open.'); } else if (s === 'retry') { if (S) toast('Reconnecting…'); else waiting('Joining ' + code + '…', 'Still trying. Make sure the host has the room open on their screen.'); } });
}
function leave(msg) { if (host) host.close(); if (guest) guest.close(); host = guest = null; setDark(false); document.querySelectorAll('dialog').forEach(d => d.close()); history.replaceState(null, '', location.pathname + location.search); home(msg); }

/* ---------- messages from the host ---------- */
function onMsg(m) {
  if (m.t === 'bye') { guest = null; setDark(false); document.querySelectorAll('dialog').forEach(d => d.close()); history.replaceState(null, '', location.pathname + location.search); return home(m.why); }
  if (m.t === 's') { Snd.play(m.s); if (m.s === 'boom') buzz(80); return; }
  if (m.t === 'toast') return toast(m.x);
  if (m.t === 'r') return raw(m.m);
  if (m.t === 'v') {
    if (guest) { if (m.dark && !okDark) { S = m; if (!$('dialog')) askDark(() => { setDark(S.dark); sig = lastK = ''; render(); }, () => leave()); return; } if (!!m.dark !== dark) setDark(!!m.dark); }
    S = m; render();
  }
}
function raw(m) {
  if (m.k === 'clear') { ink.ops = []; paintAll(); }
  else if (m.k === 'ink') { ink.ops.push(m); paint(m); }
  else if (m.k === 'reset') { tr.W = m.W; tr.H = m.H; tr.g = [...m.g].map(c => c.charCodeAt(0) - 48); tr.s = m.s.map(s => ({ p: s[0], x: s[1], y: s[2], d: s[3], on: true })); arena(); }
  else if (m.k === 'step') { m.s.forEach(([i, x, y, solid]) => { const s = tr.s[i]; if (!s) return; if (x < 0) { s.on = false; if (S && s.p === S.you) { toast('You’re out!'); buzz(200); } } else { s.x = x; s.y = y; if (solid) tr.g[y * tr.W + x] = i + 1; } }); arena(); }
}

/* ---------- views ---------- */
function render() {
  const v = S.v; endAt = v.left ? Date.now() + v.left : 0; tot = v.tot || 0;
  if (v.lobby) return lobby(); if (v.over) return over(v.over);
  const { left, tot: _t, prog, feed, mask, fakes, mine, ...core } = v, ns = JSON.stringify(core) + S.gid + (v.scores ? JSON.stringify(S.pl.map(p => p.sc)) : '');
  if (ns !== sig) { const fresh = S.gid + v.k !== lastK; lastK = S.gid + v.k; sig = ns; if (fresh && v.scores) Snd.play('next'); game(v, fresh); }
  status(v);
}
function bar(t, s) { return `<div class="bar"><div><b>${t}</b><br><span>${s || ''}</span></div><div class="row"><button class="ico" data-mute aria-label="${Snd.on ? 'Mute' : 'Unmute'}">${Snd.on ? '🔊' : '🔇'}</button><button class="ico" data-menu aria-label="Menu">☰</button></div></div>`; }
function game(v, fresh) {
  const G = GAMES.find(g => g.id === S.gid) || {}; document.body.className = v.arena === 'live' ? 'noscroll' : '';
  if (v.react) return react(v);
  let h = v.h ? (v.h.includes('____') ? esc(v.h).replace('____', v.fill ? `<span class="blank">${esc(v.fill)}</span>` : '<span class="blank">&emsp;&emsp;&emsp;</span>') : esc(v.h)) : '';
  let b = '';
  if (v.verdict) b += `<div class="verdict ${v.verdict}">${v.verdict === 'right' ? 'Correct!' : 'Nope.'}</div>`;
  if (v.secret) b += `<button class="secret hid" data-secret="${esc(v.secret)}" data-lab="${esc(v.lab || 'Hold to see your word')}">${esc(v.lab || 'Hold to see your word')}</button>`; else if (v.cat) b += `<div class="cat">${esc(v.cat)}</div>`;
  if (h) b += `<h2>${h}</h2>`; if (v.big) b += `<div class="bigans">${esc(v.big)}</div>`; if (v.p) b += `<p class="p">${esc(v.p)}</p>`;
  if ('mask' in v) b += '<div class="mask"></div>';
  if (v.pad) b += `<canvas class="pad" id="pad" width="720" height="720"></canvas>` + (v.pad === 'draw' ? tools() : '');
  if (v.arena) b += `<canvas class="arena" id="arena" width="${tr.W * 14}" height="${tr.H * 14}"></canvas>`;
  if (v.wait) b += `<div class="wait">${esc(v.wait)}</div>`;
  if (v.input) b += `<form id="inf" ${v.input.stay ? 'class="row"' : 'style="display:grid;gap:12px"'}>${v.input.area ? `<textarea id="in" rows="2" maxlength="${v.input.max}" placeholder="${v.input.ph}" aria-label="${v.input.ph}"></textarea>` : `<input id="in" maxlength="${v.input.max}" placeholder="${v.input.ph}" aria-label="${v.input.ph}" autocomplete="off" ${v.input.num ? 'inputmode="decimal"' : 'enterkeyhint="send"'}>`}<button class="btn" ${v.input.stay ? 'style="width:auto"' : ''}>${v.input.btn}</button></form>`;
  if (v.three) b += `<form id="in3" style="display:grid;gap:12px"><div><label>True</label><input maxlength="70" aria-label="First truth"></div><div><label>Also true</label><input maxlength="70" aria-label="Second truth"></div><div><label class="red">The lie</label><input maxlength="70" aria-label="The lie"></div><button class="btn">Lock them in</button></form>`;
  if (v.choices) b += `<div class="choices ${v.quiz ? 'quiz' : ''}">${v.choices.map(c => `<button class="ch" data-pick="${esc(c.i)}" ${c.off ? 'disabled' : ''}>${c.who ? `<span class="mini" style="margin:0">${dot(P(c.who))}</span>` : ''}<span>${esc(c.l)}</span>${c.off ? `<small>${c.off}</small>` : ''}</button>`).join('')}</div>`;
  if (v.list) b += `<div class="list">${v.list.map(o => `<div class="li ${o.hi ? 'hi' : ''}"><b>${esc(o.l)}</b>${o.tag || o.by.length ? `<div>${o.tag ? `<span class="tag">${esc(o.tag)}</span> ` : ''}${o.by.map(mini).join('')}</div>` : ''}${o.votes.length ? `<div><span class="tag">Picked by</span> ${o.votes.map(mini).join('')}</div>` : ''}</div>`).join('')}</div>`;
  if (v.feed) b += '<div class="feed"></div>';
  const next = v.next ? (amHost() ? `<button class="btn gold" data-next>${esc(v.next)}</button>` : `<p class="foot" style="text-align:center;margin:0">${esc(P(S.host).n)} moves things along</p>`) : '';
  app.innerHTML = bar(G.name, v.label ? esc(v.label) : v.round ? 'Round ' + v.round : '') + (v.tot ? '<div class="timer"><i></i></div>' : '') + `<section class="sheet ${fresh ? 'in' : ''}">${b}</section>` + (v.scores ? next + board(v.scores) : next) + '<div class="pls" id="prog"></div>';
  if (v.pad) { paintAll(); if (v.pad === 'draw') drawing(); } if (v.arena) arena(v.arena === 'still');
  if (fresh) scrollTo({ top: 0, behavior: 'instant' }); if (v.input && !v.pad && matchMedia('(pointer:fine)').matches) $('#in').focus();
}
function status(v) {
  const pr = $('#prog'); if (pr) pr.innerHTML = v.prog ? v.prog.map(([id, d]) => { const p = P(id); return `<span class="pl ${d ? 'ok' : 'wait'}">${dot(p)}${esc(p.n)}</span>`; }).join('') : '';
  const f = $('.feed'); if (f && v.feed) f.innerHTML = v.feed.map(([id, x, ok]) => `<div class="${ok ? 'y' : ''}">${esc(P(id).n)}${ok ? ' got it!' : ': ' + esc(x)}</div>`).join('');
  const m = $('.mask'); if (m && v.mask) m.textContent = v.mask;
  if (v.quiz && v.mine >= 0) { const q = $('.quiz'); q.classList.add('set'); q.children[v.mine].classList.add('me'); [...q.children].forEach(b => b.disabled = true); }
}
function board(g) { return `<div class="board">${[...S.pl].sort((a, b) => b.sc - a.sc).map(p => `<div class="r">${dot(p)}${esc(p.n)}${g && g[p.id] ? `<b class="g">${g[p.id] > 0 ? '+' : ''}${fmt(g[p.id])}</b>` : ''}<span>${fmt(p.sc)}</span></div>`).join('')}</div>`; }
function link() { return location.origin + location.pathname + location.search + '#' + S.code; }
function lobby() {
  document.body.className = ''; endAt = 0; const y = scrollY, was = sig === 'lobby'; sig = 'lobby'; lastK = '';
  const q = qrcode(0, 'M'); q.addData(link()); q.make(); const n = S.pl.filter(p => p.on).length;
  app.innerHTML = bar('Rumpus', n === 1 ? 'Just you so far' : n + ' players here') + `<section class="sheet"><div class="lob"><div><p class="p">Room code</p><div class="big">${S.code}</div></div><div class="qr" role="img" aria-label="QR code to join">${q.createSvgTag({ scalable: true, margin: 0 })}</div></div><button class="btn" data-share>Invite friends</button></section>
  <div class="pls">${S.pl.map(p => `<button class="pl ${p.on ? '' : 'away'}" ${amHost() && p.id !== S.you ? `data-kick="${p.id}"` : ''}>${dot(p)}${esc(p.n)}${p.w ? ' 👑' + p.w : ''}</button>`).join('')}</div>
  <div class="sec"><h2>${amHost() ? 'Pick a game' : esc(P(S.host).n) + ' is picking a game'}</h2></div>${amHost() ? darkSw() : dark ? '<p class="foot" style="margin:0;padding:0">After Dark is on. 18+ only.</p>' : ''}${cards(1)}<p class="foot">${amHost() ? 'Keep this page open. If you close it, the room closes too.' : 'You can read the rules while you wait.'}</p>`;
  scrollTo(0, was ? y : 0);
}
function over(win) {
  document.body.className = ''; sig = 'over'; lastK = ''; endAt = 0; const G = GAMES.find(g => g.id === S.gid) || {};
  app.innerHTML = bar(G.name || '', 'Final scores') + `<section class="sheet over"><div style="font-size:64px;line-height:1">👑</div><div class="slab">${win.length ? win.map(id => esc(P(id).n)).join(' & ') : 'Nobody'}</div><p class="p">${win.length > 1 ? 'share the win. How sweet.' : win.length ? 'wins the game.' : 'scored a single point. Incredible.'}</p></section>` + board() + (amHost() ? `<button class="btn gold" data-again>Play again</button><button class="btn ghost" data-next>Pick another game</button>` : `<p class="foot" style="text-align:center">${esc(P(S.host).n)} is picking what’s next</p>`);
  scrollTo(0, 0);
}

/* ---------- quick draw ---------- */
let goAt = 0, fk = [];
function react(v) {
  fk.forEach(clearTimeout); fk = []; const T = { hold: ['', 'Wait…', 'Tap when it goes green'], go: ['go', 'TAP!', ''], early: ['idle', 'Too early!', 'That’ll cost you'], done: ['idle', 'Nice.', 'Waiting on the others'] }[v.react];
  app.innerHTML = `<button class="full ${T[0]}" data-hit="${v.react}"><span class="slab">${T[1]}</span><p>${T[2]}</p></button>`;
  if (v.react === 'go') { goAt = 0; requestAnimationFrame(() => requestAnimationFrame(t => goAt = t)); buzz(40); }
  if (v.react === 'hold') (v.fakes || []).forEach(([ms, w]) => { fk.push(setTimeout(() => { const f = $('.full[data-hit=hold]'); if (f) { f.classList.add('fake'); $('.slab', f).textContent = w; } }, ms), setTimeout(() => { const f = $('.full[data-hit=hold]'); if (f) { f.classList.remove('fake'); $('.slab', f).textContent = 'Wait…'; } }, ms + 550)); });
}
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-hit]'); if (!b) return; Snd.wake(); if (b.dataset.hit === 'go') { act({ a: 'hit', ms: goAt ? e.timeStamp - goAt : 60 }); } else if (b.dataset.hit === 'hold') act({ a: 'hit', early: 1 }); });

/* ---------- drawing ---------- */
const INK = ['#1c1a17', '#d93a22', '#1f6fb5', '#1b8a4f', '#f6b92d', '#8d4bbf', '#8a5a2b', '#ffffff'], WD = [6, 14, 30, 60]; let pen = { c: 0, w: 1 }, lastPt = null;
const tools = () => `<div class="tools">${INK.map((c, i) => `<button data-c="${i}" aria-pressed="${pen.c === i}" aria-label="${i === 7 ? 'Eraser' : 'Colour ' + (i + 1)}" style="background:${c};${i === 7 ? 'border-color:var(--line)' : ''}"></button>`).join('')}${[0, 1, 2].map(i => `<button class="sz" data-w="${i}" aria-pressed="${pen.w === i}" aria-label="Brush ${i + 1}"><i style="width:${6 + i * 6}px;height:${6 + i * 6}px"></i></button>`).join('')}<button class="clr" data-clear>Clear</button></div>`;
function paint(o) {
  const c = $('#pad'); if (!c || !o.p.length) return; const x = c.getContext('2d'), k = c.width / 1000; x.strokeStyle = INK[o.c]; x.lineWidth = (o.c === 7 ? 2.2 : 1) * WD[o.w] * k; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  let [a, b] = o.n || !lastPt ? o.p : lastPt; x.moveTo(a * k, b * k); for (let i = 0; i < o.p.length; i += 2) x.lineTo(o.p[i] * k, o.p[i + 1] * k); x.stroke(); lastPt = o.p.slice(-2);
}
function paintAll() { const c = $('#pad'); lastPt = null; if (c) { c.getContext('2d').clearRect(0, 0, c.width, c.height); ink.ops.forEach(paint); } }
function drawing() {
  const c = $('#pad'); let buf = [], down = false, first = false, t = 0;
  const pt = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
  const flush = () => { t = 0; if (!buf.length) return; const o = { a: 'ink', n: first, c: pen.c, w: pen.w, p: buf }; first = false; buf = []; ink.ops.push(o); paint(o); act(o); };
  c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {} down = first = true; const p = pt(e); buf = [...p, p[0] + 1, p[1]]; flush(); };
  c.onpointermove = e => { if (!down) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(q => buf.push(...pt(q))); if (buf.length > 300) flush(); else if (!t) t = setTimeout(flush, 40); };
  c.onpointerup = c.onpointercancel = () => { down = false; clearTimeout(t); flush(); };
}

/* ---------- tail chase ---------- */
function arena() {
  const c = $('#arena'); if (!c) return; const x = c.getContext('2d'), k = c.width / tr.W; x.fillStyle = '#041a16'; x.fillRect(0, 0, c.width, c.height);
  tr.g.forEach((o, i) => { if (o) { const s = tr.s[o - 1]; x.globalAlpha = s && !s.on ? .35 : 1; x.fillStyle = COLORS[P(s && s.p).c]; x.fillRect(i % tr.W * k, (i / tr.W | 0) * k, k, k); } }); x.globalAlpha = 1;
  const ready = S && S.v.ready; x.textAlign = 'center';
  tr.s.forEach(s => { if (!s.on) return; const p = P(s.p), cx = (s.x + .5) * k, cy = (s.y + .5) * k; x.fillStyle = COLORS[p.c]; x.beginPath(); x.arc(cx, cy, k * (ready ? 1.1 : .85), 0, 7); x.fill(); x.fillStyle = '#041a16'; x.beginPath(); x.arc(cx, cy, k * .35, 0, 7); x.fill();
    if (ready) { const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][s.d]; x.strokeStyle = COLORS[p.c]; x.lineWidth = 5; x.beginPath(); x.moveTo(cx + d[0] * k * 1.6, cy + d[1] * k * 1.6); x.lineTo(cx + d[0] * k * 3.4, cy + d[1] * k * 3.4); x.stroke(); x.font = '800 24px Figtree,sans-serif'; x.fillStyle = '#fff'; x.fillText(S && s.p === S.you ? 'YOU' : p.n, Math.min(c.width - 60, Math.max(60, cx)), cy - k * 1.8 < 26 ? cy + 44 : cy - k * 1.8); } });
}
let sw = null; const live = () => S && S.v.arena === 'live';
addEventListener('touchstart', e => { if (live()) sw = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
addEventListener('touchmove', e => { if (!live()) return; if (e.cancelable) e.preventDefault(); if (!sw) return; const t = e.touches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; act({ a: 'dir', d: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0) }); sw = [t.clientX, t.clientY]; }, { passive: false });
addEventListener('keydown', e => { if (!live()) return; const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[e.key]; if (d != null) { e.preventDefault(); act({ a: 'dir', d }); } });

/* ---------- pop-ups ---------- */
function dlg(html, on, must) { const d = document.createElement('dialog'); d.innerHTML = html; document.body.append(d); d.addEventListener('close', () => d.remove()); d.onclick = e => { if (e.target === d) return must || d.close(); const b = e.target.closest('button'); if (!b) return; d.close(); on && on(b.dataset.v); }; if (must) d.addEventListener('cancel', e => e.preventDefault()); d.showModal(); }
function showGame(id) {
  const g = GAMES.find(g => g.id === id), n = S ? S.pl.filter(p => p.on).length : 0, can = amHost() && n >= g.min;
  const go = g.solo ? '<button class="btn" data-v="solo">Play on this phone</button>' : !S ? '<button class="btn" data-v="room">Start a room</button>' : can ? '<button class="btn" data-v="play">Deal it</button>' : amHost() ? `<button class="btn" disabled>Needs ${g.min} players</button>` : '';
  dlg(`<h2>${g.name}</h2><p>${g.how}</p><p class="p" style="color:var(--soft)">${g.solo ? 'One phone, passed around.' : g.min + ' to 12 players, each on their own phone.'}</p>${go}<button class="btn ghost" data-v="">Close</button>`, v => { if (v === 'solo') g.id === 'bomb' ? playBomb() : playForehead(); if (v === 'room') { scrollTo({ top: 0 }); startHost(); } if (v === 'play') host && host.play(id); });
}
async function share() { const u = link(), d = { title: 'Rumpus', text: 'Join my game room: ' + S.code, url: u }; try { if (navigator.share) return await navigator.share(d); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(u); toast('Link copied. Send it to your friends.'); } catch (e) { dlg(`<h2>Send this link</h2><input readonly value="${esc(u)}"><button class="btn">Done</button>`); } }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.closest('dialog') || b.closest('div.full')) return; Snd.wake(); const d = b.dataset;
  if (d.em) { me.em = d.em; document.querySelectorAll('[data-em]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if ('host' in d) startHost(); else if (d.join) joinRoom(d.join); else if ('nocode' in d) { me.name = $('#nm').value; history.replaceState(null, '', location.pathname + location.search); home(); }
  else if ('dark' in d) { const flip = on => { setDark(on); if (host) host.push(); else { me.name = $('#nm').value; home(); } }; dark ? flip(false) : askDark(() => flip(true)); }
  else if ('leave' in d) leave(); else if (d.game) showGame(d.game); else if ('share' in d) share();
  else if (d.pick != null) { Snd.play('tap'); act({ a: 'pick', i: /^\d+$/.test(d.pick) ? +d.pick : d.pick }); }
  else if ('next' in d) act({ a: 'next' }); else if ('again' in d) host && Date.now() - host.endT > 700 && host.play(S.gid);
  else if (d.c != null) { pen.c = +d.c; document.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (d.w != null) { pen.w = +d.w; document.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if ('clear' in d) { ink.ops = []; paintAll(); act({ a: 'ink', clear: 1 }); }
  else if ('mute' in d) { Snd.on = !Snd.on; store.set('mute', Snd.on ? '0' : '1'); b.textContent = Snd.on ? '🔊' : '🔇'; b.setAttribute('aria-label', Snd.on ? 'Mute' : 'Unmute'); }
  else if (d.kick) dlg(`<h2>Remove ${esc(P(d.kick).n)}?</h2><p>They won’t be able to rejoin this room.</p><button class="btn" data-v="y">Remove</button><button class="btn ghost" data-v="">Cancel</button>`, v => v && host.kick(d.kick));
  else if ('menu' in d) dlg(`<h2>Room ${S.code}</h2>${S.gid && S.gid in MAKE ? `<p>${GAMES.find(g => g.id === S.gid).how}</p>` : ''}${amHost() && S.gid ? '<button class="btn gold" data-v="end">End this game</button>' : ''}<button class="btn" data-v="inv">Invite friends</button><button class="btn ghost" data-v="leave">${amHost() ? 'Close the room' : 'Leave the room'}</button><button class="btn ghost" data-v="">Back</button>`, v => { if (v === 'end') host.lobby(); if (v === 'inv') share(); if (v === 'leave') leave(); });
});
const secret = on => e => { const b = e.target.closest && e.target.closest('.secret'); const s = on ? b : $('.secret'); if (!s) return; if (on) e.preventDefault(); s.classList.toggle('hid', !on); s.textContent = on ? s.dataset.secret : s.dataset.lab; };
document.addEventListener('pointerdown', secret(true)); ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, secret(false)));
document.addEventListener('contextmenu', e => { if (e.target.closest('.secret,canvas,.full')) e.preventDefault(); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target; if (f.id === 'jf') return joinRoom($('#cd').value);
  if (f.id === 'inf') { const i = $('#in'); if (!i.value.trim()) return; act({ a: 'in', x: i.value }); if (S.v.input && S.v.input.stay) { i.value = ''; i.focus(); } }
  if (f.id === 'in3') { const x = [...f.querySelectorAll('input')].map(i => i.value.trim()); if (x.some(s => !s)) return toast('Fill in all three.'); act({ a: 'in3', x }); }
});
addEventListener('beforeunload', e => { if (host && S && S.pl.length > 1) e.preventDefault(); });
addEventListener('hashchange', () => { if (!host && !guest) home(); });
setInterval(() => {
  const i = $('.timer i'); if (!i || !endAt) return; const l = Math.max(0, endAt - Date.now()); i.style.transform = `scaleX(${tot ? l / tot : 0})`; i.parentNode.classList.toggle('hot', l < 6000);
  const s = Math.ceil(l / 1000); if (s <= 5 && s > 0 && s !== lastTick && S && S.v.tot > 12000 && !S.v.scores) { lastTick = s; Snd.play('tick'); }
}, 100);
home();
