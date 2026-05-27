import { Controller, Post, Get, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger';
import { ScrapeService } from './scrape.service';

class TriggerScrapeDto {
  platform: string;
}

@ApiTags('scrape')
@Controller('scrape')
export class ScrapeController {
  constructor(private readonly scrapeService: ScrapeService) {}

  @Post('start')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Trigger a new scrape job for a platform' })
  @ApiBody({ type: TriggerScrapeDto })
  @ApiResponse({ status: 202, description: 'Scrape job has been queued.' })
  async triggerScrape(@Body() body: TriggerScrapeDto) {
    return this.scrapeService.triggerScrape(body.platform);
  }

  @Get('status/:id')
  @ApiOperation({ summary: 'Get the status of a specific scrape job' })
  @ApiResponse({ status: 200, description: 'Returns the status and post count of the scrape job.' })
  async getStatus(@Param('id') id: string) {
    return this.scrapeService.getScrapeStatus(id);
  }

  @Get('jobs')
  @ApiOperation({ summary: 'Get recent scrape jobs' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Returns a list of recent jobs.' })
  async listJobs(@Query('limit') limit?: number) {
    return this.scrapeService.listScrapeJobs(limit ? Number(limit) : 10);
  }
}
