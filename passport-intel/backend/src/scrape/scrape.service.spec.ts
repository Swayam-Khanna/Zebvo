import { Test, TestingModule } from '@nestjs/testing';
import { ScrapeService } from './scrape.service';
import { PrismaService } from '../prisma/prisma.service';
import { getQueueToken } from '@nestjs/bullmq';

describe('ScrapeService', () => {
  let service: ScrapeService;

  const mockPrismaService = {
    scrapeJob: {
      create: jest.fn().mockResolvedValue({ id: 'job-1' }),
    },
  };

  const mockQueue = {
    add: jest.fn().mockResolvedValue({ id: 'bull-job-1' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScrapeService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: getQueueToken('scrape-queue'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<ScrapeService>(ScrapeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
