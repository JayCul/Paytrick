import { SetMetadata } from '@nestjs/common';

export const REQUIRE_PAYMENT_KEY = 'requirePayment';
export const RequirePayment = (amount?: string) =>
  SetMetadata(REQUIRE_PAYMENT_KEY, { amount });
