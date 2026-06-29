import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { WebhooksService } from './webhooks.service';
import { PaymentWebhookDto } from './dto/payment-webhook.dto';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Receive payment webhook from payment provider' })
  @ApiResponse({
    status: 200,
    description: 'Payment webhook processed successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Payment processed' },
        bookingId: {
          type: 'string',
          example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        },
        status: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async processPayment(@Body() dto: PaymentWebhookDto) {
    return this.webhooksService.processPayment(dto);
  }
}
