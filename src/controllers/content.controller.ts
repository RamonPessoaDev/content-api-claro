import {
  Controller,
  Get,
  Param,
  Query,
  BadRequestException,
  Logger
} from "@nestjs/common";
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags
} from "@nestjs/swagger";
import { AggregationService } from "../services/aggregation.service";
import { CacheService } from "../services/cache.service";
import { PageDTO } from "../domain/dtos/page.dto";

@ApiTags("Content")
@Controller("content")
export class ContentController {
  private readonly logger = new Logger(ContentController.name);

  constructor(
    private readonly aggregationService: AggregationService,
    private readonly cacheService: CacheService
  ) {}

  @Get("page/:slug")
  @ApiOperation({
    summary: "Get page content by slug with aggregated relationships"
  })
  @ApiParam({ name: "slug", description: "Page slug", example: "home" })
  @ApiQuery({
    name: "fields",
    description: "Comma-separated list of fields to project",
    required: false,
    example: "title,images"
  })
  @ApiQuery({
    name: "fresh",
    description: "Bypass cache and fetch fresh data",
    required: false,
    type: Boolean
  })
  @ApiResponse({
    status: 200,
    description: "Page content with resolved relationships",
    type: PageDTO
  })
  @ApiResponse({ status: 404, description: "Page not found" })
  @ApiResponse({ status: 400, description: "Invalid fields parameter" })
  async getPageBySlug(
    @Param("slug") slug: string,
    @Query("fields") fields?: string,
    @Query("fresh") fresh?: string
  ): Promise<PageDTO> {
    let fieldsList: string[] = [];
    if (fields) {
      try {
        fieldsList = this.aggregationService.validateFields(fields);
      } catch (error) {
        throw new BadRequestException((error as Error).message);
      }
    }

    const fieldsKey = fieldsList.length > 0 ? fieldsList.join(",") : "all";
    const cacheKey = `page:${slug}:${fieldsKey}`;

    const shouldBypassCache = fresh === "true";

    if (!shouldBypassCache) {
      const cachedData = await this.cacheService.get<PageDTO>(cacheKey);
      if (cachedData) {
        this.logger.log(`Cache hit for key: ${cacheKey}`);
        return {
          ...cachedData,
          meta: {
            ...cachedData.meta,
            cached: true,
            cache_key: cacheKey
          }
        };
      }
    }

    this.logger.log(`Cache miss for key: ${cacheKey}, fetching fresh data`);
    const pageData = this.aggregationService.getPageBySlug(
      slug,
      fieldsList.length > 0 ? fieldsList : undefined
    );

    const ttl = this.cacheService.getTTL();
    pageData.meta = {
      cached: false,
      cache_key: cacheKey,
      ttl_ms: ttl
    };

    if (!shouldBypassCache) {
      await this.cacheService.set(cacheKey, pageData, ttl);
    }

    return pageData;
  }
}
