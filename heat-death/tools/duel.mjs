// Two AI ships of the same class fight, to check that the rules make a fight at all.
import { World } from '../src/sim/world.js'; import { makeAI } from '../src/sim/ai.js';
const [A='wick',B='shade',N='20']=process.argv.slice(2); const res={};let T=0;
for(let i=0;i<+N;i++){const w=new World({seed:i+1});const r=w.rng;
 w.addRock(3,2,1.4);w.addRock(-6,-4,2);
 const a=w.addShip(A,{x:-15,y:r.range(-5,5),team:0}),b=w.addShip(B,{x:15,y:r.range(-5,5),team:1,a:3});
 a.spec.range??=10;
 a.ai=makeAI({path:[[10,0],[-10,3]]});b.ai=makeAI({path:[[-10,0],[10,-3]],clock:20});
 let first=null;w.onEvent=e=>{if(e.type==='shot'&&!first)first=e.t};
 while(a.alive&&b.alive&&w.t<400){w.step();w.events.length=0}
 const o=a.alive&&b.alive?'draw':a.alive?A:B;res[o]=(res[o]||0)+1;T+=w.t;
 if(i<8)console.log(i,o,w.t.toFixed(0)+'s first shot',first?.toFixed(0),[a,b].map(s=>`hp${s.hp|0} T${s.T|0} pk${s.stats.peakT|0} ${s.stats.hits}/${s.stats.shots}`).join(' | '),b.lastHit?.kind,a.lastHit?.kind);
}
console.log(res,(T/N).toFixed(0)+'s avg');
