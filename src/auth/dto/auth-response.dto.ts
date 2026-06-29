import { ApiProperty } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT access token for authenticating subsequent requests',
  })
  accessToken: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'The authenticated user email address',
  })
  email: string;

  @ApiProperty({
    example: 'CUSTOMER',
    enum: ['ADMIN', 'CUSTOMER'],
    description: 'The role assigned to the authenticated user',
  })
  role: string;
}
