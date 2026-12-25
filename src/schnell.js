// Schnellstart-Training: stellt sofort eine geführte Einheit zusammen, ohne Plan und ohne Geräte.
// Jede Übung dauert 40 s, danach 20 s Pause, also genau eine Minute pro Übung. Ohne Springen.
export const WORK = 40, REST = 20, READY = 10;
export const LENGTHS = [5, 10, 20];

// id, Gruppe, Name, Anleitung, leichtere Variante [Name, Anleitung], Optionen: g = Geräte, s = Seite nach der Hälfte wechseln
const EX = [
  ['marsch', 'warm', 'Marschieren auf der Stelle', 'Knie locker anheben, Arme mitschwingen.', null],
  ['armkreis', 'warm', 'Armkreisen und Seitschritte', 'Schritt nach links, Schritt nach rechts, dabei große Kreise mit den Armen.', null],

  ['squat', 'beine', 'Kniebeugen', 'Füße schulterbreit, Po nach hinten, Knie folgen den Fußspitzen.', ['Halbe Kniebeugen', 'Nur so tief, wie es sich leicht anfühlt.']],
  ['lunge', 'beine', 'Ausfallschritte nach hinten', 'Abwechselnd ein Bein nach hinten setzen und absenken.', ['Kleine Ausfallschritte', 'Kurzer Schritt nach hinten, an der Wand abstützen.']],
  ['wand', 'beine', 'Wandsitz', 'Rücken an die Wand, Knie gebeugt, Position halten.', ['Hoher Wandsitz', 'Weiter oben bleiben, dann ist es leichter.']],
  ['goblet', 'beine', 'Kniebeugen mit Hantel', 'Eine Hantel vor der Brust halten, Rücken gerade.', ['Kniebeugen', 'Ohne Hantel.'], { g: 'kh' }],
  ['rdl', 'beine', 'Kreuzheben mit Hanteln', 'Hüfte nach hinten schieben, Rücken gerade, Hanteln nah am Bein.', ['Hüftbeuge ohne Gewicht', 'Hände an die Hüfte, gleiche Bewegung.'], { g: 'kh' }],

  ['push', 'druecken', 'Liegestütze', 'Körper gerade, Ellbogen schräg nach hinten.', ['Liegestütze auf den Knien', 'Knie am Boden, Hüfte gerade lassen.']],
  ['pike', 'druecken', 'Schulterdrücken im Dreieck', 'Po hoch, Hände am Boden, Kopf Richtung Boden senken.', ['Liegestütze an der Wand', 'Im Stehen, Hände an der Wand.']],
  ['tap', 'druecken', 'Schultertippen im Stütz', 'Im Liegestütz abwechselnd eine Schulter antippen.', ['Schultertippen auf den Knien', 'Gleiche Bewegung mit den Knien am Boden.']],
  ['press', 'druecken', 'Schulterdrücken mit Hanteln', 'Im Stehen beide Hanteln über den Kopf drücken.', ['Schulterdrücken im Wechsel', 'Immer nur ein Arm.'], { g: 'kh' }],
  ['dips', 'druecken', 'Dips am Stuhl', 'Stuhl an die Wand stellen, Hände auf die Kante, Ellbogen beugen.', ['Dips mit angestellten Füßen', 'Füße nah am Stuhl, nur ein kleines Stück absenken.'], { g: 'stuhl' }],

  ['super', 'ruecken', 'Rückenheben in Bauchlage', 'Arme und Beine leicht anheben, kurz halten, ablegen.', ['Nur Arme anheben', 'Beine bleiben am Boden.']],
  ['engel', 'ruecken', 'Schneeengel in Bauchlage', 'Brust leicht anheben, Arme in großem Bogen zur Hüfte führen.', ['Schneeengel an der Wand', 'Im Stehen mit dem Rücken an der Wand.']],
  ['row', 'ruecken', 'Rudern mit Hanteln', 'Oberkörper vorbeugen, Hanteln zur Hüfte ziehen.', ['Rudern mit einer Hantel', 'Freie Hand am Oberschenkel abstützen.'], { g: 'kh' }],
  ['pull', 'ruecken', 'Band auseinanderziehen', 'Band auf Brusthöhe halten und auseinanderziehen.', ['Band locker auseinanderziehen', 'Weiter außen greifen, dann ist es leichter.'], { g: 'band' }],

  ['plank', 'bauch', 'Unterarmstütz', 'Körper gerade, Bauch fest, ruhig atmen.', ['Unterarmstütz auf den Knien', 'Knie am Boden, Hüfte gerade.']],
  ['bug', 'bauch', 'Dead Bug', 'Rückenlage, Arm und Gegenbein langsam strecken.', ['Dead Bug nur mit den Beinen', 'Arme bleiben neben dem Körper.']],
  ['rad', 'bauch', 'Radfahren im Liegen', 'Ellbogen und Gegenknie zusammenführen, langsam.', ['Fersen antippen', 'Rückenlage, Füße am Boden, abwechselnd die Fersen antippen.']],

  ['bridge', 'po', 'Hüftheben', 'Rückenlage, Füße am Boden, Hüfte heben und oben anspannen.', ['Kleines Hüftheben', 'Hüfte nur ein Stück anheben.']],
  ['kick', 'po', 'Beinheben im Vierfüßlerstand', 'Ein Bein gebeugt nach hinten oben drücken.', ['Kleines Beinheben', 'Bein nur leicht anheben.'], { s: 1 }],
  ['monster', 'po', 'Seitschritte mit Band', 'Band um die Beine, leicht in die Knie, kleine Schritte zur Seite.', ['Seitschritte ohne Band', 'Gleiche Bewegung ohne Widerstand.'], { g: 'band' }],

  ['climb', 'puls', 'Bergsteiger, langsam', 'Im Liegestütz abwechselnd ein Knie zur Brust ziehen.', ['Knieheben im Stehen', 'Abwechselnd die Knie bis zur Hüfte heben.']],
  ['box', 'puls', 'Schattenboxen', 'Lockere Schläge nach vorn, Füße in Bewegung.', ['Boxen im Stand', 'Füße bleiben stehen.']],

  ['dehn', 'cool', 'Hüftbeuger dehnen', 'Ein Knie am Boden, Hüfte sanft nach vorn schieben.', null, { s: 1 }],
  ['katze', 'cool', 'Katze und Kuh', 'Im Vierfüßlerstand den Rücken langsam rund machen und wieder durchhängen lassen.', null],
].map(([id, group, n, how, easy, o]) => ({ id, group, n, how, easy, gear: (o && o.g) || '', sides: !!(o && o.s) }));

