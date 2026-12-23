// Runs every test, two at a time (SLOTS=3 for three). Usage: node tools/test.cjs [name ...]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), want = process.argv.slice(2);
const L = fs.readdirSync(__dirname).filter(f => (f === 'play.cjs' || /^test-.*\.cjs$/.test(f)) && (!want.length || want.some(w => f.includes(w)))); let bad = 0;
const next = async () => { for (let f; (f = L.shift());) await new Promise(done => { const t = Date.now(), p = spawn(process.execPath, [path.join(__dirname, f)]); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('exit', c => { console.log(`${c ? 'FAIL' : 'ok  '} ${f}  ${((Date.now() - t) / 1000).toFixed(0)} s, ${(o.match(/^ok/gm) || []).length} checks`); if (c) { bad++; console.log(o.split('\n').filter(l => !/^(ok|boot)/.test(l)).join('\n').slice(0, 3000)); } done(); }); }); };
Promise.all([next(), next()]).then(() => process.exit(bad ? 1 : 0));
