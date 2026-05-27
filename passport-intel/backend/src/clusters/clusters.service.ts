import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClustersService {
  constructor(private readonly prisma: PrismaService) {}

  async getClusters() {
    return this.prisma.cluster.findMany({
      include: {
        Posts: {
          select: {
            id: true,
            platform: true,
            author: true,
            handle: true,
            timestamp: true,
            content: true,
            sentiment: true,
            category: true,
          },
        },
      },
      orderBy: { post_count: 'desc' },
    });
  }

  // A helper method that will group similar posts into clusters (called during seed or after scraping)
  async clusterSimilarPosts() {
    const posts = await this.prisma.post.findMany({
      where: { cluster_id: null, is_meaningful: true },
    });

    if (posts.length === 0) return { message: 'No new posts to cluster' };

    // Grouping heuristics based on keyword matching to simulate sentence-transformers cosine clustering
    const clusterKeywords = [
      { key: 'renewal', summary: 'Passport Renewal delays & processing issues' },
      { key: 'appointment', summary: 'Passport appointments & Seva Kendra bookings' },
      { key: 'verification', summary: 'Police verification timelines & queries' },
      { key: 'fake', summary: 'Spam/Scam websites charging high fees' },
      { key: 'stuck', summary: 'Applications stuck or delayed in verification' },
    ];

    let clustersCreatedCount = 0;

    for (const group of clusterKeywords) {
      const matchingPosts = posts.filter(
        (p) =>
          p.content.toLowerCase().includes(group.key) ||
          (p.translated_content && p.translated_content.toLowerCase().includes(group.key)),
      );

      if (matchingPosts.length > 1) {
        // Create cluster
        const cluster = await this.prisma.cluster.create({
          data: {
            topic_summary: group.summary,
            post_count: matchingPosts.length,
          },
        });

        // Link posts
        await this.prisma.post.updateMany({
          where: {
            id: { in: matchingPosts.map((p) => p.id) },
          },
          data: {
            cluster_id: cluster.id,
          },
        });

        clustersCreatedCount++;
      }
    }

    return {
      message: 'Clustering completed successfully',
      clustersCreated: clustersCreatedCount,
    };
  }
}
