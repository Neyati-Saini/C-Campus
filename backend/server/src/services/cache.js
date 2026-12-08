import { createClient } from 'redis';
let client;
let warned = false;
export async function connectCache() {
  // Redis is an optional add-on. It is disabled unless explicitly enabled.
  if (process.env.REDIS_ENABLED !== 'true' || !process.env.REDIS_URL) {
    console.log('Redis cache disabled; using the database directly.');
    return null;
  }
  client = createClient({
    url: process.env.REDIS_URL,
    socket: { reconnectStrategy: false, connectTimeout: 2500 }
  });
  client.on('error', err => {
    if (!warned) {
      warned = true;
      console.warn(`Redis unavailable (${err.code || err.message}); caching is disabled for this run.`);
    }
  });
  try {
    await client.connect();
    console.log('Redis cache connected');
    return client;
  } catch (error) {
    console.warn(`Redis unavailable (${error.code || error.message}); continuing without cache.`);
    try { client.destroy(); } catch {}
    client = null;
    return null;
  }
}
export async function cacheGet(key) { if (!client?.isReady) return null; try { const v = await client.get(key); return v ? JSON.parse(v) : null; } catch { return null; } }
export async function cacheSet(key, value, seconds = 60) { if (!client?.isReady) return; try { await client.set(key, JSON.stringify(value), { EX: seconds }); } catch {} }
export async function cacheDeletePattern(prefix) { if (!client?.isReady) return; try { for await (const key of client.scanIterator({ MATCH: `${prefix}*`, COUNT: 100 })) await client.del(key); } catch {} }
