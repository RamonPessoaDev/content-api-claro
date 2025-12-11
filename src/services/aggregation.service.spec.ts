import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AggregationService } from './aggregation.service';

describe('AggregationService', () => {
  let service: AggregationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AggregationService],
    }).compile();

    service = module.get<AggregationService>(AggregationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPageBySlug', () => {
    it('should return page data for valid slug', () => {
      const result = service.getPageBySlug('home');
      
      expect(result).toBeDefined();
      expect(result.slug).toBe('home');
      expect(result.title).toBe('Página Inicial');
      expect(result.hero).toBeDefined();
      expect(result.hero?.title).toBe('Bem-vindo à Plataforma');
      expect(result.sections).toBeDefined();
      expect(result.sections?.length).toBeGreaterThan(0);
    });

    it('should throw NotFoundException for invalid slug', () => {
      expect(() => service.getPageBySlug('nonexistent')).toThrow(NotFoundException);
    });

    it('should resolve article relationships', () => {
      const result = service.getPageBySlug('home');
      
      const featuredSection = result.sections?.find(
        (section) => section.type === 'featured_articles',
      );
      
      expect(featuredSection).toBeDefined();
      expect(featuredSection?.articles).toBeDefined();
      expect(featuredSection?.articles?.length).toBe(2);
      
      const firstArticle = featuredSection?.articles?.[0];
      expect(firstArticle?.uuid).toBe('a1a1a1a1-aaaa-bbbb-cccc-111111111111');
      expect(firstArticle?.slug).toBe('article-1');
      expect(firstArticle?.title).toBe('Artigo 1');
    });

    it('should apply fields projection correctly', () => {
      const result = service.getPageBySlug('home', ['title', 'images']);
      
      expect(result.slug).toBe('home');
      expect(result.title).toBe('Página Inicial');
      expect(result.hero?.title).toBe('Bem-vindo à Plataforma');
      expect(result.hero?.image).toBe('/img/hero-home.jpg');
      expect(result.hero?.subtitle).toBeUndefined();
      
      const featuredSection = result.sections?.find(
        (section) => section.type === 'featured_articles',
      );
      
      const firstArticle = featuredSection?.articles?.[0];
      expect(firstArticle?.title).toBe('Artigo 1');
      expect(firstArticle?.image).toBe('/img/article1.jpg');
      expect(firstArticle?.body).toBeUndefined();
    });

    it('should include grid section with items', () => {
      const result = service.getPageBySlug('home');
      
      const gridSection = result.sections?.find((section) => section.type === 'grid');
      
      expect(gridSection).toBeDefined();
      expect(gridSection?.title).toBe('Serviços');
      expect(gridSection?.items).toEqual(['Serviço A', 'Serviço B', 'Serviço C']);
    });
  });

  describe('validateFields', () => {
    it('should return empty array for empty string', () => {
      expect(service.validateFields('')).toEqual([]);
    });

    it('should return array of valid fields', () => {
      const result = service.validateFields('title,images,body');
      expect(result).toEqual(['title', 'images', 'body']);
    });

    it('should throw error for invalid fields', () => {
      expect(() => service.validateFields('invalid,field')).toThrow();
    });

    it('should handle mixed valid and invalid fields', () => {
      expect(() => service.validateFields('title,invalid')).toThrow();
    });

    it('should trim whitespace from fields', () => {
      const result = service.validateFields(' title , images , body ');
      expect(result).toEqual(['title', 'images', 'body']);
    });
  });
});

