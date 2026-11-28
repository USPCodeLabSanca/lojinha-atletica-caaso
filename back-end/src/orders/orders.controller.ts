import { Body, Controller, Post, Get, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';

import type { AuthenticatedUser } from '../common/auth/authenticated-user.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import { CreateOrderDto } from './create-order.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Req() request: Request & { user: AuthenticatedUser },
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.create(request.user.id, dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findMyOrders(@Req() request: Request & { user: AuthenticatedUser }) {
    return this.ordersService.findByUserId(request.user.id);
  }
}
