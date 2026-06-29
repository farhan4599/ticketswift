import { ApiProperty } from '@nestjs/swagger';

export class EventResponseDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Unique event identifier (UUID)',
  })
  id: string;

  @ApiProperty({
    example: 'Rock Concert 2024',
    description: 'Event title',
  })
  title: string;

  @ApiProperty({
    example: 'An amazing rock concert featuring top bands',
    description: 'Event description',
  })
  description: string;

  @ApiProperty({
    example: '2025-06-15T19:00:00.000Z',
    description: 'Event date and time',
  })
  date: Date;

  @ApiProperty({
    example: 'Madison Square Garden',
    description: 'Event venue',
  })
  venue: string;

  @ApiProperty({
    example: 500,
    description: 'Total number of tickets for the event',
  })
  totalTickets: number;

  @ApiProperty({
    example: 450,
    description: 'Number of tickets still available for purchase',
  })
  availableTickets: number;

  @ApiProperty({
    example: 49.99,
    description: 'Ticket price in USD',
  })
  price: number;

  @ApiProperty({
    example: '2024-12-01T10:00:00.000Z',
    description: 'Timestamp when the event was created',
  })
  createdAt: Date;
}
