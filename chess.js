// Chess rules: board, legal moves, FEN, SAN, draws. 0x88 board, a1 = 0.

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const LETTERS = ' PNBRQK';
const CAPTURE = 1, EP = 2, CASTLE = 4, DOUBLE = 8;

export const from = (m) => m & 127;
export const to = (m) => (m >> 7) & 127;
export const promo = (m) => (m >> 14) & 7;
export const isCapture = (m) => ((m >> 17) & CAPTURE) !== 0;
const flags = (m) => m >> 17;
const enc = (f, t, p, fl) => f | (t << 7) | (p << 14) | (fl << 17);

export const sqName = (s) => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
export const sqIndex = (n) => 'abcdefgh'.indexOf(n[0]) + (Number(n[1]) - 1) * 16;
export const uci = (m) => sqName(from(m)) + sqName(to(m)) + (promo(m) ? LETTERS[promo(m)].toLowerCase() : '');

const KNIGHT = [33, 31, 18, 14, -33, -31, -18, -14];
const DIAG = [17, 15, -17, -15];
const ORTH = [16, 1, -16, -1];
const ALL = [...DIAG, ...ORTH];

// Castling rights lost when a piece leaves or lands on a corner or king square.
const RIGHTS = new Uint8Array(128).fill(15);
RIGHTS[0] = 15 & ~2; RIGHTS[7] = 15 & ~1; RIGHTS[4] = 15 & ~3;
RIGHTS[112] = 15 & ~8; RIGHTS[119] = 15 & ~4; RIGHTS[116] = 15 & ~12;

let seed = 0x9e3779b9;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (t ^ (t >>> 14)) | 0;
};
const table = (n) => Int32Array.from({ length: n }, rnd);
const ZL = table(16 * 128), ZH = table(16 * 128);
const CL = table(16), CH = table(16), EL = table(128), EH = table(128);
const SL = rnd(), SH = rnd();

export class Chess {
  constructor(fen = START) { this.load(fen); }

  load(fen) {
    const [rows, turn = 'w', castle = '-', ep = '-', half = '0', full = '1'] = String(fen).trim().split(/\s+/);
    this.board = new Int8Array(128);
    this.kings = [-1, -1];
    this.lo = this.hi = 0;
    this.stack = [];
    const ranks = rows.split('/');
    if (ranks.length !== 8) throw new Error('Bad FEN: need 8 ranks');
    const count = new Uint8Array(16); // of each kind of piece
    ranks.forEach((row, i) => {
      let f = 0;
      for (const ch of row) {
        if (ch >= '1' && ch <= '8') { f += Number(ch); continue; }
        const t = LETTERS.indexOf(ch.toUpperCase());
        if (t < 1 || f > 7) throw new Error('Bad FEN: ' + row);
        const c = ch === ch.toUpperCase() ? 0 : 1;
        if (t === P && (i === 0 || i === 7)) throw new Error('Bad FEN: pawn on last rank');
        const s = (7 - i) * 16 + f++;
        this.put(t + 8 * c, s);
        count[t + 8 * c]++;
        if (t === K) this.kings[c] = s;
        if (t === B && (s >> 4) + s & 1) count[8 * c]++; // on light squares
      }
      if (f !== 8) throw new Error('Bad FEN: ' + row);
    });
    if (count[K] !== 1 || count[K + 8] !== 1) throw new Error('Bad FEN: each side needs one king');
    // More pieces than at the start can only be promoted pawns. Stockfish stops when it is given such a position.
    for (const c of [0, 8]) {
      const more = (n, first) => Math.max(0, n - first), light = count[c], extra = more(count[Q + c], 1) + more(count[R + c], 2) + more(count[N + c], 2) + more(light, 1) + more(count[B + c] - light, 1);
      if (count[P + c] > 8) throw new Error('Bad FEN: more than 8 pawns');
      if (extra > 8 - count[P + c]) throw new Error('Bad FEN: more pieces than pawns could become');
    }
    this.turn = turn === 'b' ? 1 : 0;
    this.castle = 0;
    const b = this.board;
    if (b[4] === K) { if (castle.includes('K') && b[7] === R) this.castle |= 1; if (castle.includes('Q') && b[0] === R) this.castle |= 2; }
    if (b[116] === K + 8) { if (castle.includes('k') && b[119] === R + 8) this.castle |= 4; if (castle.includes('q') && b[112] === R + 8) this.castle |= 8; }
    this.ep = -1;
    if (/^[a-h][36]$/.test(ep)) {
      const s = sqIndex(ep), d = this.turn ? 16 : -16;
      if (!b[s] && b[s + d] === P + 8 * (this.turn ^ 1) && this.epUseful(s, this.turn)) this.ep = s;
    }
    // The counters matter little, so odd ones are put right instead of refusing the position.
    this.half = Math.min(999, Math.max(0, Math.floor(half) || 0));
    this.full = Math.min(9999, Math.max(1, Math.floor(full) || 1));
    this.lo ^= CL[this.castle]; this.hi ^= CH[this.castle];
    if (this.ep >= 0) { this.lo ^= EL[this.ep]; this.hi ^= EH[this.ep]; }
    if (this.turn) { this.lo ^= SL; this.hi ^= SH; }
    if (this.attacked(this.kings[this.turn ^ 1], this.turn)) throw new Error('Bad FEN: side to move could capture the king');
    return this;
  }