const ROUND = ['beine', 'druecken', 'po', 'bauch', 'ruecken', 'puls'];
// 5 und 10 min brauchen nur vier Gruppen. Der Rücken wechselt sich mit dem Po ab.
const shortRound = turn => ['beine', 'druecken', turn % 2 ? 'ruecken' : 'po', 'bauch'];

// turn zählt die bisherigen Einheiten hoch, damit sich die Übungen abwechseln.
export function build(min, { gear = false, equip = {}, turn = 0 } = {}) {
  const pick = group => {
    const all = EX.filter(e => e.group === group);
    const withGear = gear ? all.filter(e => e.gear && equip[e.gear]) : [];
    const pool = withGear.length ? withGear : all.filter(e => !e.gear);
    // Po und Rücken kommen bei kurzen Einheiten nur jedes zweite Mal dran.
    const k = min < 20 && (group === 'po' || group === 'ruecken') ? turn >> 1 : turn;
    return pool[k % pool.length];
  };
  const round = (min < 20 ? shortRound(turn) : ROUND).map(pick);
  const rounds = { 5: 1, 10: 2, 20: 3 }[min];
  const out = [pick('warm')];
  for (let r = 0; r < rounds; r++) out.push(...round);
  if (min > 5) out.push(pick('cool'));
  return out;
}

// Zusätzlicher Verbrauch, grob: 5 MET über dem Ruheumsatz.
export const kcalFor = (min, kg) => Math.round(min * (kg || 75) * 5 / 60 / 5) * 5;

let ctx = null;
// Muss beim Antippen laufen, sonst bleibt der Ton auf dem iPhone stumm.
export function unlockSound() {
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!ctx && A) ctx = new A();
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch (e) { ctx = null; }
}
export function beep(freq = 880, len = 0.15) {
  try {
    if (!ctx || ctx.state !== 'running') return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + len);
  } catch (e) { /* ohne Ton geht es auch */ }
}

let lock = null, want = false;
export async function keepAwake(on) {
  want = on;
  try {
    if (on && !lock && navigator.wakeLock) {
      const l = await navigator.wakeLock.request('screen');
      if (!want || lock) { l.release().catch(() => {}); return; }
      lock = l;
      l.addEventListener('release', () => { if (lock === l) lock = null; });
    } else if (!on && lock) { const l = lock; lock = null; await l.release(); }
  } catch (e) { /* nicht unterstützt */ }
}
