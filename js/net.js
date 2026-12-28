// Phones talk straight to each other (WebRTC). The free PeerJS server only introduces them.
// If a network blocks that, messages go through a public MQTT relay instead, encrypted with the room code.
const PREFIX = 'rumpus-party-';
const PEER_OPTS = (() => {
  const t = new URLSearchParams(location.search).get('localpeer'); // for testing on your own computer only
  return t && location.hostname === 'localhost' ? { host: 'localhost', port: +t, path: '/', debug: 0 } : { debug: 0 };
})();
const RELAYS = (() => {
  const t = new URLSearchParams(location.search).get('localmq');
  return t && location.hostname === 'localhost' ? ['ws://localhost:' + t] : ['wss://public.cloud.shiftr.io', 'wss://mqtt.eclipseprojects.io/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
})();
const FORCE_RELAY = location.hostname === 'localhost' && /forcerelay/.test(location.search);
const TE = new TextEncoder(), TD = new TextDecoder();

// Just enough MQTT 3.1.1 to publish and subscribe.
class Mqtt {
  constructor(url, topic, onMsg, onUp, onDown) {
    this.buf = new Uint8Array(0); this.down = onDown; this.onMsg = onMsg; const ws = this.ws = new WebSocket(url, 'mqtt'); ws.binaryType = 'arraybuffer';
    const pub = url.includes('shiftr'); // shiftr's public relay wants the login public/public
    ws.onopen = () => this.pkt(0x10, [...this.str('MQTT'), 4, pub ? 0xC2 : 2, 0, 45, ...this.str('rmp' + Math.random().toString(36).slice(2, 14)), ...(pub ? [...this.str('public'), ...this.str('public')] : [])]);
    ws.onmessage = e => { const n = new Uint8Array(this.buf.length + e.data.byteLength); n.set(this.buf); n.set(new Uint8Array(e.data), this.buf.length); this.buf = n; this.parse(topic, onUp); };
    ws.onclose = () => { clearInterval(this.beat); if (!this.dead) { this.dead = true; this.down && this.down(); } };
    this.beat = setInterval(() => this.pkt(0xC0, []), 20000);
  }
  str(s) { const b = TE.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  pkt(type, body) { if (this.ws.readyState !== 1) return; const len = []; let n = body.length; do { let d = n % 128; n = n / 128 | 0; if (n) d |= 128; len.push(d); } while (n); const out = new Uint8Array(1 + len.length + body.length); out[0] = type; out.set(len, 1); out.set(body, 1 + len.length); this.ws.send(out); }
  parse(topic, onUp) {
    for (;;) {
      const b = this.buf; if (b.length < 2) return; let i = 1, len = 0, m = 1, d; do { if (i >= b.length) return; d = b[i++]; len += (d & 127) * m; m *= 128; } while (d & 128);
      if (b.length < i + len) return; const body = b.slice(i, i + len), t = b[0] >> 4; this.buf = b.slice(i + len);
      if (t === 2) { if (body[1]) this.ws.close(); else this.pkt(0x82, [0, 1, ...this.str(topic), 0]); } else if (t === 9) onUp(this);
      else if (t === 3) this.onMsg(body.slice(2 + (body[0] << 8 | body[1])));
    }
  }
  pub(topic, bytes) { const h = this.str(topic), o = new Uint8Array(h.length + bytes.length); o.set(h); o.set(bytes, h.length); this.pkt(0x30, o); }
  close() { this.dead = true; clearInterval(this.beat); this.ws.close(); }
}
async function roomKey(code) {
  const base = await crypto.subtle.importKey('raw', TE.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: TE.encode('rumpus-party'), iterations: 150000, hash: 'SHA-256' }, base, 384));
  const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); let out = Promise.resolve(), inn = Promise.resolve();
  return {
    topic: 'rumpus/' + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join(''),
    seal: (m, cb) => { out = out.then(async () => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, TE.encode(JSON.stringify(m)))); const o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); cb(o); }).catch(() => {}); },
    open: (b, cb) => { inn = inn.then(async () => cb(JSON.parse(TD.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))))).catch(() => {}); }
  };
}
const COLORS = ['#ff5a36', '#3fc1ff', '#ffd23f', '#5fe07a', '#ff7ac8', '#b18cff', '#ff9f1c', '#2ee6c9', '#f4f1e8', '#c8e03a', '#e0574f', '#7f9cff'];
const newCode = () => Array.from({ length: 4 }, () => 'BCDFGHJKLMNPQRSTVWXZ'[Math.random() * 20 | 0]).join('');

