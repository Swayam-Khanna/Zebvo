import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { PostsModule } from './posts/posts.module';
import { ScrapeModule } from './scrape/scrape.module';
import { ClustersModule } from './clusters/clusters.module';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    PrismaModule,
    PostsModule,
    ScrapeModule,
    ClustersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
