import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthDTO } from '../domain/dtos/page.dto';

@ApiTags('Health')
@Controller()
export class HealthController {
  @Get('healthz')
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy', type: HealthDTO })
  getHealth(): HealthDTO {
    return { status: 'ok' };
  }
}