  put(p, s) {
    const i = p * 128 + s;
    this.board[s] = p; this.lo ^= ZL[i]; this.hi ^= ZH[i];
  }
  take(s) {
    const p = this.board[s], i = p * 128 + s;
    this.board[s] = 0; this.lo ^= ZL[i]; this.hi ^= ZH[i];
    return p;
  }

  // An en passant square is only recorded when a pawn of `side` may really take there. A pawn that is pinned
  // may not, and then the position is the same with or without the square (FIDE 9.2.3).
  epUseful(s, side) {
    const b = this.board, pawn = P + 8 * side, gone = s + (side ? 16 : -16), taken = b[gone];
    return [gone - 1, gone + 1].some((x) => {
      if (x & 0x88 || b[x] !== pawn) return false;
      b[x] = b[gone] = 0; b[s] = pawn;
      const safe = !this.attacked(this.kings[side], side ^ 1);
      b[x] = pawn; b[gone] = taken; b[s] = 0;
      return safe;
    });
  }

  fen() {
    let out = '';
    for (let r = 7; r >= 0; r--) {
      let gap = 0;
      for (let f = 0; f < 8; f++) {
        const p = this.board[r * 16 + f];
        if (!p) { gap++; continue; }
        if (gap) { out += gap; gap = 0; }
        out += p > 8 ? LETTERS[p & 7].toLowerCase() : LETTERS[p];
      }
      if (gap) out += gap;
      if (r) out += '/';
    }
    const c = (this.castle & 1 ? 'K' : '') + (this.castle & 2 ? 'Q' : '') + (this.castle & 4 ? 'k' : '') + (this.castle & 8 ? 'q' : '');
    return `${out} ${this.turn ? 'b' : 'w'} ${c || '-'} ${this.ep >= 0 ? sqName(this.ep) : '-'} ${this.half} ${this.full}`;
  }

  attacked(s, by) {
    const b = this.board, c = by * 8, pd = by ? 16 : -16;
    let x = s + pd - 1; if (!(x & 0x88) && b[x] === P + c) return true;
    x = s + pd + 1; if (!(x & 0x88) && b[x] === P + c) return true;
    for (let i = 0; i < 8; i++) {
      x = s + KNIGHT[i]; if (!(x & 0x88) && b[x] === N + c) return true;
      x = s + ALL[i]; if (!(x & 0x88) && b[x] === K + c) return true;
    }
    for (let i = 0; i < 8; i++) {
      const d = ALL[i], slider = (i < 4 ? B : R) + c;
      for (x = s + d; !(x & 0x88); x += d) {
        const p = b[x];
        if (p) { if (p === slider || p === Q + c) return true; break; }
      }
    }
    return false;
  }
  inCheck() { return this.attacked(this.kings[this.turn], this.turn ^ 1); }

