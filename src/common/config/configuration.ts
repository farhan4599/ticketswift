interface AppConfig {
  port: number;
  database: {
    url: string | undefined;
  };
  redis: {
    host: string;
    port: number;
  };
  jwt: {
    secret: string;
    expiration: string;
  };
  rateLimit: {

    ttl: number;

    max: number;
  };
}

export default (): AppConfig => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret',
    expiration: process.env.JWT_EXPIRATION || '24h',
  },
  rateLimit: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
});
