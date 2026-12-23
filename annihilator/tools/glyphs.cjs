// Converts the glyphs that the game needs into compact outlines (1 unit = 1 em).
// Run from the annihilator folder with "npm run glyphs". DejaVu Serif must be installed.
const o=require('opentype.js'),fs=require('fs');
const load=p=>{const b=fs.readFileSync(p);return o.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const F='node_modules/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-';
const N=load(F+'normal.woff'),I=load(F+'italic.woff'),D=load('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf');
const out={};
const add=(key,f,c,k=1)=>{const g=f.charToGlyph(c),p=g.getPath(0,0,k);const r=v=>Math.round(v*1000)/1000;
 out[key]={w:r(g.advanceWidth/f.unitsPerEm*k),d:p.commands.map(c=>[c.type,...['x1','y1','x2','y2','x','y'].filter(a=>a in c).map(a=>r(a[0]=='y'?-c[a]:c[a]))].join(' ')).join(' ')}};
for(const c of '0123456789\u2212+\u00f7!/dlnimscoe')add(c,N,c);
for(const c of 'xye')add('i'+c,I,c);
add('\u221a',D,'\u221a',.95);add('\u03a3',D,'\u2211',.85);add('\u2202',D,'\u2202',.95);
fs.writeFileSync('src/glyphdata.js','// Outlines from DM Serif Display (OFL) and DejaVu Serif (free license). Made by a script, do not edit.\nexport default '+JSON.stringify(out)+';\n');
