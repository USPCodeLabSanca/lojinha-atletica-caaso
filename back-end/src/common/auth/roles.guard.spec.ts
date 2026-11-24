import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { RolesGuard } from './roles.guard.js';

describe('RolesGuard', () => {
  it('bloqueia usuário comum em operação administrativa', () => {
    const guard = new RolesGuard({
      getAllAndOverride: () => ['ADMIN'],
    } as never);
    const context = {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({
        getRequest: () => ({ user: { id: 1, role: 'USER' } }),
      }),
    };

    expect(() => guard.canActivate(context as never)).toThrow(
      ForbiddenException,
    );
  });
});
