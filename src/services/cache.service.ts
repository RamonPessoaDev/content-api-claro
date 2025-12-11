import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient, RedisClientType } from "redis";

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private redisClient: RedisClientType | null = null;
  private readonly ttl: number;

  constructor(private configService: ConfigService) {
    this.ttl = this.configService.get<number>("CACHE_TTL_MS", 300000);
    this.initializeRedis();
  }

  private async initializeRedis(): Promise<void> {
    try {
      const redisHost = this.configService.get<string>(
        "REDIS_HOST",
        "localhost"
      );
      const redisPort = this.configService.get<number>("REDIS_PORT", 6379);
      const redisPassword = this.configService.get<string>(
        "REDIS_PASSWORD",
        ""
      );

      this.redisClient = createClient({
        socket: {
          host: redisHost,
          port: redisPort
        },
        password: redisPassword || undefined
      }) as RedisClientType;

      this.redisClient.on("error", (err) => {
        this.logger.error("Redis Client Error", err);
      });

      this.redisClient.on("connect", () => {
        this.logger.log("Redis Client Connected");
      });

      await this.redisClient.connect();
    } catch (error) {
      this.logger.error("Failed to initialize Redis", error);
      this.redisClient = null;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.redisClient?.isOpen) {
        this.logger.warn("Redis client not available");
        return null;
      }

      const value = await this.redisClient.get(key);
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      this.logger.error(`Error getting key ${key}`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      if (!this.redisClient?.isOpen) {
        this.logger.warn("Redis client not available");
        return;
      }

      const ttlMs = ttl || this.ttl;
      const stringValue = JSON.stringify(value);
      await this.redisClient.set(key, stringValue, {
        PX: ttlMs
      });
    } catch (error) {
      this.logger.error(`Error setting key ${key}`, error);
    }
  }

  async delete(key: string): Promise<void> {
    try {
      if (!this.redisClient?.isOpen) {
        this.logger.warn("Redis client not available");
        return;
      }

      await this.redisClient.del(key);
    } catch (error) {
      this.logger.error(`Error deleting key ${key}`, error);
    }
  }

  async clear(): Promise<void> {
    try {
      if (!this.redisClient?.isOpen) {
        this.logger.warn("Redis client not available");
        return;
      }

      await this.redisClient.flushDb();
    } catch (error) {
      this.logger.error("Error clearing cache", error);
    }
  }

  getTTL(): number {
    return this.ttl;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.redisClient?.isOpen) {
      await this.redisClient.quit();
    }
  }
}
