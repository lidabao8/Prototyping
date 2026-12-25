// Puts the full game in one HTML file. node tools/bundle.cjs out.html
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
let h = rd('index.html'); const css = rd('style.css').replace(/url\((fonts\/[^)]+)\)/g, (m, f) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64') + ')');
h = h.replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + css + '</style>').replace(/<script src="([^"]+)"><\/script>/g, (m, f) => '<script>\n' + rd(f).replace(/<\/script/g, '<\\/script') + '</script>');
h = h.replace('</title>', '</title>\n<meta name="claude:search" content="Light Lag is a strategy puzzle game about the speed of light. You command space probes from a station, each order takes minutes or hours to arrive, and the chart shows only the past. It has a story campaign, short puzzles and a random mode. It looks like a blueprint print in deep blue and white, with yellow rings for signals.">');
fs.writeFileSync(process.argv[2], h); console.log(process.argv[2], (h.length / 1024).toFixed(0) + ' KB');
