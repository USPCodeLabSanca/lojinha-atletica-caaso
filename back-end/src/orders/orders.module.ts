import { Module } from '@nestjs/common';

import { OrdersController } from './orders.controller.js';
import { PrismaOrdersRepository } from './prisma-orders.repository.js';
import { OrdersRepository } from './orders.repository.js';
import { OrdersService } from './orders.service.js';

@Module({
  controllers: [OrdersController],
  providers: [
    OrdersService,
    {
      provide: OrdersRepository,
      useClass: PrismaOrdersRepository,
    },
  ],
})
export class OrdersModule {}
