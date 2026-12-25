// Rezept-Katalog: parst die Textzeilen aus src/katalog/*.txt.
// Eine Zeile: Adresse|Name|Minuten|Portionen|kcal|Eiweiß|KH|Fett|Schlagworte|Zutat=Menge;…|Schritt / Schritt
// "~" vor den kcal: Nährwerte sind geschätzt. Zeilen mit "#" legen Quelle und Basisadresse fest: # Name | https://…/
// "*" vor der Adresse: Video-Quelle. Titel und Link stammen vom Video, Mengen, Schritte und Nährwerte sind ein eigenes Grundrezept.
// 'Schnell' (bis 30 min) und 'Vegetarisch' bei veganen Rezepten ergänzt der Parser.
// Die Adresse wird an die Basisadresse gehängt, außer sie beginnt selbst mit https://.
const files = import.meta.glob('./katalog/*.txt', { query: '?raw', import: 'default' });

const VIDEO_NOTE = 'Grundrezept von Claude. Das Original steht im verlinkten Video und kann abweichen.';

export function parseKatalog(text, catOf) {
  const out = [];
  let src = '', base = '';
  for (const line of text.split('\n')) {
    const l = line.trim();
    if (!l) continue;
    if (l[0] === '#') { [src, base] = l.slice(1).split('|').map(x => x.trim()); continue; }
    const [raw, n, min, port, kcal, p, c, f, tags, ing, steps] = l.split('|');
    const video = raw[0] === '*', path = video ? raw.slice(1) : raw;
    const m = +min;
    const tg = tags.split(',').filter(Boolean);
    if (tg.includes('Vegan') && !tg.includes('Vegetarisch')) tg.push('Vegetarisch');
    if (m <= 30) tg.push('Schnell');
    const url = /^https:/.test(path) ? path : base + path;
    out.push({
      id: 'k:' + url.replace(/^https:\/\/(www\.)?/, ''), url, src, n, min: m, port: +port,
      t: m < 100 ? `${m} min` : m < 2880 ? `${(Math.round(m / 30) / 2).toLocaleString('de-DE')} Std.` : `${Math.round(m / 1440)} Tage`,
      k: +kcal.replace('~', ''), est: video || kcal[0] === '~', p: +p, c: +c, f: +f, tags: tg,
      ing: ing.split(';').map(x => { const [z, menge = ''] = x.split('='); return [z, catOf(z), menge]; }),
      steps: steps.split(' / '),
      note: video ? VIDEO_NOTE : '',
    });
  }
  return out;
}

export async function loadKatalog(catOf) {
  const texts = await Promise.all(Object.keys(files).sort().map(k => files[k]()));
  const all = texts.flatMap(t => parseKatalog(t, catOf));
  // Quellen abwechseln, damit nicht erst hunderte Rezepte derselben Quelle kommen.
  const bySrc = new Map();
  all.forEach(r => (bySrc.get(r.src) || bySrc.set(r.src, []).get(r.src)).push(r));
  return [...bySrc.values()].flatMap(a => a.map((r, i) => [(i + 1) / (a.length + 1), r])).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ı/g, 'i');
export function searchKatalog(all, { q = '', src = '', tag = '' }) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  return all.filter(r => {
    if (src && r.src !== src || tag && !r.tags.includes(tag)) return false;
    if (!words.length) return true;
    r.hay = r.hay || norm([r.n, r.src, ...r.tags, ...r.ing.map(x => x[0])].join(' '));
    return words.every(w => r.hay.includes(w));
  });
}
