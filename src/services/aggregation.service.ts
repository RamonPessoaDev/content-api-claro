import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import {
  Story,
  StoryblokMock,
  BodyComponent
} from "../domain/models/storyblok-mock-types";
import {
  PageDTO,
  ArticleDTO,
  SectionDTO,
  HeroDTO
} from "../domain/dtos/page.dto";
import * as mockData from "../fixtures/storyblok.json";

@Injectable()
export class AggregationService {
  private readonly logger = new Logger(AggregationService.name);
  private readonly stories: Story[];
  private readonly storiesBySlug: Map<string, Story>;
  private readonly storiesByUuid: Map<string, Story>;

  constructor() {
    const data = mockData as StoryblokMock;
    this.stories = data.stories;

    this.storiesBySlug = new Map(
      this.stories.map((story) => [story.slug, story])
    );
    this.storiesByUuid = new Map(
      this.stories.map((story) => [story.uuid, story])
    );

    this.logger.log(`Loaded ${this.stories.length} stories from mock data`);
  }

  getPageBySlug(slug: string, fields?: string[]): PageDTO {
    const story = this.storiesBySlug.get(slug);

    if (!story) {
      throw new NotFoundException(`Page with slug "${slug}" not found`);
    }

    if (story.content.component !== "page") {
      throw new NotFoundException(`Story "${slug}" is not a page`);
    }

    const pageDto: PageDTO = {
      slug: story.slug,
      title: story.name,
      meta: {
        cached: false,
        cache_key: "",
        ttl_ms: 0
      }
    };

    if (story.content.hero) {
      pageDto.hero = this.mapHero(story.content.hero);
    }

    if (story.content.body && Array.isArray(story.content.body)) {
      pageDto.sections = this.mapSections(story.content.body);
    }

    if (fields && fields.length > 0) {
      return this.applyFieldsProjection(pageDto, fields);
    }

    return pageDto;
  }

  private mapHero(hero: any): HeroDTO {
    return {
      title: hero.title,
      subtitle: hero.subtitle,
      image: hero.image
    };
  }

  private mapSections(body: BodyComponent[]): SectionDTO[] {
    return body.map((component) => {
      const section: SectionDTO = {
        type: component.component
      };

      if (component.headline) {
        section.headline = component.headline;
      }

      if (component.title) {
        section.title = component.title;
      }

      if (component.items) {
        section.items = component.items;
      }

      if (component.articles && Array.isArray(component.articles)) {
        section.articles = this.resolveArticles(component.articles);
      }

      return section;
    });
  }

  private resolveArticles(articleUuids: string[]): ArticleDTO[] {
    return articleUuids
      .map((uuid) => {
        const story = this.storiesByUuid.get(uuid);
        if (!story) {
          this.logger.warn(`Article with UUID ${uuid} not found`);
          return null;
        }

        const article: ArticleDTO = {
          uuid: story.uuid,
          slug: story.slug,
          title: story.content.title || story.name,
          body:
            typeof story.content.body === "string"
              ? story.content.body
              : undefined,
          image: story.content.image
        };
        return article;
      })
      .filter((article): article is ArticleDTO => article !== null);
  }

  private applyFieldsProjection(pageDto: PageDTO, fields: string[]): PageDTO {
    const projected: any = {
      slug: pageDto.slug,
      meta: pageDto.meta
    };

    const fieldSet = new Set(fields);

    if (fieldSet.has("title") && pageDto.title) {
      projected.title = pageDto.title;
    }

    if (pageDto.hero) {
      const projectedHero: any = {};
      let hasHeroFields = false;

      if (fieldSet.has("title") && pageDto.hero.title) {
        projectedHero.title = pageDto.hero.title;
        hasHeroFields = true;
      }
      if (fieldSet.has("subtitle") && pageDto.hero.subtitle) {
        projectedHero.subtitle = pageDto.hero.subtitle;
        hasHeroFields = true;
      }
      if (fieldSet.has("images") && pageDto.hero.image) {
        projectedHero.image = pageDto.hero.image;
        hasHeroFields = true;
      }

      if (hasHeroFields) {
        projected.hero = projectedHero;
      }
    }

    if (pageDto.sections) {
      projected.sections = pageDto.sections.map((section) => {
        const projectedSection: any = {
          type: section.type
        };

        if (fieldSet.has("title") && section.title) {
          projectedSection.title = section.title;
        }

        if (section.headline) {
          projectedSection.headline = section.headline;
        }

        if (section.items && fieldSet.has("items")) {
          projectedSection.items = section.items;
        }

        if (section.articles) {
          projectedSection.articles = section.articles.map((article) => {
            const projectedArticle: any = {
              uuid: article.uuid,
              slug: article.slug
            };

            if (fieldSet.has("title") && article.title) {
              projectedArticle.title = article.title;
            }
            if (fieldSet.has("body") && article.body) {
              projectedArticle.body = article.body;
            }
            if (fieldSet.has("images") && article.image) {
              projectedArticle.image = article.image;
            }

            return projectedArticle;
          });
        }

        return projectedSection;
      });
    }

    return projected as PageDTO;
  }

  validateFields(fields: string): string[] {
    if (!fields) {
      return [];
    }

    const validFields = ["title", "body", "images", "subtitle", "items"];
    const requestedFields = fields.split(",").map((f) => f.trim());

    const invalidFields = requestedFields.filter(
      (f) => !validFields.includes(f)
    );
    if (invalidFields.length > 0) {
      throw new Error(`Invalid fields: ${invalidFields.join(", ")}`);
    }

    return requestedFields;
  }
}
