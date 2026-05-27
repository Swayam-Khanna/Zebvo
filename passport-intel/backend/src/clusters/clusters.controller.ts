import { Controller, Get, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ClustersService } from './clusters.service';

@ApiTags('clusters')
@Controller('clusters')
export class ClustersController {
  constructor(private readonly clustersService: ClustersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all semantic post clusters' })
  @ApiResponse({ status: 200, description: 'List of clusters and their grouped posts.' })
  async getClusters() {
    return this.clustersService.getClusters();
  }

  @Post('rebuild')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually trigger semantic post clustering' })
  @ApiResponse({ status: 200, description: 'Clustering algorithm completed successfully.' })
  async rebuildClusters() {
    return this.clustersService.clusterSimilarPosts();
  }
}
