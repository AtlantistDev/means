import fs from 'fs';
import path from 'path';

// For Vercel/Serverless we might use /tmp, for local we use process.cwd()
const isVercel = process.env.VERCEL || process.env.NODE_ENV === 'production';
const dbPath = isVercel ? '/tmp/qbox_auth.json' : path.resolve(process.cwd(), 'qbox_auth.json');

export function getDB() {
  try {
    if (!fs.existsSync(dbPath)) {
      const initDb = { users: [], sessions: {}, anonUsage: {} };
      fs.writeFileSync(dbPath, JSON.stringify(initDb));
      return initDb;
    }
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    console.error('DB Read Error:', e);
    return { users: [], sessions: {}, anonUsage: {} };
  }
}

export function saveDB(data) {
  try {
    // Avoid path traversal or injection by just writing the strict object
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('DB Write Error:', e);
  }
}

// Utility to safely sanitize user inputs (Prevent NoSQL/JSON/Template injections)
export function sanitize(input) {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/[^a-zA-Z0-9_\-@\.]/g, '');
}
