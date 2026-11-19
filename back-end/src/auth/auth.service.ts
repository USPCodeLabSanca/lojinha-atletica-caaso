import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import { InMemoryUsersRepository } from './in-memory-users.repository.js';
import { LoginDto } from './login.dto.js';
import * as argon2 from 'argon2';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly jwtService: JwtService,
    ) {}

    async login(dto: LoginDto){
        const email = dto.email.trim().toLowerCase();
        const user = await this.usersRepository.findByEmail(email);

        if (!user) {
            throw new UnauthorizedException('Credenciais inválidas');
        }

        const passwordMatches = await argon2.verify(
            user.passwordHash, 
            dto.password,
        );

        if (!passwordMatches) {
        throw new UnauthorizedException('Credenciais inválidas');
        }

        const payload = {
            sub: user.id,
        };
        const access_token = await this.jwtService.signAsync(payload);
        
        return {
            access_token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    }
}
