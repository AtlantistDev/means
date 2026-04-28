import { getDB, saveDB, sanitize } from './db.js';
import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action, username, password } = req.body || {};
  const db = getDB();

  try {
    if (action === 'register') {
      const u = sanitize(username);
      const p = password ? crypto.createHash('sha256').update(password).digest('hex') : '';
      if (!u || !p) return res.status(400).json({ error: 'Invalid inputs' });
      if (db.users.find(x => x.username === u)) return res.status(400).json({ error: 'Username taken' });
      
      db.users.push({ id: crypto.randomUUID(), username: u, passwordHash: p, createdAt: Date.now() });
      saveDB(db);
      return res.status(200).json({ success: true });
    }
    
    if (action === 'login') {
      const u = sanitize(username);
      const p = password ? crypto.createHash('sha256').update(password).digest('hex') : '';
      const user = db.users.find(x => x.username === u && x.passwordHash === p);
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      
      const token = crypto.randomUUID();
      db.sessions[token] = user.id;
      saveDB(db);
      return res.status(200).json({ success: true, token, username: user.username });
    }

    if (action === 'status') {
      const token = req.headers['x-internal-token'];
      let user = null;
      if (token && db.sessions[token]) {
        const u = db.users.find(x => x.id === db.sessions[token]);
        if (u) user = { username: u.username };
      }
      return res.status(200).json({ user });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (e) {
    return res.status(500).json({ error: 'Auth server error' });
  }
}
