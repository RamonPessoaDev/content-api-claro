import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './controllers/health.controller';
import { ContentController } from './controllers/content.controller';
import { AggregationService } from './services/aggregation.service';
import { CacheService } from './services/cache.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
  ],
  controllers: [HealthController, ContentController],
  providers: [AggregationService, CacheService],
})
export class AppModule {}

