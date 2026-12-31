/** `node tools/build.mjs` joins source/ and the family into index.html. */
import { readFileSync, writeFileSync } from 'node:fs';
import * as F from './family.mjs';
import * as X from './texts.mjs';
const r = (f) => readFileSync(`source/${f}`, 'utf8'), js = JSON.stringify, yr = (s) => +(String(s || '').match(/1[6-9]\d\d|20\d\d/) || [0])[0];
const P = Object.fromEntries(F.ROWS.map((x) => [x[0], x])), direct = new Set(), up = (i, d) => { if (!i) return 0; direct.add(i); return Math.max(d, up(P[i][7], d + 1), up(P[i][8], d + 1)); }, gens = up('iris', 1); direct.delete('iris');
const first = Math.min(...F.ROWS.map((x) => yr(x[3])).filter(Boolean)), proven = [...direct].filter((i) => /you|ok/.test(P[i][9])).length;
const names = {}; for (const i of direct) { const w = P[i][1].split(/[ (]/)[0]; names[w] = (names[w] || 0) + 1; } const [top, times] = Object.entries(names).sort((a, b) => b[1] - a[1])[0];
const now = new Date().getFullYear(), head = (a, b, t) => `<div class="rhead"><span>${a}</span><span>${b}</span></div><div class="rule"></div><h2>${t}</h2>`, folio = '<div class="folio">❧</div>';
const dna = head('What the DNA says', 'Home test, March 2026', 'What the DNA says') + `<p>Iris’s results, set beside the people in the book.</p>` + X.DNA.groups.map(([g, rows]) => `<div class="dnag">${g}</div>` + rows.map(([n, pc, c, t]) => `<div class="dnar"><b>${n}</b><span class="pc">${pc}%</span><span class="dbar"><i style="width:${Math.round(pc * 2.6)}%;background:${c}"></i></span><small>${t}</small></div>`).join('')).join('') + `<div class="nb"><p><b>${X.DNA.note[0]}</b> ${X.DNA.note[1]}</p></div>${folio}`;
const stat = (b, t) => `<div><b>${b}</b><span>${t}</span></div>`;
const curio = head('Curiosities', 'Wren', 'Curiosities') + `<div class="stats">${stat(F.ROWS.length, 'people in the book')}${stat(direct.size, 'of them direct ancestors')}${stat(proven, 'ancestors backed by a record or by family memory')}${stat(gens, 'generations, counting Iris')}${stat(first, 'earliest birth year, and only a guess')}${stat(times + '×', `an ancestor was called ${top}`)}</div>` + X.CURIOSITIES.map(([id, h, t, n]) => `<button class="cur" data-p="${id}"><b>${h}</b><span>${t}</span><em>${n}</em></button>`).join('') + folio;
const hist = head('A short history', 'Wren', 'History') + `<p class="lede">Two families from four coasts, and how they came to share a kitchen.</p>` + X.HISTORY.map(([s, h, ps]) => `<h3 class="hb ${s}">${h}</h3>${ps.map((p) => `<p>${p}</p>`).join('')}`).join('') + `<h3 class="hb src">Sources</h3><ol class="fns">${X.NOTES.map((k) => `<li>${F.SOURCES[k]}</li>`).join('')}</ol>${folio}`;
const tl = head('Timeline', `${first}–${now}`, 'Timeline') + `<div class="tbar"><button id="hx" class="tog" aria-pressed="true">Historical events</button><button id="ts" class="tog">Oldest first</button></div><div class="chips" id="tc"></div><ol class="tline">${X.TIMELINE.map(([s, d, t]) => `<li class="ev ${s}"${s === 'h' ? ' data-h="1"' : ''}><div class="dt">${d}</div><div class="bd">${t}</div></li>`).join('')}</ol>${folio}`;
const body = r('body.html').replace('%FIND%', X.TOFIND.map((t) => `<li>${t}</li>`).join('')).replace('%DNA%', dna).replace('%CURIO%', curio).replace('%HIST%', hist).replace('%TL%', tl).replaceAll('%FIRST%', Math.floor(first / 25) * 25).replaceAll('%NOW%', now);
const data = `const ROWS=[\n${F.ROWS.map(js).join(',\n')}\n];\nconst MARRIAGES=${js(F.MARRIAGES)};\nconst REL=${js(F.REL)};\nconst PLACES=${js(F.PLACES)};\nconst REGIONS=${js(F.REGIONS)};\nconst ARRIVALS=${js(F.ARRIVALS)};\nconst SOURCES=${js(F.SOURCES)};\nconst FACTS=${js(X.FACTS)};\nconst PICTURES=${js(X.PICTURES)};\n`;
const out = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Heirloom · The Wren family</title>
<meta name="description" content="A family tree made like an old book: a fan of ancestors, a grove, a world map, photographs and stories. The family in it is invented.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="icon" href="./icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">
<link rel="manifest" href="./manifest.webmanifest">
<meta name="theme-color" content="#59211C">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Heirloom">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;1,400;1,600&family=DM+Sans:wght@400;500;600;700&display=swap">
<style>
${r('style.css')}</style></head><body>
${body}
<script src="./demo.js" data-key="heirloom" data-text="A demo. The Wrens are invented, and so is every photograph."></script>
<script>
${data}</script>
<script>
${r('world.js')}</script>
<script>
${r('app.js')}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
</script></body></html>
`;
writeFileSync('index.html', out); console.log(Math.round(out.length / 1024), 'KB,', F.ROWS.length, 'people,', gens, 'generations, first', first);
