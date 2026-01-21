import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiBody({
    schema: {
      example: {
        email: 'user@example.com',
        password: 'securePassword',
        walletAddress: '0xabc123...',
      },
    },
  })
  async register(
    @Body() body: { email: string; password: string; walletAddress: string },
  ) {
    return this.authService.register(
      body.email,
      body.password,
      body.walletAddress,
    );
  }

  @Post('login')
  @ApiBody({
    schema: {
      example: { email: 'jaystechub@gmail.com', password: '12345678' },
    },
  })
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }
}
