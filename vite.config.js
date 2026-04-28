import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const dbPath = path.resolve(process.cwd(), 'qbox_auth.json');
function getDB() { try { if (!fs.existsSync(dbPath)) { const i={users:[],sessions:{},anonUsage:{}}; fs.writeFileSync(dbPath,JSON.stringify(i)); return i; } return JSON.parse(fs.readFileSync(dbPath,'utf8')); } catch(e){return {users:[],sessions:{},anonUsage:{}};} }
function saveDB(d) { try { fs.writeFileSync(dbPath, JSON.stringify(d, null, 2)); } catch(e){} }
function sanitize(s) { return typeof s === 'string' ? s.trim().replace(/[^a-zA-Z0-9_\-@\.]/g, '') : ''; }
export default defineConfig({
  plugins: [
    {
      name: 'custom-fetch-proxy',
      configureServer(server) {
        server.middlewares.use('/api', async (req, res, next) => {
          try {
            // Because we mount on /api, req.url strips the /api part.
            const url = req.url;
            
            // Provide Auth endpoints
            if (url.startsWith('/auth')) {
              let body = '';
              req.on('data', chunk => { body += chunk; });
              req.on('end', () => {
                try {
                  const data = body ? JSON.parse(body) : {};
                  const db = getDB();
                  
                  if (url === '/auth' && data.action === 'register') {
                    const u = sanitize(data.username);
                    const p = data.password ? crypto.createHash('sha256').update(data.password).digest('hex') : '';
                    if (!u || !p) { res.statusCode = 400; return res.end(JSON.stringify({ error: 'Invalid inputs' })); }
                    if (db.users.find(x => x.username === u)) { res.statusCode = 400; return res.end(JSON.stringify({ error: 'Username taken' })); }
                    db.users.push({ id: crypto.randomUUID(), username: u, passwordHash: p, createdAt: Date.now() });
                    saveDB(db);
                    return res.end(JSON.stringify({ success: true }));
                  }
                  
                  if (url === '/auth' && data.action === 'login') {
                    const u = sanitize(data.username);
                    const p = data.password ? crypto.createHash('sha256').update(data.password).digest('hex') : '';
                    const user = db.users.find(x => x.username === u && x.passwordHash === p);
                    if (!user) { res.statusCode = 401; return res.end(JSON.stringify({ error: 'Invalid credentials' })); }
                    const token = crypto.randomUUID();
                    db.sessions[token] = user.id;
                    saveDB(db);
                    return res.end(JSON.stringify({ success: true, token, username: user.username }));
                  }
                  
                  if (url === '/auth' && data.action === 'status') {
                    const token = req.headers['x-internal-token'];
                    let user = null;
                    if (token && db.sessions[token]) {
                      const u = db.users.find(x => x.id === db.sessions[token]);
                      if (u) user = { username: u.username };
                    }
                    return res.end(JSON.stringify({ user }));
                  }
                  
                  res.statusCode = 404; res.end('Not found');
                } catch(e) {
                  res.statusCode = 500; res.end('Auth Error');
                }
              });
              return;
            } else if (!url.startsWith('/proxy')) {
              return next();
            }

            const target = req.headers['x-proxy-target'];
            const apiPath = req.headers['x-proxy-path'] || url;
            if (!target) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: 'Missing x-proxy-target header' }));
            }

            // Usage Limit Enforcement
            const token = req.headers['x-internal-token'];
            const db = getDB();
            
            let isLogged = false;
            if (token && db.sessions[token]) isLogged = true;

            if (!isLogged) {
              // Track by anon token or IP. Since req.socket.remoteAddress might be localhost in dev, let's use an anon-id passed by client.
              const anonId = sanitize(req.headers['x-anon-id'] || req.socket.remoteAddress);
              db.anonUsage[anonId] = (db.anonUsage[anonId] || 0) + 1;
              if (db.anonUsage[anonId] > 3) {
                res.statusCode = 402; // Payment Required / Limit Exceeded
                return res.end(JSON.stringify({ error: 'Usage limit reached. Please login or register to continue.' }));
              }
              saveDB(db);
            }

            const apiUrl = `${target}${apiPath}`;
            
            // Reconstruct headers cleanly without any local/dev-server artifacts
            const fetchHeaders = {};
            const blocklist = ['host', 'origin', 'referer', 'x-proxy-target', 'x-proxy-path', 'connection', 'accept-encoding', 'x-internal-token', 'x-anon-id'];
            
            for (const [key, val] of Object.entries(req.headers)) {
              if (!blocklist.includes(key.toLowerCase())) {
                fetchHeaders[key] = val;
              }
            }
            
            // IDENTIFICATION
            // (Standard headers used)

            // Collect request body with timeout
            const getBody = () => new Promise((resolve, reject) => {
              const timer = setTimeout(() => reject(new Error('Body collection timeout')), 20000);
              const chunks = [];
              req.on('data', chunk => chunks.push(chunk));
              req.on('end', () => { clearTimeout(timer); resolve(Buffer.concat(chunks)); });
              req.on('error', (e) => { clearTimeout(timer); reject(e); });
            });

            getBody().then(async (body) => {
              try {
                if (body && body.length > 0) fetchHeaders['Content-Length'] = body.length.toString();
                const response = await fetch(apiUrl, {
                  method: req.method,
                  headers: fetchHeaders,
                  body: body && body.length > 0 ? body : undefined,
                  keepalive: true,
                });

                // Pipe back status and headers
                res.statusCode = response.statusCode || response.status;
                response.headers.forEach((val, key) => {
                  if (key.toLowerCase() !== 'content-encoding') res.setHeader(key, val);
                });

                if (response.body) {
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
                res.end(JSON.stringify({ error: 'Upstream connection failed: ' + targetErr.message }));
              }
            }).catch(err => {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Request body collection failed' }));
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
});
