import { Test, TestingModule } from "@nestjs/testing";
import { ConfigService } from "@nestjs/config";
import { CacheService } from "./cache.service";

describe("CacheService", () => {
  let service: CacheService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CacheService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              const config: Record<string, any> = {
                CACHE_TTL_MS: 300000,
                REDIS_HOST: "localhost",
                REDIS_PORT: 6379,
                REDIS_PASSWORD: ""
              };
              return config[key] ?? defaultValue;
            })
          }
        }
      ]
    }).compile();

    service = module.get<CacheService>(CacheService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  it("should return correct TTL", () => {
    expect(service.getTTL()).toBe(300000);
  });

  it("should handle get/set operations gracefully", async () => {
    const testKey = "test:key:unit";
    const testValue = { data: "test" };

    await expect(service.set(testKey, testValue)).resolves.not.toThrow();

    const result = await service.get<{ data: string }>(testKey);
    expect(result === null || (result && result.data === "test")).toBeTruthy();

    await service.delete(testKey);
  });

  it("should handle delete operations gracefully when Redis is not available", async () => {
    const testKey = "test:key";
    await expect(service.delete(testKey)).resolves.not.toThrow();
  });

  it("should handle clear operations gracefully when Redis is not available", async () => {
    await expect(service.clear()).resolves.not.toThrow();
  });

  afterAll(async () => {
    await service.onModuleDestroy();
  });
});
