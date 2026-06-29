import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentWebhookDto } from './dto/payment-webhook.dto';

interface NotificationJobPayload {
  bookingId: string;
  email: string;
  eventTitle: string;
}

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('notifications') private readonly notificationQueue: Queue,
  ) {}

  async processPayment(
    dto: PaymentWebhookDto,
  ): Promise<{ message: string; bookingId: string; status: string }> {
    this.logger.log(
      `Processing payment webhook for booking ${dto.bookingId} — status: ${dto.status}, txn: ${dto.transactionId}`,
    );

    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
      include: {
        user: { select: { email: true } },
        event: { select: { title: true, id: true } },
      },
    });

    if (!booking) {
      throw new NotFoundException(
        `Booking with ID "${dto.bookingId}" not found`,
      );
    }

    if (dto.status === 'success') {

      await this.prisma.booking.update({
        where: { id: dto.bookingId },
        data: { status: 'PAID' },
      });

      this.logger.log(`Booking ${dto.bookingId} marked as PAID`);

      const jobPayload: NotificationJobPayload = {
        bookingId: dto.bookingId,
        email: booking.user.email,
        eventTitle: booking.event.title,
      };

      await this.notificationQueue.add('send-confirmation', jobPayload, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      });

      this.logger.log(
        `Notification job enqueued for booking ${dto.bookingId}`,
      );
    } else {

      await this.prisma.booking.update({
        where: { id: dto.bookingId },
        data: { status: 'CANCELLED' },
      });

      await this.prisma.event.update({
        where: { id: booking.event.id },
        data: { availableTickets: { increment: booking.quantity } },
      });

      this.logger.warn(
        `Booking ${dto.bookingId} CANCELLED — ${booking.quantity} ticket(s) restored to event ${booking.event.id}`,
      );
    }

    return {
      message: 'Payment processed',
      bookingId: dto.bookingId,
      status: dto.status,
    };
  }
}
