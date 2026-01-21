/**
 * JWT Authentication Guard
 *
 * Custom guard that extends NestJS PassportStrategy JWT Auth.
 * Validates JWT tokens from Authorization header (Bearer token format).
 * Throws UnauthorizedException if token is invalid or missing.
 *
 * Usage: @UseGuards(JwtAuthGuard) on controller methods
 *
 * Author: Justin Nnaka
 * Date: January 2026
 */

import {
  Injectable,
  UnauthorizedException,
  ExecutionContext,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw (
        err ||
        new UnauthorizedException(
          info?.message || 'Unauthorized - Invalid or missing token',
        )
      );
    }
    return user;
  }
}
