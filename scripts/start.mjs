// Erzeugt beim Veröffentlichen data/streams.start.json (wird nur veröffentlicht, nicht committet):
// alle Streams, aber nur die Clips, die Liste und Highlights sofort als Bild brauchen.
// nc = Zahl aller Clips, nv = Summe ihrer Aufrufe. Die übrigen Clips lädt die Seite danach aus streams.min.json.
import { readFile, writeFile } from 'node:fs/promises';

const streams = JSON.parse(await readFile(new URL('../data/streams.min.json', import.meta.url), 'utf8'));
const out = streams.map(r => {
  const clips = r.clips || [], pics = clips.filter(c => c.t || c.thumb);
  const best = pics.reduce((a, c) => (!a || (c.views || 0) > (a.views || 0) ? c : a), null);
  const keep = new Set([clips[0], pics[0], best]);
  return { ...r, nc: clips.length, nv: clips.reduce((n, c) => n + (c.views || 0), 0), clips: clips.filter(c => keep.has(c)) };
});
const json = JSON.stringify(out);
await writeFile(new URL('../data/streams.start.json', import.meta.url), json);
console.log(`streams.start.json: ${out.length} Streams, ${Math.round(json.length / 1024)} KB`);
