// Screenshots of set scenes, saved as <tmpdir>/perigee-s_NAME.png. Usage: node tools/scenes.cjs day night wreck ... (names are the keys of S)
const start=require('./shot.cjs');(async()=>{const O=require('os').tmpdir()+'/perigee-';const {p,close}=await start(1280,720);const want=process.argv.slice(2);
await p.evaluate(()=>{game.ui.t.remove();return game.begin(null,'giant')});
await p.evaluate(()=>{const z=game.draw.bind(game);game.go=(n)=>{game.draw=()=>{};for(let i=0;i<n;i++)game.frame(1/30);game.draw=z;game.black=0;game.frame(1/60)};game.look=(a,b)=>{const P=game.pl;P.p.set(...a);P.v.set(0,0,0);const d=new V3(...b).sub(P.p).normalize();P.pitch=Math.asin(d.y);P.yaw=Math.atan2(-d.x,-d.z)};
 game.big=()=>{const s=game.st;for(const q of [[0,1,0],[-1,0,0],[0,0,-1]])s.add(...q,'module',{win:q[2]?{5:1}:q[0]?{}:{2:1}});s.add(0,0,3,'truss');s.rebuild();const c=(x,y,z)=>s.cell(x,y,z);for(const [t,x,y,z,d,sl] of [['water',0,1,0,5,0],['o2gen',0,1,0,5,1],['hydro',0,1,0,1,0],['hydro',0,1,0,1,1],['hydro',0,1,0,1,2],['furnace',0,1,0,4,0],['research',0,1,0,4,1],['nav',-1,0,0,1,0],['galley',-1,0,0,5,0],['heater',-1,0,0,5,1],['locker',-1,0,0,4,0],['bunk',-1,0,0,4,3],['solar',0,0,2,1],['solar',0,0,3,0],['solar',0,0,3,1],['radiator',0,0,1,2],['radiator',0,0,2,2],['net',-1,0,0,3],['dish',0,1,0,0],['thruster',0,0,3,4],['laser',-1,0,0,2],['tank',0,0,2,3],['rtg',0,0,3,3]])s.place(t,c(x,y,z),d,sl||0,0,true);s.eqs.filter(e=>e.type==='hydro').forEach((e,i)=>e.st.p={seed:i?'seedl':'seedp',t:.3+i*.3});s.eqs.find(e=>e.type==='water').st.ice=4;const f=s.eqs.find(e=>e.type==='furnace');f.st.r=0;f.st.n=9;s.bat=9;s.prop=50};
 game.sunT=(v,off=0)=>{for(let t=700;t<1300;t+=2)if((game.sky.visAt(t)>.5)===v&&(game.sky.visAt(t-2)>.5)!==v){game.time=t+off;return}}});
const S={
 orbit:[()=>{},0,async()=>{}],
 hydro:[()=>{game.big();game.look([1.1,4.5,.5],[-1.9,4.5,-.2]);game.go(60)}],
 night:[()=>{game.big();game.sunT(false,60);game.look([9,5,-7],[-1,1,3]);game.go(60)}],
 rise:[()=>{game.big();game.sunT(true,6);game.look([9,3,-9],[-2,1.5,4]);game.go(20)}],
 day:[()=>{game.big();game.time=100;game.look([11,7,-9],[-1,1,4]);game.go(60)}],
 wreck:[()=>{game.world.makeSite('module');const s=game.world.site;s.g.position.set(20,0,0);s.hold=true;s.v=0;game.look([13,2.5,-13],[20,0,0]);game.hands.select(2);game.pl.tools.cutter=1;game.go(60)}],
 inwreck:[()=>{game.world.makeSite('module');const s=game.world.site;s.g.position.set(20,0,0);s.hold=true;s.v=0;game.go(3);const c=s.hc;game.look([20,.2,c.z-1.6],[20.6,-.3,8]);game.lampOn=true;game.go(40)}],
 rock:[()=>{game.world.makeSite('rock');const s=game.world.site;s.g.position.set(22,0,0);s.hold=true;s.v=0;game.look([12,3,-9],[22,0,0]);game.pl.tools.cutter=1;game.hands.select(2);game.go(60)}],
 sat:[()=>{game.world.makeSite('sat');const s=game.world.site;s.g.position.set(20,0,0);s.hold=true;s.v=0;game.look([14,3,-6],[20,0,0]);game.go(60)}],
 grap:[()=>{const it=game.world.items[3];game.look([8,1,0],[13,2,-14]);game.go(20);it.p.set(12,1.8,-10.5);it.v.set(0,0,0);it.b=0;game.go(1);game.look([8,1,0],[12,1.8,-10.5]);game.go(1);game.m.click=true;game.m.down=true;game.frame(1/30);game.go(22)}],
 build:[()=>{Object.assign(game.pl.inv,{scrap:30,polymer:30,foil:30,wire:20});game.hands.select(1);game.hands.setBuild('module');game.look([8,3,-6],[0,0,-2.2]);game.go(40);game.look([6.5,3.2,-6],[0,2.2,0]);game.go(10)}],
 sweep:[()=>{Object.assign(game.pl.inv,{scrap:30,polymer:30,foil:30,wire:20});game.hands.select(1);game.hands.setBuild('module');game.look([6.5,3.2,-6],[0,2.2,0]);game.go(40);game.m.click=true;game.m.down=true;game.frame(1/30);game.m.down=false;game.go(14)}],
 leak:[()=>{const l=game.st.puncture(game.st.cell(0,0,0),1,.82,.2,1.3);game.look([.9,.5,.6],l.pos.toArray());game.go(60)}],
 shower:[()=>{game.big();game.world.showerT=.1;game.look([8,1,2],[4,1,-30]);game.go(130)}],
 net:[()=>{game.big();game.look([-9,-3,-9],[-4,-2.5,0]);game.go(300);game.look([-9,-4,-8],[-4,-4.5,0]);game.go(3)}],
 earth:[async()=>{await game.setWorld('earth');game.reset('earth',null);game.big();game.time=90;game.look([11,8,-9],[-1,0,4]);game.go(60)}],
 dark:[()=>{game.big();game.st.eqs.forEach(e=>{if(e.type==='battery'||e.type==='solar'||e.type==='rtg')e.hp=0});game.st.bat=0;game.look([1.2,.2,1.2],[-4,0,-1]);game.go(90)}],
 stat:[()=>{game.big();game.go(30);game.ui.open('station')}],res:[()=>{game.big();Object.assign(game.pl.inv,{alloy:2,chip:1});game.known.glass=1;game.ui.open('research',game.st.eqs.find(e=>e.type==='research'))}],
 proc:[()=>{game.big();game.pl.inv.scrap=8;game.go(40);game.ui.open('proc',game.st.eqs.find(e=>e.type==='furnace'))}],lock:[()=>{game.big();Object.assign(game.pl.inv,{alloy:2,chip:1,scrap:20});const e=game.st.eqs.find(e=>e.type==='locker');e.st.inv={ice:4,potato:9};game.ui.open('locker',e)}],
 pause:[()=>game.ui.open('pause')],dead:[()=>game.hurt(500,'Your suit ran out of oxygen')],hud:[()=>{game.st.air.co2=1.6;game.st.T=28;game.go(50);game.gain({scrap:2});game.look([.3,.2,1.3],[0,0,-2]);game.go(3)}]};
for(const n of want){await p.evaluate(()=>{game.ui.close(false);document.querySelector('#dead')?.remove();document.querySelectorAll('#notes>*').forEach(e=>e.remove());if(game.world_!=='giant')return game.setWorld('giant')});await p.evaluate(()=>{game.reset('giant',null);game.time=60;game.playing=true;game.lampOn=null;game.exp=1;game.black=0;game.hands.select(0)});await p.evaluate(S[n][0]);await p.evaluate(()=>{game.black=0;for(let i=0;i<2;i++)game.frame(1/60)});await p.waitForTimeout(1300);await p.screenshot({path:O+'s_'+n+'.png'})}
await close()})().catch(e=>{console.log(e);process.exit(1)});
