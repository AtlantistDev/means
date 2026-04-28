import { getDB, saveDB, sanitize } from './db.js';

export default async function handler(req, res) {
  try {
    const target = req.headers['x-proxy-target'];
    const apiPath = req.headers['x-proxy-path'] || req.url;
    if (!target) return res.status(400).json({ error: 'Missing x-proxy-target header' });
    const url = `${target}${apiPath}`;
    
    // Auth & Usage Limit Enforcement
    const token = req.headers['x-internal-token'];
    const db = getDB();
    let isLogged = (token && db.sessions[token]);

    if (!isLogged) {
      const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress;
      const anonId = sanitize(req.headers['x-anon-id'] || ip);
      db.anonUsage[anonId] = (db.anonUsage[anonId] || 0) + 1;
      if (db.anonUsage[anonId] > 3) return res.status(402).json({ error: 'Usage limit reached' });
      saveDB(db);
    }
    
    const fetchHeaders = {};
    const blocklist = ['host', 'origin', 'referer', 'x-proxy-target', 'x-proxy-path', 'connection', 'accept-encoding', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-vercel-id', 'x-vercel-ip-country', 'x-vercel-ip-timezone', 'x-internal-token', 'x-anon-id'];
    for (const [key, val] of Object.entries(req.headers)) {
      if (!blocklist.includes(key.toLowerCase())) fetchHeaders[key] = val;
    }
    fetchHeaders['Accept'] = '*/*';

    const getBody = () => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Proxy Timeout')), 25000);
      const chunks = [];
      req.on('data', chunk => chunks.push(chunk));
      req.on('end', () => { clearTimeout(timer); resolve(Buffer.concat(chunks)); });
      req.on('error', (e) => { clearTimeout(timer); reject(e); });
    });

    const bodyData = (req.method !== 'GET' && req.method !== 'HEAD') ? await getBody() : null;
    if (bodyData && bodyData.length > 0) fetchHeaders['Content-Length'] = bodyData.length.toString();

    const response = await fetch(url, {
      method: req.method,
      headers: fetchHeaders,
      body: bodyData && bodyData.length > 0 ? bodyData : undefined,
      keepalive: true,
    });

    res.status(response.status);
    response.headers.forEach((v, k) => { if (k.toLowerCase() !== 'content-encoding') res.setHeader(k, v); });

    if (response.body) {
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    }
    res.end();
  } catch (err) {
    console.error('Proxy Error:', err);
    if (!res.headersSent) res.status(502).json({ error: 'Upstream connection failed: ' + err.message });
  }
}
