const MAX_CHECKS_PER_HOUR = 10;

export class RateLimiter {
  constructor(private kv: KVNamespace) {}

  async check(ip: string): Promise<{ allowed: boolean; remaining: number }> {
    const hour = Math.floor(Date.now() / 3600000);
    const key = `ratelimit:${ip}:${hour}`;

    const current = parseInt((await this.kv.get(key)) ?? "0", 10);

    if (current >= MAX_CHECKS_PER_HOUR) {
      return { allowed: false, remaining: 0 };
    }

    await this.kv.put(key, String(current + 1), { expirationTtl: 3600 });
    return { allowed: true, remaining: MAX_CHECKS_PER_HOUR - current - 1 };
  }
}