class Host {
  constructor(me, onMsg, onReady, onFail) {
    this.P = new Map(); this.game = null; this.gid = ''; this.local = onMsg; this.count = 0; this.kicked = new Set();
    this.hp = this.join(me, null); this.open(onReady, onFail, 0);
    this.beat = setInterval(() => this.sweep(), 3000); this.lastBeat = Date.now();
    this.wake = () => { if (!document.hidden && this.peer && this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect(); };
    document.addEventListener('visibilitychange', this.wake); addEventListener('online', this.wake);
  }
  open(ok, fail, tries) {
    this.code = newCode(); const peer = this.peer = new Peer(PREFIX + this.code, PEER_OPTS); let up = false;
    peer.on('open', () => { if (!up) { up = true; ok(this.code); this.relay(); } this.push(); });
    peer.on('connection', c => {
      c.on('data', m => this.recv(c, m));
      c.on('close', () => { const p = this.byConn(c); if (p) { p.conn = null; this.dropped(p); } });
    });
    peer.on('disconnected', () => setTimeout(() => this.wake(), 1500));
    peer.on('error', e => { if (e.type === 'unavailable-id' && !up && tries < 5) { peer.destroy(); this.open(ok, fail, tries + 1); } else if (!up) fail(e); });
  }
  async relay() {
    const code = this.code, k = await roomKey(code).catch(() => null); if (!k) return; this.mq = [];
    RELAYS.forEach((url, i) => {
      const conns = {}, up = () => {
        if (this.closed) return;
        this.mq[i] = new Mqtt(url, k.topic + '/h', b => k.open(b, ({ g, m }) => {
          if (typeof g !== 'string' || !/^[a-z0-9]{6,24}$/.test(g) || !m) return;
          if (m.t === 'hi' || !conns[g]) { if (m.t !== 'hi' || Object.keys(conns).length > 60) return; conns[g] = { open: true, send: x => k.seal(x, o => this.mq[i].pub(k.topic + '/' + g, o)), close() { this.open = false; delete conns[g]; } }; }
          this.recv(conns[g], m);
        }), () => {}, () => setTimeout(up, 4000));
      }; up();
    });
  }
  byConn(c) { return [...this.P.values()].find(p => p.conn === c); }
  join(m, conn) {
    let p = [...this.P.values()].find(p => p.tok === m.tok);
    let name = String(m.name || '').trim().slice(0, 12) || 'Player';
    const taken = n => [...this.P.values()].some(q => q !== p && q.name.toLowerCase() === n.toLowerCase());
    if (taken(name)) { let i = 2; while (taken(name.slice(0, 10) + ' ' + i)) i++; name = name.slice(0, 10) + ' ' + i; }
    if (!p) { p = { id: 'p' + (++this.count), tok: m.tok, c: this.freeColor(), sc: 0, w: 0 }; this.P.set(p.id, p); }
    else if (p.conn && p.conn !== conn) { const old = p.conn; p.conn = null; old.close(); }
    p.name = name; p.em = String(m.em || '').slice(0, 8); p.conn = conn; p.on = true; p.seen = Date.now(); return p.id;
  }
  freeColor() { const used = [...this.P.values()].map(p => p.c); const i = COLORS.findIndex((_, i) => !used.includes(i)); return i < 0 ? this.count % COLORS.length : i; }
  recv(c, m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hi') {
      if (m.tok === this.P.get(this.hp).tok) m.tok += '-2'; // host opened their own link in a second tab
      if (this.kicked.has(m.tok)) return c.send({ t: 'bye', why: 'The host removed you from this room.' });
      if (this.P.size >= 12 && ![...this.P.values()].some(p => p.tok === m.tok)) return c.send({ t: 'bye', why: 'This room is full (12 players).' });
      const id = this.join(m, c); if (this.game && this.game.sync) this.game.sync(o => c.send({ t: 'r', m: o }));
      this.sfx('join'); this.push(); return id;
    }
    const p = this.byConn(c); if (!p) return; p.seen = Date.now();
    if (!p.on) { p.on = true; this.push(); }
    if (m.t === 'ping') c.send({ t: 'pong' }); else if (m.t === 'a') this.act(p.id, m.m);
  }
  act(pid, m) {
    if (!m || typeof m !== 'object') return;
    if (this.ended) { if (m.a === 'next' && this.isHost(pid) && Date.now() - this.endT > 700) this.lobby(); return; }
    if (this.game) this.game.msg(pid, m);
  }
  sweep() {
    const now = Date.now(), slept = now - this.lastBeat > 7000; this.lastBeat = now;
    for (const p of this.P.values()) { if (slept) p.seen = now; else if (p.id !== this.hp && p.on && now - p.seen > 13000) this.dropped(p); }
  }
  dropped(p) { if (!p.on) return; p.on = false; if (this.game && this.game.check && !this.ended) this.game.check(); else this.push(); }
  kick(id) { const p = this.P.get(id); if (!p || id === this.hp) return; this.kicked.add(p.tok); p.on = false; if (p.conn) { const c = p.conn; c.send({ t: 'bye', why: 'The host removed you from this room.' }); p.conn = null; setTimeout(() => c.close(), 400); } if (this.game && !this.ended && this.game.check) this.game.check(); if (!this.game) this.P.delete(id); this.push(); }
  // helpers for games
  online() { return [...this.P.values()].filter(p => p.on).map(p => p.id); }
  isOn(id) { const p = this.P.get(id); return !!(p && p.on); }
  isHost(id) { return id === this.hp; }
  name(id) { const p = this.P.get(id); return p ? p.name : '?'; }
  add(id, n) { const p = this.P.get(id); if (p) p.sc += n; }
  each(fn) { for (const p of this.P.values()) if (p.on) fn(p, m => { if (p.id === this.hp) this.local(m); else if (p.conn && p.conn.open) p.conn.send(m); }); }
  raw(m, except) { this.each((p, send) => p.id !== except && send({ t: 'r', m })); }
  sfx(s) { this.each((p, send) => send({ t: 's', s })); }
  toast(id, x) { this.each((p, send) => p.id === id && send({ t: 'toast', x })); }
  push() {
    if (!this.hp) return;
    const pl = [...this.P.values()].map(p => ({ id: p.id, n: p.name, e: p.em, c: p.c, on: p.on, sc: p.sc, w: p.w }));
    this.each((p, send) => send({ t: 'v', v: this.ended ? { k: 'over', over: this.ended } : this.game ? this.game.view(p.id) : { k: 'lobby', lobby: 1 }, pl, you: p.id, host: this.hp, code: this.code, gid: this.gid, dark }));
  }
  play(id) { this.stopGame(); for (const p of this.P.values()) p.sc = 0; this.gid = id; this.game = MAKE[id](this); this.game.start(); }
  stopGame() { if (this.game) this.game.stop(); this.game = null; this.ended = null; this.gid = ''; }
  over() {
    if (this.ended) return; this.game.stop(); const top = Math.max(0, ...[...this.P.values()].map(p => p.sc)); const win = [...this.P.values()].filter(p => top > 0 && p.sc === top);
    win.forEach(p => p.w++); this.ended = win.map(p => p.id); this.endT = Date.now(); this.push(); this.sfx('win');
  }
  lobby() { this.stopGame(); for (const p of [...this.P.values()]) if (!p.on) this.P.delete(p.id); this.push(); }
  close() { this.closed = true; setTimeout(() => (this.mq || []).forEach(q => q.close()), 500); this.stopGame(); clearInterval(this.beat); document.removeEventListener('visibilitychange', this.wake); removeEventListener('online', this.wake); this.each((p, send) => p.id !== this.hp && send({ t: 'bye', why: 'The host closed the room.' })); const pr = this.peer; setTimeout(() => pr.destroy(), 300); }
}

