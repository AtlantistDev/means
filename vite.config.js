import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    {
      name: 'custom-fetch-proxy',
      configureServer(server) {
        server.middlewares.use('/api/proxy', async (req, res) => {
          try {
            const target = req.headers['x-proxy-target'];
            const apiPath = req.headers['x-proxy-path'] || req.url;
            if (!target) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: 'Missing x-proxy-target header' }));
            }

            const url = `${target}${apiPath}`;
            
            // Reconstruct headers cleanly without any local/dev-server artifacts
            const fetchHeaders = {};
            const blocklist = ['host', 'origin', 'referer', 'x-proxy-target', 'x-proxy-path', 'connection', 'accept-encoding'];
            
            for (const [key, val] of Object.entries(req.headers)) {
              if (!blocklist.includes(key.toLowerCase())) {
                fetchHeaders[key] = val;
              }
            }
            
            // Add identifying headers for OpenRouter
            fetchHeaders['User-Agent'] = 'QBox.AI/1.0';

            // Collect request body if POST/PUT
            const chunks = [];
            req.on('data', chunk => chunks.push(chunk));
            req.on('end', async () => {
              const body = chunks.length ? Buffer.concat(chunks) : undefined;
              
              try {
                const response = await fetch(url, {
                  method: req.method,
                  headers: fetchHeaders,
                  body,
                });

                // Pipe back status and headers
                res.statusCode = response.status;
                response.headers.forEach((val, key) => {
                  if (key.toLowerCase() !== 'content-encoding') { // We decode it
                    res.setHeader(key, val);
                  }
                });

                if (response.body) {
                  // Wait for readable stream from node native Undici fetch
                  const reader = response.body.getReader();
                  const pump = async () => {
                     const { done, value } = await reader.read();
                     if (done) { res.end(); return; }
                     res.write(Buffer.from(value));
                     pump();
                  };
                  pump();
                } else {
                  res.end();
                }
              } catch (targetErr) {
                console.error('Fetch to target failed:', targetErr);
                res.statusCode = 502;
                res.end(JSON.stringify({ error: 'Upstream connection failed' }));
              }
            });
          } catch (e) {
            console.error('Proxy setup error:', e);
            res.statusCode = 500;
            res.end('Internal Server Error');
          }
        });
      }
    }
  ]
})
