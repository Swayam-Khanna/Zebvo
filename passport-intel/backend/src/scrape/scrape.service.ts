import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScrapeService {
  constructor(
    @InjectQueue('scrape-queue') private readonly scrapeQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  async triggerScrape(platform: string) {
    const jobRecord = await this.prisma.scrapeJob.create({
      data: {
        platform,
        status: 'pending',
      },
    });

    const job = await this.scrapeQueue.add('scrape-job', {
      jobId: jobRecord.id,
      platform,
    });

    return {
      message: 'Scrape job queued successfully',
      jobId: jobRecord.id,
      bullJobId: job.id,
    };
  }

  async getScrapeStatus(jobId: string) {
    return this.prisma.scrapeJob.findUnique({
      where: { id: jobId },
    });
  }

  async listScrapeJobs(limit = 10) {
    return this.prisma.scrapeJob.findMany({
      orderBy: { started_at: 'desc' },
      take: limit,
    });
  }
}
