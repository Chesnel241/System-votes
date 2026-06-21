import { Redis as UpstashRedis } from '@upstash/redis';
import { createClient, RedisClientType } from 'redis';

export type VoteOption = { id: string; label: string; count: number };
export type Vote = { id: string; title: string; options: VoteOption[]; createdAt: string; active: boolean };

type Store = { get(key: string): Promise<string | null>; set(key: string, value: string): Promise<void>; del(key: string): Promise<void> };

let redisClient: RedisClientType | null = null;
const memory = new Map<string, string>();

function makeStore(): Store {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    const redis = new UpstashRedis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN });
    return {
      get: async (key) => {
        const value = await redis.get<string>(key);
        return value ? JSON.stringify(value).replace(/^"|"$/g, '') : null;
      },
      set: async (key, value) => { await redis.set(key, value); },
      del: async (key) => { await redis.del(key); }
    };
  }

  const url = process.env.REDIS_URL || process.env.KV_URL;
  if (url) {
    return {
      get: async (key) => {
        if (!redisClient) {
          redisClient = createClient({ url }) as RedisClientType;
          redisClient.on('error', (err) => console.error('Redis error', err));
          await redisClient.connect();
        }
        return await redisClient.get(key);
      },
      set: async (key, value) => {
        if (!redisClient) {
          redisClient = createClient({ url }) as RedisClientType;
          redisClient.on('error', (err) => console.error('Redis error', err));
          await redisClient.connect();
        }
        await redisClient.set(key, value);
      },
      del: async (key) => {
        if (!redisClient) {
          redisClient = createClient({ url }) as RedisClientType;
          redisClient.on('error', (err) => console.error('Redis error', err));
          await redisClient.connect();
        }
        await redisClient.del(key);
      }
    };
  }

  return { get: async (k) => memory.get(k) ?? null, set: async (k, v) => { memory.set(k, v); }, del: async (k) => { memory.delete(k); } };
}

const store = makeStore();
const key = (id: string) => `live-vote:${id}`;

export async function getVote(id: string): Promise<Vote | null> {
  const raw = await store.get(key(id));
  if (!raw) return null;
  try { return JSON.parse(raw) as Vote; } catch { return null; }
}

export async function saveVote(vote: Vote): Promise<void> { await store.set(key(vote.id), JSON.stringify(vote)); }
export async function deleteVote(id: string): Promise<void> { await store.del(key(id)); }
export function uid(prefix = ''): string { return `${prefix}${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`; }
