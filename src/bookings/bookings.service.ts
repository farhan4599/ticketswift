import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

interface RawEventRow {
  id: string;
  title: string;
  description: string;
  date: Date;
  venue: string;
  total_tickets: number;
  available_tickets: number;
  price: number | Prisma.Decimal;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createBooking(userId: string, dto: CreateBookingDto) {
    this.logger.log(
      `User ${userId} attempting to book ${dto.quantity} ticket(s) for event ${dto.eventId}`,
    );

    return this.prisma.$transaction(
      async (tx) => {

        const events = await tx.$queryRaw<RawEventRow[]>`
          SELECT * FROM events WHERE id = ${dto.eventId} FOR UPDATE
        `;

        const event = events[0];
        if (!event) {
          throw new NotFoundException(
            `Event with ID "${dto.eventId}" not found`,
          );
        }

        if (event.available_tickets < dto.quantity) {
          throw new ConflictException(
            `Not enough tickets available. Requested: ${dto.quantity}, Available: ${event.available_tickets}`,
          );
        }

        await tx.event.update({
          where: { id: dto.eventId },
          data: { availableTickets: { decrement: dto.quantity } },
        });

        const totalPrice = Number(event.price) * dto.quantity;

        const booking = await tx.booking.create({
          data: {
            userId,
            eventId: dto.eventId,
            quantity: dto.quantity,
            totalPrice,
            status: 'PENDING',
          },
          include: {
            event: {
              select: { title: true, date: true },
            },
          },
        });

        this.logger.log(
          `Booking ${booking.id} created for user ${userId} — ${dto.quantity} ticket(s) for "${booking.event.title}"`,
        );

        return booking;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }

  async getUserBookings(userId: string) {
    this.logger.debug(`Fetching bookings for user ${userId}`);

    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        event: {
          select: { title: true, date: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
