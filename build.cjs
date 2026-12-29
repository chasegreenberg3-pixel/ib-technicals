// puts the question bank and the app into one page
const fs = require('fs');
const files = ['src/core.js', ...fs.readdirSync('src').filter(f => /^b\d+/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1))).map(f => 'src/' + f)];
const bank = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
const { BANK } = new Function(bank + ';return {BANK}')();
// which question types can test each exact mistake
const TAGS = {};
for (const t of BANK) { const s = new Set(); for (let i = 0, k = 0; i < 40000 && k < 150; i++) { const q = t.go(); if (!q) continue; k++; q.parts.forEach(p => p.miss.forEach(m => m && s.add(m[1]))); q.traps.forEach(z => z.hits.forEach(h => s.add(h[2]))); } for (const g of [...s].sort()) (TAGS[g] ||= []).push(t.id); }
const cut = bank.replace(/\/\/ which exact mistakes each type can test[\s\S]*$/m, m => m.replace(/^\/\/ which exact[\s\S]*?\n}\n?/, ''));
const code = cut + '\nconst TAGS = ' + JSON.stringify(TAGS) + ';\n' + fs.readFileSync('src/app.js', 'utf8');
new Function(code.replace(/document|localStorage|navigator|window/g, 'globalThis'));      // syntax check
const out = process.argv[2] || '.';
fs.writeFileSync(out + '/index.html', fs.readFileSync('src/page.html', 'utf8').replace('/*__CODE__*/', () => code));
console.log('types', BANK.length, 'tags', Object.keys(TAGS).length, 'bytes', fs.statSync(out + '/index.html').size);
// remember every id ever published, so the test can tell if one goes missing
const old = fs.existsSync(out + '/ids.json') ? JSON.parse(fs.readFileSync(out + '/ids.json', 'utf8')) : [];
fs.writeFileSync(out + '/ids.json', JSON.stringify([...new Set([...old, ...BANK.map(t => t.id)])]) + '\n');
