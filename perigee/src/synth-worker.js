// Makes samples away from the main thread. A message is { id, k: 'note' | 'sfx' | 'room', a: [...] }. The answer is { id, d: [Float32Array...] }.
import { make } from './bank.js';
onmessage = e => { const { id, k, a } = e.data; let d = null; try { const g = make(k, a); let r; do r = g.next(); while (!r.done); d = r.value; } catch (x) { console.error(x); } postMessage({ id, d }, d ? d.map(q => q.buffer) : []); };
