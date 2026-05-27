import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScrapeController } from './scrape.controller';
import { ScrapeService } from './scrape.service';
import { ScrapeProcessor } from './scrape.processor';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'scrape-queue',
    }),
    PrismaModule,
  ],
  controllers: [ScrapeController],
  providers: [ScrapeService, ScrapeProcessor],
  exports: [ScrapeService],
})
export class ScrapeModule {}
