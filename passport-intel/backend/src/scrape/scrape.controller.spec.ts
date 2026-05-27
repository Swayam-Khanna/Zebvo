import { Test, TestingModule } from '@nestjs/testing';
import { ScrapeController } from './scrape.controller';
import { ScrapeService } from './scrape.service';

describe('ScrapeController', () => {
  let controller: ScrapeController;

  const mockScrapeService = {
    triggerScrape: jest.fn().mockResolvedValue({ message: 'Scrape job queued successfully' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScrapeController],
      providers: [
        { provide: ScrapeService, useValue: mockScrapeService },
      ],
    }).compile();

    controller = module.get<ScrapeController>(ScrapeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
