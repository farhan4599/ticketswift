import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsPositive, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Event ID to book tickets for',
  })
  @IsUUID()
  @IsNotEmpty()
  eventId: string;

  @ApiProperty({
    example: 2,
    description: 'Number of tickets to book',
    minimum: 1,
  })
  @IsInt()
  @IsPositive()
  quantity: number;
}
