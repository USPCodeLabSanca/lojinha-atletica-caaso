import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('JwtAuthGuard', () => {
  it('rejeita requisição sem token', async () => {
    const guard = new JwtAuthGuard({} as never, {} as never);
    const context = {
      switchToHttp: () => ({ getRequest: () => ({ headers: {} }) }),
    };

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
