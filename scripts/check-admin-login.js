// Simple script to test admin login against Supabase Auth REST endpoint
// Usage: node scripts/check-admin-login.js

const fs = require('fs');
const path = require('path');
const fetch = global.fetch || require('node-fetch');

function loadEnv(file) {
  const p = path.resolve(file);
  if (!fs.existsSync(p)) return {};
  const content = fs.readFileSync(p, 'utf8');
  const lines = content.split(/\r?\n/);
  const env = {};
  for (const l of lines) {
    const m = l.match(/^\s*([A-Za-z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

(async function main(){
  const env = Object.assign({}, process.env, loadEnv('.env.local'));
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment or .env.local');
    process.exit(2);
  }

  const email = 'admin@autopieces.local';
  const password = 'Admin123!';

  const endpoint = `${url.replace(/\/$/, '')}/auth/v1/token?grant_type=password`;
  console.log('POST', endpoint);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${anon}`
      },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    console.log('Status:', res.status);
    console.log(JSON.stringify(data, null, 2));
    if (res.ok && data.access_token) {
      console.log('\nLogin successful — admin access_token received');
      process.exit(0);
    } else {
      console.error('\nLogin failed — please ensure migration applied and credentials are correct');
      process.exit(3);
    }
  } catch (err) {
    console.error('Request failed:', err.message);
    process.exit(4);
  }
})();
