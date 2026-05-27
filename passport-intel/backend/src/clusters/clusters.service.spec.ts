import { Test, TestingModule } from '@nestjs/testing';
import { ClustersService } from './clusters.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ClustersService', () => {
  let service: ClustersService;

  const mockPrismaService = {
    cluster: {
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClustersService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ClustersService>(ClustersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
