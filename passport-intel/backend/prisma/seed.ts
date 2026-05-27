import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding passport dashboard database...');

  // 1. Create a default user
  const user = await prisma.user.upsert({
    where: { email: 'admin@passportintel.com' },
    update: {},
    create: {
      email: 'admin@passportintel.com',
      password: 'password123', // In production, hash this!
      name: 'Passport Intel Admin',
    },
  });
  console.log(`Created admin user: ${user.email}`);

  // 2. Create some initial Clusters
  const renewalCluster = await prisma.cluster.create({
    data: {
      topic_summary: 'Passport Renewal delays & processing issues',
      post_count: 3,
    },
  });

  const appointmentCluster = await prisma.cluster.create({
    data: {
      topic_summary: 'Passport appointments & Seva Kendra bookings',
      post_count: 2,
    },
  });

  // 3. Create Posts
  const posts = [
    {
      platform: 'Twitter',
      post_id: 'tw_1',
      author: 'Rohan Gupta',
      handle: '@rohan_g',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h ago
      content: 'Been waiting for my passport renewal status update for 25 days now. The police verification was completed last week. Highly frustrated with the delays!',
      translated_content: 'मुझे अपने पासपोर्ट नवीनीकरण की स्थिति के अपडेट के लिए 25 दिनों से इंतजार है। पुलिस सत्यापन पिछले सप्ताह पूरा हो गया था। देरी से अत्यधिक निराश हूँ!',
      language: 'en',
      sentiment: 'Negative',
      sentiment_score: 0.92,
      category: 'Renewal',
      category_score: 0.95,
      cluster_id: renewalCluster.id,
      spam_score: 0.05,
      is_meaningful: true,
      summary: 'User experiences delay in passport renewal after police verification.',
    },
    {
      platform: 'Reddit',
      post_id: 'rd_1',
      author: 'TravelBug99',
      handle: 'u/TravelBug99',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4h ago
      content: 'PSA: Passport renewal takes around 3-4 weeks currently. Make sure to upload all documents correctly to avoid delays.',
      translated_content: null,
      language: 'en',
      sentiment: 'Neutral',
      sentiment_score: 0.85,
      category: 'Renewal',
      category_score: 0.9,
      cluster_id: renewalCluster.id,
      spam_score: 0.02,
      is_meaningful: true,
      summary: 'User advises correct document upload to avoid delays in passport renewal.',
    },
    {
      platform: 'Twitter',
      post_id: 'tw_2',
      author: 'Sneha Rao',
      handle: '@sneha_r',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6h ago
      content: 'Urgently need to renew passport. Applied through Tatkal but processing is stuck at passport office. Pls help!',
      translated_content: null,
      language: 'en',
      sentiment: 'Negative',
      sentiment_score: 0.88,
      category: 'Renewal',
      category_score: 0.95,
      cluster_id: renewalCluster.id,
      spam_score: 0.04,
      is_meaningful: true,
      summary: 'User requests urgent help as Tatkal passport renewal is stuck at office.',
    },
    {
      platform: 'Twitter',
      post_id: 'tw_3',
      author: 'Vikram Singh',
      handle: '@vikram_s',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1h ago
      content: 'Finally got my passport appointment slot for tomorrow! The online portal booking is very busy.',
      translated_content: null,
      language: 'en',
      sentiment: 'Positive',
      sentiment_score: 0.89,
      category: 'Appointments',
      category_score: 0.98,
      cluster_id: appointmentCluster.id,
      spam_score: 0.03,
      is_meaningful: true,
      summary: 'User successfully books passport appointment despite portal busy slots.',
    },
    {
      platform: 'YouTube',
      post_id: 'yt_1',
      author: 'Tech & Travel',
      handle: 'youtube/tech_travel',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8h ago
      content: 'Complete guide on how to book passport appointments fast. Tips for getting Tatkal slots.',
      translated_content: null,
      language: 'en',
      sentiment: 'Positive',
      sentiment_score: 0.82,
      category: 'Appointments',
      category_score: 0.94,
      cluster_id: appointmentCluster.id,
      spam_score: 0.1,
      is_meaningful: true,
      summary: 'Video offers guidelines for fast passport appointment and Tatkal slots.',
    },
    {
      platform: 'Reddit',
      post_id: 'rd_2',
      author: 'SpamBot9000',
      handle: 'u/SpamBot9000',
      timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000),
      content: 'CLICK HERE TO BUY FAST PASSPORT NO WAIT NO DELAY $$$ CHEAPEST RATES',
      translated_content: null,
      language: 'en',
      sentiment: 'Neutral',
      sentiment_score: 0.5,
      category: 'Scams/Fraud',
      category_score: 0.9,
      cluster_id: null,
      spam_score: 0.98,
      is_meaningful: false,
      summary: 'Spam advertising fast passport acquisition.',
    },
  ];

  for (const post of posts) {
    await prisma.post.upsert({
      where: { post_id: post.post_id },
      update: {},
      create: post,
    });
  }

  console.log('Successfully seeded database with posts and clusters.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
