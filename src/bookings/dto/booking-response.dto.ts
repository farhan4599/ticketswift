import { ApiProperty } from '@nestjs/swagger';

class BookingEventDto {
  @ApiProperty({
    example: 'Rock Concert 2024',
    description: 'Title of the booked event',
  })
  title: string;

  @ApiProperty({
    example: '2025-06-15T19:00:00.000Z',
    description: 'Date and time of the booked event',
  })
  date: Date;
}

export class BookingResponseDto {
  @ApiProperty({
    example: 'b1c2d3e4-f5a6-7890-abcd-ef1234567890',
    description: 'Unique booking identifier (UUID)',
  })
  id: string;

  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'ID of the booked event',
  })
  eventId: string;

  @ApiProperty({
    example: 'PENDING',
    enum: ['PENDING', 'PAID', 'CANCELLED'],
    description: 'Current booking status',
  })
  status: string;

  @ApiProperty({
    example: 2,
    description: 'Number of tickets booked',
  })
  quantity: number;

  @ApiProperty({
    example: 99.98,
    description: 'Total price for all booked tickets (price × quantity)',
  })
  totalPrice: number;

  @ApiProperty({
    example: '2024-12-01T10:30:00.000Z',
    description: 'Timestamp when the booking was created',
  })
  createdAt: Date;

  @ApiProperty({
    type: BookingEventDto,
    description: 'Summary of the associated event',
  })
  event: BookingEventDto;
}
