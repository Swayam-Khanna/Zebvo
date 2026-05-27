import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPosts(params: {
    page?: number;
    limit?: number;
    search?: string;
    platform?: string;
    category?: string;
    sentiment?: string;
    language?: string;
    showSpam?: boolean;
  }) {
    const page = params.page ? Number(params.page) : 1;
    const limit = params.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Filter spam by default
    if (params.showSpam === undefined || params.showSpam === false) {
      where.is_meaningful = true;
    }

    if (params.platform) where.platform = params.platform;
    if (params.category) where.category = params.category;
    if (params.sentiment) where.sentiment = params.sentiment;
    if (params.language) where.language = params.language;

    if (params.search) {
      where.OR = [
        { content: { contains: params.search, mode: 'insensitive' } },
        { translated_content: { contains: params.search, mode: 'insensitive' } },
        { author: { contains: params.search, mode: 'insensitive' } },
        { handle: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      posts,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getPostById(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
    });
  }

  async translatePost(id: string, targetLanguage: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) throw new Error('Post not found');

    // Simulate Translation
    const mockTranslations: Record<string, string> = {
      hi: 'उपयोगकर्ता ने पासपोर्ट नवीनीकरण अपॉइंटमेंट में देरी की रिपोर्ट की है और पुलिस सत्यापन समयरेखा के संबंध में मदद मांगी है।',
      es: 'El usuario informa sobre una demora en la cita de renovación del pasaporte y busca ayuda con respecto al cronograma de verificación policial.',
      fr: "L'utilisateur signale un retard dans le rendez-vous de renouvellement de passeport et demande de l'aide concernant le calendrier de vérification de la police.",
      de: 'Der Benutzer meldet eine Verzögerung beim Termin zur Passverlängerung und bittet um Hilfe bezüglich des Zeitrahmens der polizeilichen Überprüfung.',
      pb: 'ਯੂਜ਼ਰ ਨੇ ਪਾਸਪੋਰਟ ਰੀਨਿਊਅਲ ਅਪੌਇੰਟਮੈਂਟ ਵਿੱਚ ਦੇਰੀ ਦੀ ਰਿਪੋਰਟ ਕੀਤੀ ਹੈ ਅਤੇ ਪੁਲਿਸ ਵੈਰੀਫਿਕੇਸ਼ਨ ਟਾਈਮਲਾਈਨ ਬਾਰੇ ਮਦਦ ਮੰਗੀ ਹੈ।',
    };

    const translatedText = mockTranslations[targetLanguage] || `[Translated to ${targetLanguage}]: ${post.content}`;

    return this.prisma.post.update({
      where: { id },
      data: {
        translated_content: translatedText,
        language: targetLanguage,
      },
    });
  }

  async getAnalytics() {
    const totalPosts = await this.prisma.post.count();
    const spamRemoved = await this.prisma.post.count({ where: { is_meaningful: false } });

    // Platform breakdown
    const platformData = await this.prisma.post.groupBy({
      by: ['platform'],
      _count: true,
    });

    // Category breakdown
    const categoryData = await this.prisma.post.groupBy({
      by: ['category'],
      _count: true,
      where: { is_meaningful: true },
    });

    // Sentiment breakdown
    const sentimentData = await this.prisma.post.groupBy({
      by: ['sentiment'],
      _count: true,
      where: { is_meaningful: true },
    });

    // Language breakdown
    const languageData = await this.prisma.post.groupBy({
      by: ['language'],
      _count: true,
    });

    return {
      summary: {
        totalPosts,
        spamRemoved,
        meaningfulPosts: totalPosts - spamRemoved,
      },
      platformDistribution: platformData.map((d) => ({ platform: d.platform, count: d._count })),
      categoryDistribution: categoryData.map((d) => ({ category: d.category || 'Uncategorized', count: d._count })),
      sentimentBreakdown: sentimentData.map((d) => ({ sentiment: d.sentiment || 'Neutral', count: d._count })),
      languageBreakdown: languageData.map((d) => ({ language: d.language || 'English', count: d._count })),
    };
  }
}
