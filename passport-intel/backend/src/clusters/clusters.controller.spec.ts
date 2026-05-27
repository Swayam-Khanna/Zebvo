import { Test, TestingModule } from '@nestjs/testing';
import { ClustersController } from './clusters.controller';
import { ClustersService } from './clusters.service';

describe('ClustersController', () => {
  let controller: ClustersController;

  const mockClustersService = {
    getClusters: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClustersController],
      providers: [
        { provide: ClustersService, useValue: mockClustersService },
      ],
    }).compile();

    controller = module.get<ClustersController>(ClustersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
