import { PrismaClient, Role } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Starting database seed...\n');

  const saltRounds = 10;

  const adminPasswordHash = await bcrypt.hash('Admin123!', saltRounds);
  const customerPasswordHash = await bcrypt.hash('User123!', saltRounds);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@ticketswift.com' },
    update: {},
    create: {
      email: 'admin@ticketswift.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });
  console.log(`✅ Admin user created:    ${adminUser.email} (${adminUser.id})`);

  const customerUser = await prisma.user.upsert({
    where: { email: 'user@ticketswift.com' },
    update: {},
    create: {
      email: 'user@ticketswift.com',
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });
  console.log(`✅ Customer user created: ${customerUser.email} (${customerUser.id})`);

  const now = new Date();

  interface SeedEvent {
    title: string;
    description: string;
    daysFromNow: number;
    venue: string;
    totalTickets: number;
    price: Decimal;
  }

  const sampleEvents: SeedEvent[] = [
    {
      title: 'Summer Music Festival 2026',
      description:
        'A three-day outdoor music festival featuring top international artists, food trucks, and art installations.',
      daysFromNow: 30,
      venue: 'Riverside Amphitheatre, Austin TX',
      totalTickets: 5000,
      price: new Decimal('149.99'),
    },
    {
      title: 'Tech Conference: Future Stack',
      description:
        'Join 2,000+ engineers for two days of talks on AI, cloud-native architecture, and developer tooling.',
      daysFromNow: 45,
      venue: 'Convention Center Hall A, San Francisco CA',
      totalTickets: 2000,
      price: new Decimal('299.00'),
    },
    {
      title: 'Stand-Up Comedy Night',
      description:
        'An evening of laughs with five award-winning comedians performing live at the downtown comedy club.',
      daysFromNow: 14,
      venue: 'The Laugh Factory, Los Angeles CA',
      totalTickets: 300,
      price: new Decimal('45.00'),
    },
    {
      title: 'Broadway Musical: Hamilton',
      description:
        'Experience the award-winning musical about the life of American founding father Alexander Hamilton.',
      daysFromNow: 60,
      venue: 'Richard Rodgers Theatre, New York NY',
      totalTickets: 1300,
      price: new Decimal('199.50'),
    },
    {
      title: 'Championship Basketball Finals',
      description:
        'Game 7 of the championship series — witness history in the making at the arena.',
      daysFromNow: 7,
      venue: 'Madison Square Garden, New York NY',
      totalTickets: 20000,
      price: new Decimal('85.00'),
    },
  ];

  for (const evt of sampleEvents) {
    const eventDate = new Date(now);
    eventDate.setDate(eventDate.getDate() + evt.daysFromNow);

    const created = await prisma.event.create({
      data: {
        title: evt.title,
        description: evt.description,
        date: eventDate,
        venue: evt.venue,
        totalTickets: evt.totalTickets,
        availableTickets: evt.totalTickets,
        price: evt.price,
      },
    });

    console.log(
      `✅ Event created: "${created.title}" — ${created.availableTickets} tickets @ $${created.price} (${created.id})`,
    );
  }

  console.log('\n🎉 Seed completed successfully!');
}

main()
  .catch((error: unknown) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
