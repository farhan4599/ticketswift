import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateEventDto {
  @ApiProperty({ example: 'Rock Concert 2024', description: 'Event title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    example: 'An amazing rock concert featuring top bands',
    description: 'Event description',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: '2025-06-15T19:00:00.000Z',
    description: 'Event date and time',
  })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'Madison Square Garden', description: 'Event venue' })
  @IsString()
  @IsNotEmpty()
  venue: string;

  @ApiProperty({ example: 500, description: 'Total number of tickets available' })
  @IsInt()
  @IsPositive()
  totalTickets: number;

  @ApiProperty({ example: 49.99, description: 'Ticket price in USD' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;
}
