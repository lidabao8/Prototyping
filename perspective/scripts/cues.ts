/** Turns a solved plan into the steps of the "Show me" hint, and plays it once to find the time for the third star. */
import type { Cue, Guide, LevelDef } from '../src/logic/types';
import { World } from '../src/logic/world';
import { play } from './bot';
import type { Move } from './solver';

const deg = (r: number) => Math.round(r * 57.29578 * 10) / 10;
export function guideTo(def: LevelDef, plan: Move[]): Guide {
  const w = new World(def), cues: Cue[] = []; let on = def.start.body, lights = 0, pads = '', tone: 0 | 1 = 0;
  for (const m of plan) {
    const put = (c: Partial<Cue> & Pick<Cue, 'do'>) => cues.push({ on, lights, pads, tone, ...c });
    if (!('to' in m)) {
      if (m.flip !== undefined) { put({ do: 'switch' }); tone = tone ? 0 : 1; }
      else if (m.pad !== undefined) { put({ do: 'disc' }); pads = [...pads, w.pads[m.pad].id].sort().join(''); }
      else { put({ do: 'light' }); lights |= 1 << m.light!; }
      continue;
    }
    if (m.spring !== undefined) put({ do: 'spring' }); else if (m.tunnel !== undefined) put({ do: 'tunnel' });
    else { const turn = m.turn.filter(([b]) => !w.bodies[b].def.rotor!.auto).map(([b, a]): [string, number] => [w.bodies[b].def.id, deg(a)]); put({ do: 'view', yaw: deg(m.yaw), pitch: deg(m.pitch), ...(turn.length ? { turn } : {}) }); }
    on = w.surfaces[m.to].body.def.id;
  }
  cues.push({ on, lights, pads, tone, do: 'gate' });
  const r = play(def, plan);
  if (!r.ok) throw new Error(`${def.name}: ${r.why}`);
  return { par: Math.ceil((r.seconds * 1.25 + 12) / 5) * 5, cues };
}
/** An object as TypeScript text. */
export const text = (x: unknown) => JSON.stringify(x).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'");
