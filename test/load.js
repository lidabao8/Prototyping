'use strict';
// Loads the simulation scripts into one context, the way the page does.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const FILES = ['util', 'data', 'grid', 'world', 'belts', 'network', 'transport', 'engine', 'blueprint', 'fields', 'sim', 'save', 'burn'];
module.exports = function load() {
  const ctx = vm.createContext({ console, performance });
  for (const f of FILES) {
    const p = path.join(__dirname, '..', 'js', f + '.js');
    if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f + '.js' });
  }
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8'), ctx, { filename: 'bot.js' });
  return (code) => vm.runInContext(code, ctx);
};
