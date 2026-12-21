import { Body, Controller, Get, Post } from "@nestjs/common";
import { OrderService } from "./order.service";

@Controller("orders")
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  createOrder(@Body() body: { id?: string }) {
    return this.orderService.createOrder(body.id);
  }

  @Post("test-explicit-rollback")
  testExplicitRollback(@Body() body: { id?: string }) {
    return this.orderService.createOrderWithRollback(body.id);
  }

  @Get()
  findAll() {
    return this.orderService.findAll();
  }
}
