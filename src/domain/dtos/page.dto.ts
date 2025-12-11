import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ArticleDTO {
  @ApiProperty({ description: 'UUID do artigo' })
  uuid: string;

  @ApiProperty({ description: 'Slug do artigo' })
  slug: string;

  @ApiPropertyOptional({ description: 'Título do artigo' })
  title?: string;

  @ApiPropertyOptional({ description: 'Corpo do artigo' })
  body?: string;

  @ApiPropertyOptional({ description: 'Imagem do artigo' })
  image?: string;
}

export class HeroDTO {
  @ApiPropertyOptional({ description: 'Título do hero' })
  title?: string;

  @ApiPropertyOptional({ description: 'Subtítulo do hero' })
  subtitle?: string;

  @ApiPropertyOptional({ description: 'Imagem do hero' })
  image?: string;
}

export class SectionDTO {
  @ApiProperty({ description: 'Tipo de seção' })
  type: string;

  @ApiPropertyOptional({ description: 'Título da seção' })
  title?: string;

  @ApiPropertyOptional({ description: 'Headline da seção' })
  headline?: string;

  @ApiPropertyOptional({ description: 'Artigos relacionados', type: [ArticleDTO] })
  articles?: ArticleDTO[];

  @ApiPropertyOptional({ description: 'Items da seção', type: [String] })
  items?: string[];
}

export class MetaDTO {
  @ApiProperty({ description: 'Indica se o resultado veio do cache' })
  cached: boolean;

  @ApiProperty({ description: 'Chave de cache utilizada' })
  cache_key: string;

  @ApiProperty({ description: 'TTL do cache em milissegundos' })
  ttl_ms: number;
}

export class PageDTO {
  @ApiProperty({ description: 'Slug da página' })
  slug: string;

  @ApiPropertyOptional({ description: 'Título da página' })
  title?: string;

  @ApiPropertyOptional({ description: 'Hero da página', type: HeroDTO })
  hero?: HeroDTO;

  @ApiPropertyOptional({ description: 'Seções da página', type: [SectionDTO] })
  sections?: SectionDTO[];

  @ApiProperty({ description: 'Metadados da resposta', type: MetaDTO })
  meta: MetaDTO;
}

export class HealthDTO {
  @ApiProperty({ description: 'Status da aplicação', example: 'ok' })
  status: string;
}

