// Exact algebra for enemies.
// A function is a list of terms:
//   {k:'p', c, x, y}  c * x^x * y^y
//   {k:'e', f}        e^f, where f is a list of terms
//   {k:'s', p}        sin x differentiated p times (sin, cos, -sin, -cos)

export const isPrime = n => {
  n = Math.abs(n);
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
export const isSquare = n => n >= 0 && Math.floor(Math.sqrt(n) + 1e-9) ** 2 === n;
export const factorial = n => (n < 2 ? 1 : n * factorial(n - 1));

// ---- numbers. Each operation returns {n, left}; `left` breaks off as a new enemy.
export const numOps = {
  sub: (n, k) => ({ n: n - k, left: 0 }),
  add: (n, k) => ({ n: n + k, left: 0 }),
  div: (n, k) => ({ n: Math.trunc(n / k) + 0, left: (n % k) + 0 }),
  root: n => { const r = Math.floor(Math.sqrt(n) + 1e-9); return { n: r, left: n - r * r }; },
};
export function numHelps(op, n, k) {
  switch (op) {
    case 'sub': return Math.abs(n - k) < Math.abs(n);
    case 'add': return Math.abs(n + k) < Math.abs(n);
    case 'div': return Math.abs(n) >= k && !isPrime(n);
    case 'root': return n >= 4;
  }
  return false;
}

// ---- functions
const has = (f, v) => f.some(t => (t.k === 'p' ? t[v] > 0 : t.k === 's' ? v === 'x' : has(t.f, v)));
// e^f is its own derivative only when f is v with coefficient 1 plus terms without v.
const selfDerivative = (f, v) => f.every(t => t.k === 'p' && (t[v] === 0 || (t.c === 1 && t.x + t.y === 1)));

const collect = terms => {
  const out = [];
  for (const t of terms) {
    const same = t.k === 'p' && out.find(o => o.k === 'p' && o.x === t.x && o.y === t.y);
    if (same) same.c += t.c; else out.push({ ...t });
  }
  return out.filter(t => t.k !== 'p' || t.c !== 0);
};

// Returns null when the chain rule would make the function longer.
export function derive(f, v) {
  const out = [];
  for (const t of f) {
    if (t.k === 'p') { if (t[v] > 0) out.push({ ...t, c: t.c * t[v], [v]: t[v] - 1 }); }
    else if (t.k === 's') { if (v === 'x') out.push({ k: 's', p: (t.p + 1) % 4 }); }
    else if (has(t.f, v)) { if (!selfDerivative(t.f, v)) return null; out.push(t); }
  }
  return collect(out);
}
export const canLog = f => f.length === 1 && f[0].k === 'e';
export const log = f => (canLog(f) ? f[0].f : f);

// Lower is closer to zero.
export const size = f => f.reduce((s, t) =>
  s + (t.k === 'p' ? t.x + t.y + 1 : t.k === 's' ? 6 : 10 + size(t.f)), 0);
export const constant = f =>
  (f.length === 0 ? 0 : f.length === 1 && f[0].k === 'p' && !f[0].x && !f[0].y ? f[0].c : null);
export const hasVar = has;

export function shape(f) {
  if (constant(f) !== null) return 'flat';
  if (f.some(t => t.k === 'e')) return 'exp';
  if (f.some(t => t.k === 's')) return 'sine';
  if (has(f, 'x') && has(f, 'y')) return 'saddle';
  const d = Math.max(...f.map(t => t.x + t.y));
  return d === 1 ? 'line' : d === 2 ? 'parabola' : 'cubic';
}

// ---- parsing: "3x^2y + 2x", "sin x", "e^{x+y}", "e^{e^{x}}"
export function parse(src) {
  const s = src.replace(/\s+/g, '');
  const terms = [];
  let i = 0;
  while (i < s.length) {
    let sign = 1;
    if (s[i] === '+') i++; else if (s[i] === '-') { sign = -1; i++; }
    if (s.startsWith('sinx', i)) { terms.push({ k: 's', p: sign < 0 ? 2 : 0 }); i += 4; continue; }
    if (s.startsWith('cosx', i)) { terms.push({ k: 's', p: sign < 0 ? 3 : 1 }); i += 4; continue; }
    if (s.startsWith('e^{', i)) {
      let depth = 1, j = i + 3;
      while (depth) { if (s[j] === '{') depth++; if (s[j] === '}') depth--; j++; }
      terms.push({ k: 'e', f: parse(s.slice(i + 3, j - 1)) }); i = j; continue;
    }
    const m = /^(\d*)(?:x(?:\^(\d))?)?(?:y(?:\^(\d))?)?/.exec(s.slice(i));
    if (!m[0]) throw new Error('Cannot read ' + src);
    const x = /x/.test(m[0]) ? +(m[2] || 1) : 0, y = /y/.test(m[0]) ? +(m[3] || 1) : 0;
    terms.push({ k: 'p', c: sign * (m[1] ? +m[1] : 1), x, y });
    i += m[0].length;
  }
  return terms;
}

// ---- writing: a list of {s, i (italic), u (superscript level)}
export const MINUS = '\u2212';
export const numTokens = (n, u = 0) => [{ s: (n < 0 ? MINUS : '') + Math.abs(n), i: false, u }];
export function tokens(f, u = 0) {
  if (!f.length) return [{ s: '0', i: false, u }];
  const out = [];
  f.forEach((t, idx) => {
    const neg = t.k === 'p' ? t.c < 0 : t.k === 's' && t.p > 1;
    if (neg) out.push({ s: MINUS, i: false, u }); else if (idx) out.push({ s: '+', i: false, u });
    if (t.k === 'e') out.push({ s: 'e', i: true, u }, ...tokens(t.f, u + 1));
    else if (t.k === 's') out.push({ s: t.p % 2 ? 'cos' : 'sin', i: false, u }, { s: ' x', i: true, u });
    else {
      const c = Math.abs(t.c);
      if (c !== 1 || (!t.x && !t.y)) out.push({ s: String(c), i: false, u });
      for (const v of ['x', 'y']) if (t[v]) {
        out.push({ s: v, i: true, u });
        if (t[v] > 1) out.push({ s: String(t[v]), i: false, u: u + 1 });
      }
    }
  });
  return out;
}
export const toHTML = toks => {
  let html = '', u = 0;
  for (const t of toks) {
    while (u < t.u) { html += '<sup>'; u++; }
    while (u > t.u) { html += '</sup>'; u--; }
    html += t.i ? `<i>${t.s}</i>` : t.s;
  }
  while (u-- > 0) html += '</sup>';
  return html;
};
