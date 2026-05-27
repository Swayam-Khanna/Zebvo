import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';
import { Logger } from '@nestjs/common';

@Processor('scrape-queue')
export class ScrapeProcessor extends WorkerHost {
  private readonly logger = new Logger(ScrapeProcessor.name);
  private readonly nlpUrl = process.env.NLP_SERVICE_URL || 'http://localhost:8000';

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { jobId, platform } = job.data;
    this.logger.log(`Starting scrape job ${jobId} for platform ${platform}`);

    await this.prisma.scrapeJob.update({
      where: { id: jobId },
      data: { status: 'running', started_at: new Date() },
    });

    try {
      const mockPosts = this.generateMockPosts(platform);
      let processedCount = 0;

      for (const rawPost of mockPosts) {
        // Run NLP processing (via FastAPI service, fallback to internal mock if server is down)
        const nlpResult = await this.runNlpPipeline(rawPost);

        // Save post to DB
        await this.prisma.post.upsert({
          where: { post_id: rawPost.post_id },
          update: {
            engagement_metrics: rawPost.engagement_metrics,
            content: rawPost.content,
          },
          create: {
            platform: rawPost.platform,
            post_id: rawPost.post_id,
            author: rawPost.author,
            handle: rawPost.handle,
            timestamp: rawPost.timestamp,
            content: rawPost.content,
            media_url: rawPost.media_url,
            engagement_metrics: rawPost.engagement_metrics,
            ...nlpResult,
          },
        });
        processedCount++;
      }

      await this.prisma.scrapeJob.update({
        where: { id: jobId },
        data: {
          status: 'completed',
          posts_found: processedCount,
          ended_at: new Date(),
        },
      });

      this.logger.log(`Completed scrape job ${jobId}. Found ${processedCount} posts.`);
      return { postsProcessed: processedCount };
    } catch (error) {
      this.logger.error(`Scrape job ${jobId} failed: ${error.message}`, error.stack);
      await this.prisma.scrapeJob.update({
        where: { id: jobId },
        data: { status: 'failed', ended_at: new Date() },
      });
      throw error;
    }
  }

  private async runNlpPipeline(post: any) {
    try {
      // Attempt to hit the FastAPI NLP service
      const [sentimentRes, langRes, summaryRes] = await Promise.all([
        axios.post(`${this.nlpUrl}/analyze/sentiment`, { id: post.post_id, content: post.content }).catch(() => null),
        axios.post(`${this.nlpUrl}/analyze/language`, { id: post.post_id, content: post.content }).catch(() => null),
        axios.post(`${this.nlpUrl}/analyze/summary`, { id: post.post_id, content: post.content }).catch(() => null),
      ]);

      const sentiment = sentimentRes?.data?.sentiment || this.mockSentiment(post.content);
      const language = langRes?.data?.language || 'en';
      const summary = summaryRes?.data?.summary || this.mockSummary(post.content);

      return {
        sentiment,
        sentiment_score: sentimentRes?.data?.confidence || 0.8,
        language,
        summary,
        category: this.mockCategory(post.content),
        category_score: 0.9,
        spam_score: this.mockSpamScore(post.content),
        is_meaningful: this.mockSpamScore(post.content) < 0.5,
      };
    } catch (e) {
      // Soft fallback
      return {
        sentiment: this.mockSentiment(post.content),
        sentiment_score: 0.75,
        language: 'en',
        summary: this.mockSummary(post.content),
        category: this.mockCategory(post.content),
        category_score: 0.8,
        spam_score: 0.1,
        is_meaningful: true,
      };
    }
  }

  private generateMockPosts(platform: string): any[] {
    const keywords = ['passport renewal', 'passport appointment', 'visa delay', 'tatkal passport', 'passport police verification'];
    const users = [
      { name: 'Aarav Sharma', handle: '@aarav_s' },
      { name: 'Priya Patel', handle: '@priya_p' },
      { name: 'John Doe', handle: '@johndoe' },
      { name: 'Neha Gupta', handle: '@neha_g' },
    ];

    const templates = [
      'Extremely frustrated with the passport office. Applied for passport renewal 3 weeks ago and status still shows pending.',
      'Got my passport appointment today at the local Seva Kendra. Super smooth process and helpful staff! #happy',
      'Does anyone know how long passport police verification takes under Tatkal scheme? Urgently need to travel.',
      'Beware of fake websites charging high fees for passport booking. Always use official government portal.',
      'My visa application is stuck because of passport office delay. This is affecting my work travel.',
    ];

    const posts = [];
    const count = 5 + Math.floor(Math.random() * 5);

    for (let i = 0; i < count; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const template = templates[Math.floor(Math.random() * templates.length)];
      const keyword = keywords[Math.floor(Math.random() * keywords.length)];

      posts.push({
        platform,
        post_id: `${platform.toLowerCase()}_${Date.now()}_${i}`,
        author: user.name,
        handle: user.handle,
        timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000), // last 24h
        content: `${template} (Topic: ${keyword})`,
        media_url: Math.random() > 0.7 ? 'https://images.unsplash.com/photo-1544717305-2782549b5136' : null,
        engagement_metrics: {
          likes: Math.floor(Math.random() * 200),
          reposts: Math.floor(Math.random() * 50),
          replies: Math.floor(Math.random() * 20),
        },
      });
    }

    return posts;
  }

  private mockSentiment(content: string): string {
    if (content.includes('frustrated') || content.includes('delay') || content.includes('fake') || content.includes('stuck')) return 'Negative';
    if (content.includes('smooth') || content.includes('happy') || content.includes('helpful')) return 'Positive';
    return 'Neutral';
  }

  private mockSummary(content: string): string {
    if (content.includes('renewal')) return 'User shares frustration regarding delayed passport renewal.';
    if (content.includes('appointment')) return 'User reports a positive and smooth experience at their passport appointment.';
    if (content.includes('police verification')) return 'User inquires about the timeline for passport police verification.';
    return 'User raises questions or concerns regarding general passport or visa processes.';
  }

  private mockCategory(content: string): string {
    if (content.includes('renewal')) return 'Renewal';
    if (content.includes('appointment')) return 'Appointments';
    if (content.includes('verification')) return 'Application';
    if (content.includes('fake')) return 'Scams/Fraud';
    return 'Travel Issues';
  }

  private mockSpamScore(content: string): number {
    return content.length < 20 ? 0.8 : 0.05;
  }
}
