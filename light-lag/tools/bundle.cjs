// Puts the full game in one HTML file. node tools/bundle.cjs out.html
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
let h = rd('index.html'); const css = rd('style.css').replace(/url\((fonts\/[^)]+)\)/g, (m, f) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64') + ')');
h = h.replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + css + '</style>').replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>\n' + rd(f).replace(/<\/script/g, '<\\/script') + '</script>');
fs.writeFileSync(process.argv[2], h); console.log(process.argv[2], (h.length / 1024).toFixed(0) + ' KB');
