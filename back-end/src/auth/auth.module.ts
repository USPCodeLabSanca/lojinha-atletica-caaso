import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersRepository } from './users.repository.js';
import { InMemoryUsersRepository } from './in-memory-users.repository.js';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    {
    provide: UsersRepository,
    useClass: InMemoryUsersRepository,
    },
  ],
})
export class AuthModule {}
