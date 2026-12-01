import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService) {}

  findActive() {
    return this.prisma.campaign.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}