  pseudo() {
    const b = this.board, us = this.turn, them = us ^ 1, out = [];
    const pawnMove = (f, t, fl) => {
      const r = t >> 4;
      if (r === 0 || r === 7) out.push(enc(f, t, Q, fl), enc(f, t, N, fl), enc(f, t, R, fl), enc(f, t, B, fl));
      else out.push(enc(f, t, 0, fl));
    };
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = b[s];
      if (!p || p >> 3 !== us) continue;
      const t = p & 7;
      if (t === P) {
        const d = us ? -16 : 16;
        if (!b[s + d]) {
          pawnMove(s, s + d, 0);
          if (s >> 4 === (us ? 6 : 1) && !b[s + 2 * d]) out.push(enc(s, s + 2 * d, 0, DOUBLE));
        }
        for (let k = -1; k <= 1; k += 2) {
          const x = s + d + k;
          if (x & 0x88) continue;
          if (b[x] && b[x] >> 3 === them) pawnMove(s, x, CAPTURE);
          else if (x === this.ep) out.push(enc(s, x, 0, CAPTURE | EP));
        }
        continue;
      }
      const dirs = t === N ? KNIGHT : t === B ? DIAG : t === R ? ORTH : ALL;
      for (let i = 0; i < dirs.length; i++) {
        for (let x = s + dirs[i]; !(x & 0x88); x += dirs[i]) {
          if (b[x]) { if (b[x] >> 3 === them) out.push(enc(s, x, 0, CAPTURE)); break; }
          out.push(enc(s, x, 0, 0));
          if (t === N || t === K) break;
        }
      }
      if (t === K) {
        const short = us ? 4 : 1, long = us ? 8 : 2;
        if (this.castle & (short | long) && !this.attacked(s, them)) {
          if (this.castle & short && !b[s + 1] && !b[s + 2] && !this.attacked(s + 1, them)) out.push(enc(s, s + 2, 0, CASTLE));
          if (this.castle & long && !b[s - 1] && !b[s - 2] && !b[s - 3] && !this.attacked(s - 1, them)) out.push(enc(s, s - 2, 0, CASTLE));
        }
      }
    }
    return out;
  }

  // Plays a pseudo-legal move. Returns false (and undoes it) if it leaves the king in check.
  make(m) {
    const f = from(m), t = to(m), fl = flags(m), us = this.turn;
    const st = { m, cap: 0, castle: this.castle, ep: this.ep, half: this.half, lo: this.lo, hi: this.hi };
    this.stack.push(st);
    if (this.ep >= 0) { this.lo ^= EL[this.ep]; this.hi ^= EH[this.ep]; this.ep = -1; }
    if (fl & EP) st.cap = this.take(t + (us ? 16 : -16));
    else if (fl & CAPTURE) st.cap = this.take(t);
    const p = this.take(f);
    this.put(promo(m) ? promo(m) + 8 * us : p, t);
    if ((p & 7) === K) {
      this.kings[us] = t;
      if (fl & CASTLE) { if (t > f) this.put(this.take(f + 3), f + 1); else this.put(this.take(f - 4), f - 1); }
    }
    const c = this.castle & RIGHTS[f] & RIGHTS[t];
    if (c !== this.castle) { this.lo ^= CL[this.castle] ^ CL[c]; this.hi ^= CH[this.castle] ^ CH[c]; this.castle = c; }
    this.half = (p & 7) === P || fl & CAPTURE ? 0 : this.half + 1;
    if (us) this.full++;
    this.turn = us ^ 1; this.lo ^= SL; this.hi ^= SH;
    if (fl & DOUBLE) {
      const e = (f + t) >> 1;
      if (this.epUseful(e, this.turn)) { this.ep = e; this.lo ^= EL[e]; this.hi ^= EH[e]; }
    }
    if (this.attacked(this.kings[us], us ^ 1)) { this.undo(); return false; }
    return true;
  }

  undo() {
    const st = this.stack.pop(), m = st.m, f = from(m), t = to(m), fl = flags(m);
    this.turn ^= 1;
    const us = this.turn;
    if (us) this.full--;
    let p = this.take(t);
    if (promo(m)) p = P + 8 * us;
    this.put(p, f);
    if ((p & 7) === K) {
      this.kings[us] = f;
      if (fl & CASTLE) { if (t > f) this.put(this.take(f + 1), f + 3); else this.put(this.take(f - 1), f - 4); }
    }
    if (st.cap) this.put(st.cap, fl & EP ? t + (us ? 16 : -16) : t);
    this.castle = st.castle; this.ep = st.ep; this.half = st.half; this.lo = st.lo; this.hi = st.hi;
  }

  legal(m) { return this.make(m) && (this.undo(), true); } // for a pseudo-legal move
  moves() { return this.pseudo().filter((m) => this.legal(m)); }

  // How many times the current position occurred earlier in the game.
  repeats() {
    let n = 0;
    const s = this.stack, end = Math.max(0, s.length - this.half);
    for (let i = s.length - 2; i >= end; i -= 2) if (s[i].lo === this.lo && s[i].hi === this.hi) n++;
    return n;
  }
  bareDraw() {
    const minors = [];
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const t = this.board[s] & 7;
      if (t === P || t === R || t === Q) return false;
      if (t === N || t === B) minors.push([t, (s + (s >> 4)) & 1]);
    }
    return minors.length < 2 || minors.every(([t, colour]) => t === B && colour === minors[0][1]); // bishops that all stand on one colour
  }

  // null while the game goes on, else { score, reason }.
  result() {
    if (!this.moves().length) {
      if (!this.inCheck()) return { score: '1/2-1/2', reason: 'stalemate' };
      return { score: this.turn ? '1-0' : '0-1', reason: 'checkmate' };
    }
    if (this.bareDraw()) return { score: '1/2-1/2', reason: 'not enough material' };
    if (this.repeats() >= 2) return { score: '1/2-1/2', reason: 'same position three times' };
    if (this.half >= 100) return { score: '1/2-1/2', reason: 'fifty moves without a capture or pawn move' };
    return null;
  }

  san(m) {
    const f = from(m), t = to(m), p = this.board[f] & 7;
    let out;
    if (flags(m) & CASTLE) out = t > f ? 'O-O' : 'O-O-O';
    else if (p === P) out = (isCapture(m) ? sqName(f)[0] + 'x' : '') + sqName(t) + (promo(m) ? '=' + LETTERS[promo(m)] : '');
    else {
      const rivals = this.pseudo().filter((x) => to(x) === t && from(x) !== f && (this.board[from(x)] & 7) === p && this.legal(x));
      let dis = '';
      if (rivals.length) {
        const sameFile = rivals.some((x) => (from(x) & 7) === (f & 7)), sameRank = rivals.some((x) => from(x) >> 4 === f >> 4);
        dis = !sameFile ? sqName(f)[0] : !sameRank ? sqName(f)[1] : sqName(f);
      }
      out = LETTERS[p] + dis + (isCapture(m) ? 'x' : '') + sqName(t);
    }
    this.make(m);
    if (this.inCheck()) out += this.moves().length ? '+' : '#';
    this.undo();
    return out;
  }

  // Accepts SAN ("Nf3", "exd5", "O-O") or coordinates ("g1f3"). Returns 0 if not legal.
  parse(text) {
    const clean = (s) => s.replace(/[+#!?=\s]/g, '').replace(/0/g, 'O'), raw = String(text).trim(), all = this.pseudo(), want = clean(raw);
    const m = all.find((x) => uci(x) === raw.toLowerCase() && this.legal(x)); if (m) return m;
    // Naming a move takes time, so only those to the right square are looked at.
    return all.find((x) => (flags(x) & CASTLE || want.includes(sqName(to(x)))) && this.legal(x) && clean(this.san(x)) === want) || 0;
  }

  perft(d) {
    if (!d) return 1;
    let n = 0;
    for (const m of this.pseudo()) if (this.make(m)) { n += this.perft(d - 1); this.undo(); }
    return n;
  }

  ascii() {
    let out = '';
    for (let r = 7; r >= 0; r--) {
      out += (r + 1) + ' ';
      for (let f = 0; f < 8; f++) { const p = this.board[r * 16 + f]; out += ' ' + (!p ? '.' : p > 8 ? LETTERS[p & 7].toLowerCase() : LETTERS[p]); }
      out += '\n';
    }
    return out + '   a b c d e f g h';
  }
}
// What is wrong with a position the player typed, in plain words. e: the error from reading it.
export const whyNotPosition = (e) => (/one king/.test(e.message) ? 'Each side needs exactly one king.'
  : /last rank/.test(e.message) ? 'A pawn cannot stand on the first or last rank.'
  : /more than 8 pawns/.test(e.message) ? 'A side can have at most eight pawns.'
  : /pawns could become/.test(e.message) ? 'One side has too many pieces. Extra ones can only come from pawns that were promoted.'
  : /capture the king/.test(e.message) ? 'The side that is not to move is in check, so this position cannot happen.'
  : 'That is not a full position. It needs eight ranks of eight squares.');
