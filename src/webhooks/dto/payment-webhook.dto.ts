import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, IsIn } from 'class-validator';

export class PaymentWebhookDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Booking ID',
  })
  @IsUUID()
  @IsNotEmpty()
  bookingId: string;

  @ApiProperty({
    example: 'success',
    enum: ['success', 'failed'],
    description: 'Payment status',
  })
  @IsString()
  @IsIn(['success', 'failed'])
  status: string;

  @ApiProperty({
    example: 'pi_1234567890',
    description: 'Payment provider transaction ID',
  })
  @IsString()
  @IsNotEmpty()
  transactionId: string;
}
