// KI-Anbindung: ruft Claude direkt vom Handy aus auf, mit deinem eigenen API-Schlüssel.
// Der Schlüssel bleibt lokal auf dem Gerät gespeichert.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-opus-5-5';

const blobToB64 = b => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(',')[1]);
  r.onerror = () => rej(r.error);
  r.readAsDataURL(b);
});

export function makeAI(apiKey) {
  if (!apiKey) return null;
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2 });
  return {
    // Fragt Claude und bekommt ein JSON-Objekt nach `schema` zurück.
    async json(prompt, { images = [], schema, web = false, effort = 'low', maxTokens = 4000 } = {}) {
      const content = [];
      for (const b of images) content.push({ type: 'image', source: { type: 'base64', media_type: b.type || 'image/jpeg', data: await blobToB64(b) } });
      content.push({ type: 'text', text: prompt });
      const messages = [{ role: 'user', content }];
      const params = {
        model: MODEL, max_tokens: maxTokens, messages,
        output_config: { effort, format: { type: 'json_schema', schema } },
      };
      if (web) params.tools = [{ type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 3 }];
      let msg;
      for (let i = 0; i < 4; i++) {
        msg = await client.messages.create(params);
        if (msg.stop_reason !== 'pause_turn') break;
        messages.push({ role: 'assistant', content: msg.content });
      }
      if (msg.stop_reason === 'refusal') throw Object.assign(new Error('refusal'), { code: 'refusal' });
      const texts = msg.content.filter(b => b.type === 'text');
      const t = texts.length ? texts[texts.length - 1].text : '';
      return JSON.parse(t);
    },
    async ping() {
      await client.messages.create({ model: MODEL, max_tokens: 16, messages: [{ role: 'user', content: 'Antworte nur mit ok.' }] });
      return true;
    },
  };
}

export function aiError(e) {
  const s = e && e.status;
  if (s === 401) return 'API-Schlüssel ungültig. Prüf ihn in den Einstellungen.';
  if (s === 429) return 'Zu viele Anfragen oder Guthaben leer. Später nochmal.';
  if (s === 529 || s === 503) return 'Claude ist gerade überlastet. Gleich nochmal versuchen.';
  if (e && e.code === 'refusal') return 'Die KI wollte das nicht beantworten.';
  if (e instanceof TypeError || (e && /fetch|network/i.test(e.message || ''))) return 'Keine Verbindung zur KI. Bist du online?';
  return 'KI gerade nicht möglich.';
}
