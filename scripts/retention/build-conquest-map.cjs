// Run from the repository root after changing the atlas or starter countries.
// Project once at build time, keeping detailed outlines only for the cutscene countries.
const ts = require('typescript'),
  fs = require('fs'),
  path = require('path');
function load(name) {
  const out = {};
  const js = ts.transpileModule(fs.readFileSync('app/lib/' + name + '.ts', 'utf8'), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2021,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  new Function('require', 'exports', js)(
    (k) =>
      k === './mainland' ? load('mainland') : require(k.startsWith('.') ? path.resolve('app/lib', k) : k),
    out,
  );
  return out;
}
const features = load('mapData').getMapFeatures();
const neighbors = { 616: '276', 392: '410', 724: '620', 792: '100', 818: '434' };
function simplify(d, epsilon) {
  return d
    .split('M')
    .slice(1)
    .map((part) => {
      const points = part
        .replace(/Z$/, '')
        .split('L')
        .map((x) => x.split(',').map(Number));
      let kept = [];
      for (const [x, y] of points) {
        const last = kept.at(-1);
        if (!last || Math.hypot(x - last[0], y - last[1]) >= epsilon) kept.push([x, y]);
      }
      return kept.length < 3
        ? ''
        : 'M' + kept.map((p) => p.map((n) => +n.toFixed(2)).join(',')).join('L') + 'Z';
    })
    .join('');
}
const land = features.map((f) => simplify(f.d || '', 1.25)).join('');
const countries = {};
for (const [id, other] of Object.entries(neighbors)) {
  const f = features.find((x) => x.rawFeature.id === id),
    next = features.find((x) => x.rawFeature.id === other);
  countries[id] = {
    d: simplify(f.d, 0.085),
    next: simplify(next.d, 0.085),
    pin: f.starterPin,
    bounds: f.focusBounds,
    nextBounds: next.focusBounds,
  };
  if (!countries[id].d || !countries[id].next || !f.starterPin) throw Error(id);
}
const result = JSON.stringify({ land, countries });
if (/NaN|null/.test(result)) throw Error('Invalid projection');
fs.writeFileSync('app/assets/map/conquest.json', result);
console.log(result.length, 'bytes');
