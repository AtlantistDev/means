export default async function handler(req, res) {
  try {
    const target = req.headers['x-proxy-target'];
    const apiPath = req.headers['x-proxy-path'] || req.url;
    if (!target) {
      return res.status(400).json({ error: 'Missing x-proxy-target header' });
    }

    const url = `${target}${apiPath}`;
    
    // Hapus header bawaan Vercel/Browser yang bisa ke-detect Cloudflare
    const fetchHeaders = {};
    const blocklist = ['host', 'origin', 'referer', 'x-proxy-target', 'x-proxy-path', 'connection', 'accept-encoding', 'x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'x-vercel-id', 'x-vercel-ip-country', 'x-vercel-ip-timezone'];
    
    for (const [key, val] of Object.entries(req.headers)) {
      if (!blocklist.includes(key.toLowerCase())) {
        fetchHeaders[key] = val;
      }
    }
    
    // Ganti jadi header identitas kita (Anti-Cloudflare Browser Ban)
    fetchHeaders['User-Agent'] = 'QBox.AI/1.0';
    fetchHeaders['Accept'] = '*/*';

    let body;
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
      body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }
    
    const response = await fetch(url, {
      method: req.method,
      headers: fetchHeaders,
      body,
    });

    res.status(response.status);
    response.headers.forEach((val, key) => {
      if (key.toLowerCase() !== 'content-encoding') { 
        res.setHeader(key, val);
      }
    });

    if (response.body) {
      // Vercel / Node fetch readable stream
      const reader = response.body.getReader();
      const pump = async () => {
          const { done, value } = await reader.read();
          if (done) { res.end(); return; }
          res.write(value); // Vercel res.write handles typedarrays naturally
          pump();
      };
      await pump();
    } else {
      res.end();
    }

  } catch (targetErr) {
    console.error('Fetch to target failed:', targetErr);
    res.status(502).json({ error: 'Upstream connection failed' });
  }
}
