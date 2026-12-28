// Sound, plus the two games that only need one phone.
const Snd = {
  on: (() => { try { return localStorage.mute !== '1'; } catch (e) { return true; } })(), ctx: null,
  wake() { try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state !== 'running') this.ctx.resume(); } catch (e) {} },
  tone(f, d = .1, type = 'square', v = .05, at = 0, to) {
    if (!this.on || !this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d);
  },
  play(n) {
    const T = (...a) => this.tone(...a);
    ({ tap: () => T(420, .05), join: () => { T(520, .08); T(780, .1, 'square', .05, .08); }, good: () => { T(660, .08); T(990, .14, 'square', .05, .08); }, bad: () => T(180, .3, 'sawtooth', .06, 0, 80), tick: () => T(900, .03, 'square', .04), go: () => T(880, .25, 'square', .07),
      next: () => { T(330, .07, 'triangle', .12); T(495, .1, 'triangle', .12, .07); }, boom: () => { T(120, .7, 'sawtooth', .22, 0, 30); T(70, .9, 'square', .16, 0, 25); }, win: () => [523, 659, 784, 1047].forEach((f, i) => T(f, .2, 'square', .07, i * .12)) }[n] || (() => {}))();
  }
};
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let lock; async function stayAwake() { try { if (navigator.wakeLock && !document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && lock) stayAwake(); });

function overlay() {
  const el = document.createElement('div'); el.className = 'full idle'; document.body.append(el);
  const timers = []; let closed = false; const offs = [];
  return {
    el, set: (cls, html) => { el.className = 'full ' + cls; el.innerHTML = html; },
    later: (f, ms) => { const t = setTimeout(() => closed || f(), ms); timers.push(t); return t; },
    every: (f, ms) => { const t = setInterval(() => closed || f(), ms); timers.push(t); return t; },
    listen: (t, e, f) => { t.addEventListener(e, f); offs.push(() => t.removeEventListener(e, f)); },
    close: () => { closed = true; timers.forEach(t => { clearTimeout(t); clearInterval(t); }); offs.forEach(f => f()); el.remove(); }
  };
}

function playBomb() {
  const o = overlay(); let prompt, live = false, passes = 0; stayAwake();
  const idle = () => {
    live = false; o.set('idle', `<div class="top"><span></span><button class="ico" data-x aria-label="Close">✕</button></div><div class="slab">Time Bomb</div><p>Say something that fits, tap, pass the phone. No repeats. Don’t be holding it when it blows.</p><button class="btn gold" data-go>Light the fuse</button>`);
  };
  const go = () => {
    live = true; passes = 0; prompt = deal('bomb', CONTENT.bomb); const total = 18000 + Math.random() * 37000, end = Date.now() + total; Snd.play('go'); draw();
    const beat = () => { if (!live) return; const left = end - Date.now(); if (left <= 0) return boom(); Snd.play('tick'); o.later(beat, Math.min(left, 260 + 740 * left / total)); }; beat();
  };
  const draw = () => o.set('', `<div class="top"><span>Passed ${passes}×</span></div><p>Name one:</p><div class="slab" style="font-size:clamp(34px,11vw,64px)">${esc(prompt)}</div><p>Tap anywhere, then pass it on</p>`);
  const boom = () => {
    live = false; Snd.play('boom'); buzz([400, 80, 400]); o.set('', `<div class="slab" style="font-size:clamp(60px,20vw,120px)">BOOM</div><p>Whoever’s holding this phone is out.</p>`);
    o.later(() => { o.set('', `<div class="top"><span></span><button class="ico" data-x aria-label="Close">✕</button></div><div class="slab">BOOM</div><p>Whoever’s holding this phone is out.</p><button class="btn gold" data-go>Go again</button>`); }, 1500);
  };
  o.el.onclick = e => { Snd.wake(); if (e.target.closest('[data-x]')) return o.close(); if (e.target.closest('[data-go]')) return go(); if (live) { passes++; buzz(20); Snd.play('tap'); draw(); } };
  idle();
}

function playForehead() {
  const o = overlay(); let deck, words, at, right, res, state = 'menu', armed = false, end, ticker; stayAwake();
  const x = '<button class="ico" data-x aria-label="Close">✕</button>';
  const menu = () => { state = 'menu'; o.set('idle', `<div class="top"><span></span>${x}</div><div class="slab" style="font-size:44px">Forehead</div><p>Pick a deck. 60 seconds.</p><div class="choices" style="width:100%;max-width:380px">${Object.keys(CONTENT.forehead).map(k => `<button class="ch" data-d="${esc(k)}">${esc(k)}</button>`).join('')}</div>`); };
  const ready = async () => {
    state = 'ready'; armed = false; words = shuffle(CONTENT.forehead[deck]); at = 0; right = 0; res = [];
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {}
    let n = 4; const step = () => { n--; if (!n) return start(); Snd.play('tick'); o.set('idle', `<p>Hold it on your forehead, screen facing your friends</p><div class="slab" style="font-size:120px">${n}</div><p>Nod down = got it. Tip up = skip.<br>Or tap right for got it, left for skip.</p>`); o.later(step, 1200); }; step();
  };
  const start = () => { end = Date.now() + 60000; Snd.play('go'); show(); ticker = o.every(() => { const l = Math.ceil((end - Date.now()) / 1000), c = o.el.querySelector('[data-c]'); if (l <= 0) return finish(); if (c && c.textContent !== String(l)) { c.textContent = l; if (l < 6) Snd.play('tick'); } }, 200); };
  const show = () => { if (at >= words.length) return finish(); state = 'play'; o.set('idle', `<div class="top"><span data-c>${Math.ceil((end - Date.now()) / 1000)}</span><span>${right} right</span></div><div class="slab">${esc(words[at])}</div>`); };
  const mark = ok => { if (state !== 'play') return; state = 'flash'; res.push([words[at++], ok]); if (ok) right++; Snd.play(ok ? 'good' : 'bad'); buzz(ok ? 60 : [30, 40, 30]); o.set(ok ? 'yes' : 'pass', `<div class="slab">${ok ? 'Got it!' : 'Skip'}</div>`); o.later(() => state === 'flash' && show(), 750); };
  const finish = () => { if (state === 'end') return; state = 'end'; clearInterval(ticker); Snd.play('win'); buzz(300); o.set('idle', `<div class="top"><span></span>${x}</div><div class="slab">${right} right</div><p style="max-height:38vh;overflow:auto;touch-action:pan-y">${res.map(([w, k]) => (k ? '✓ ' : '✕ ') + esc(w)).join('<br>') || 'Nothing? Really?'}</p><button class="btn gold" data-again>Next player</button><button class="btn ghost" data-menu>Change deck</button>`); };
  // +1 = screen facing the ceiling, 0 = upright, -1 = screen facing the floor. Same on iPhone and Android.
  o.listen(window, 'deviceorientation', e => {
    if (e.beta == null || state !== 'play') { if (state === 'ready') armed = false; return; }
    const z = Math.cos(e.beta * Math.PI / 180) * Math.cos(e.gamma * Math.PI / 180);
    if (Math.abs(z) < .4) armed = true; else if (armed && Math.abs(z) > .68) { armed = false; mark(z < 0); }
  });
  o.el.onclick = e => {
    Snd.wake(); const b = e.target.closest('[data-d]'); if (e.target.closest('[data-x]')) return o.close();
    if (b) { deck = b.dataset.d; return ready(); } if (e.target.closest('[data-again]')) return ready(); if (e.target.closest('[data-menu]')) return menu();
    if (state === 'play') mark(e.clientX > innerWidth / 2);
  };
  menu();
}