class Guest {
  constructor(me, code, onMsg, onState) {
    this.me = me; this.code = code; this.onMsg = onMsg; this.onState = onState; this.tries = 0; setTimeout(() => this.go());
    this.beat = setInterval(() => {
      if (this.conn && this.conn.open) { this.conn.send({ t: 'ping' }); if (Date.now() - this.seen > 10000) this.retry(); }
    }, 3000);
    this.wake = () => { if (!document.hidden && !this.dead) { this.seen = Math.max(this.seen || 0, Date.now() - 5000); if (!(this.conn && this.conn.open)) { this.tries = 0; this.retry(100); } } };
    document.addEventListener('visibilitychange', this.wake);
  }
  go() {
    if (this.dead) return; const g = this.gen = (this.gen || 0) + 1; this.drop(); const live = () => !this.dead && this.gen === g;
    this.onState(this.tries || this.was ? 'retry' : 'joining');
    // try direct first, then each relay in turn; once something works, stick with it
    const n = RELAYS.length + 1; if (this.way == null) this.way = FORCE_RELAY ? 1 : 0; else if (!this.worked) this.way = (this.way + 1) % n; this.worked = false;
    clearTimeout(this.guard); this.guard = setTimeout(() => live() && this.retry(10), this.way ? 9000 : 7000);
    const up = () => { if (!live()) return; clearTimeout(this.guard); this.tries = 0; this.was = this.worked = true; this.seen = Date.now(); this.onState('open'); };
    const got = m => { if (!live()) return; this.seen = Date.now(); if (m.t === 'bye') { this.onMsg(m); this.close(); } else if (m.t !== 'pong') this.onMsg(m); };
    if (this.way) return this.viaRelay(RELAYS[this.way - 1], live, up, got);
    const peer = this.peer = new Peer(PEER_OPTS);
    peer.on('open', () => {
      if (!live()) return; const c = this.conn = peer.connect(PREFIX + this.code, { reliable: true, serialization: 'json' });
      c.on('open', () => { if (!live()) return; c.send({ t: 'hi', ...this.me }); up(); });
      c.on('data', got); c.on('close', () => live() && this.retry());
    });
    peer.on('error', () => live() && this.retry(10));
  }
  async viaRelay(url, live, up, got) {
    const k = this.key = this.key || await roomKey(this.code).catch(() => null); if (!k || !live()) return;
    const g = Math.random().toString(36).slice(2, 14).padEnd(6, 'x'); let first = true;
    const q = this.q = new Mqtt(url, k.topic + '/' + g, b => k.open(b, m => { if (first && live()) { first = false; this.conn.open = true; up(); } got(m); }),
      () => live() && this.conn.send({ t: 'hi', ...this.me }), () => live() && this.retry());
    this.conn = { open: false, send: m => k.seal({ g, m }, o => q.pub(k.topic + '/h', o)) };
  }
  drop() { if (this.peer) this.peer.destroy(); if (this.q) this.q.close(); this.peer = this.q = this.conn = null; }
  retry(ms = 2000) { if (this.dead || this.waiting) return; this.tries++; if (this.tries > 10) { this.onState('failed'); return this.close(); } this.onState('retry'); this.waiting = setTimeout(() => { this.waiting = 0; this.go(); }, ms); }
  act(m) { if (this.conn && this.conn.open) this.conn.send({ t: 'a', m }); }
  close() { this.dead = true; clearInterval(this.beat); clearTimeout(this.guard); document.removeEventListener('visibilitychange', this.wake); setTimeout(() => this.drop(), 200); }
}
