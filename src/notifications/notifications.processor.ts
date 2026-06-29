import { Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

interface NotificationJobData {
  bookingId: string;
  email: string;
  eventTitle: string;
}

@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  async process(
    job: Job<NotificationJobData>,
  ): Promise<{ success: boolean; bookingId: string }> {
    const { bookingId, email, eventTitle } = job.data;

    this.logger.log(
      `[NotificationWorker] Processing booking ${bookingId}`,
    );

    this.logger.log(
      `[NotificationWorker] Mock PDF ticket generated for booking ${bookingId}`,
    );

    this.logger.log(
      `[NotificationWorker] Email sent to ${email} for event "${eventTitle}"`,
    );

    return { success: true, bookingId };
  }
}
