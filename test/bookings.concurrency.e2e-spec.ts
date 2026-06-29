import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/common/prisma/prisma.service';

describe('Bookings Concurrency (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let eventId: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get<PrismaService>(PrismaService);

    const user = await prisma.user.create({
      data: {
        email: `test-${Date.now()}@test.com`,
        passwordHash: 'hashed',
        role: 'CUSTOMER',
      },
    });
    userId = user.id;

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: `auth-${Date.now()}@test.com`,
        password: 'Password123!',
      });

    authToken = loginRes.body.accessToken;

  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  it('Test 1: 10 concurrent requests for an event with only 5 tickets', async () => {

    const event = await prisma.event.create({
      data: {
        title: 'Concurrency Test Event',
        description: 'Test',
        date: new Date(Date.now() + 86400000), 
        venue: 'Test Venue',
        totalTickets: 5,
        availableTickets: 5,
        price: 10.0,
      },
    });
    eventId = event.id;

    const requests = Array(10).fill(null).map(() => 
      request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          eventId,
          quantity: 1,
        })
    );

    const responses = await Promise.all(requests);

    let successes = 0;
    let conflicts = 0;

    responses.forEach(res => {
      if (res.status === HttpStatus.CREATED) successes++;
      if (res.status === HttpStatus.CONFLICT) conflicts++;
    });

    expect(successes).toBe(5);
    expect(conflicts).toBe(5);

    const updatedEvent = await prisma.event.findUnique({ where: { id: eventId } });
    expect(updatedEvent?.availableTickets).toBe(0);

    const bookings = await prisma.booking.count({ where: { eventId } });
    expect(bookings).toBe(5);
  });
});
