// Barcodes: Erkennung über die BarcodeDetector-API (Android/Chrome), Produktdaten über Open Food Facts.
export async function lookupBarcode(ean) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(ean)}.json?fields=product_name,product_name_de,brands,nutriments,serving_quantity,quantity`);
  if (!r.ok && r.status !== 404) throw new Error('off ' + r.status);
  const j = await r.json();
  if (!j || j.status !== 1 || !j.product) return null;
  const p = j.product, n = p.nutriments || {};
  const v = k => { const x = +n[k + '_100g']; return isFinite(x) ? x : 0; };
  let k = v('energy-kcal');
  if (!k && v('energy')) k = v('energy') / 4.184;
  return {
    ean, n: p.product_name_de || p.product_name || 'Unbekanntes Produkt', b: p.brands || '', qty: p.quantity || '',
    k: Math.round(k), p: Math.round(v('proteins') * 10) / 10, c: Math.round(v('carbohydrates') * 10) / 10, f: Math.round(v('fat') * 10) / 10,
    portion: Math.round(+p.serving_quantity) || 100,
  };
}
const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];
export function hasDetector() { return 'BarcodeDetector' in window; }
let det;
export async function detect(src) {
  if (!hasDetector()) return null;
  det = det || new window.BarcodeDetector({ formats: FORMATS });
  const r = await det.detect(src);
  return r && r[0] ? r[0].rawValue : null;
}
