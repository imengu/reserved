import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Order } from '../common/entities/order.entity';
import { Ticket } from '../common/entities/ticket.entity';
import { Seat } from '../common/entities/seat.entity';
import { PriceRule } from '../common/entities/price-rule.entity';
import { Payment } from '../common/entities/payment.entity';
import { SeatHoldService } from '../seats/seat-hold.service';
import { SessionsGateway } from '../gateway/sessions.gateway';
import { OrderStatus, PaymentStatus } from '@cinema/types';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orders: Repository<Order>,
    @InjectRepository(Ticket) private tickets: Repository<Ticket>,
    @InjectRepository(Seat) private seats: Repository<Seat>,
    @InjectRepository(PriceRule) private priceRules: Repository<PriceRule>,
    @InjectRepository(Payment) private payments: Repository<Payment>,
    private holdService: SeatHoldService,
    private gateway: SessionsGateway,
    private dataSource: DataSource,
  ) {}

  async createOrder(
    sessionId: string,
    seatIds: string[],
    cartId: string,
    userId?: string,
    guestEmail?: string,
  ) {
    if (seatIds.length === 0) throw new BadRequestException('Select at least one seat');
    if (seatIds.length > 10) throw new BadRequestException('Maximum 10 seats per order');

    // Verify each seat hold belongs to this cart
    for (const seatId of seatIds) {
      const ok = await this.holdService.isHeldByCart(sessionId, seatId, cartId);
      if (!ok) throw new BadRequestException(`Seat ${seatId} is not held by your cart`);
    }

    // Calculate total from price rules
    const seatRecords = await this.seats.findByIds(seatIds);
    const rules = await this.priceRules.find({ where: { sessionId } });
    const priceMap = new Map(rules.map((r) => [r.seatType, Number(r.amount)]));

    let totalAmount = 0;
    const pricePerSeat: Record<string, number> = {};
    for (const seat of seatRecords) {
      const price = priceMap.get(seat.type) ?? 0;
      totalAmount += price;
      pricePerSeat[seat.id] = price;
    }

    // Extend holds for payment window
    await this.holdService.extendAll(sessionId, seatIds, cartId);

    const order = this.orders.create({ sessionId, userId, guestEmail, totalAmount, status: OrderStatus.PENDING });
    await this.orders.save(order);

    return { orderId: order.id, totalAmount, pricePerSeat };
  }

  async completePurchaseWithSeats(orderId: string, cartId: string, seatIds: string[]) {
    const order = await this.orders.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status !== OrderStatus.PENDING) throw new BadRequestException('Order already processed');

    const { sessionId } = order;

    // Re-validate holds
    for (const seatId of seatIds) {
      const ok = await this.holdService.isHeldByCart(sessionId, seatId, cartId);
      if (!ok) throw new BadRequestException(`Hold expired for seat ${seatId}. Please start over.`);
    }

    await this.dataSource.transaction(async (em) => {
      const seatRecords = await this.seats.findByIds(seatIds);
      const rules = await this.priceRules.find({ where: { sessionId } });
      const priceMap = new Map(rules.map((r) => [r.seatType, Number(r.amount)]));

      const ticketEntities = seatIds.map((seatId) => {
        const seat = seatRecords.find((s) => s.id === seatId);
        return em.create(Ticket, {
          orderId,
          sessionId,
          seatId,
          price: seat ? (priceMap.get(seat.type) ?? 0) : 0,
          qrCode: `ticket:${uuidv4()}`,
        });
      });

      await em.save(Ticket, ticketEntities);
      await em.save(
        Payment,
        em.create(Payment, { orderId, amount: order.totalAmount, status: PaymentStatus.PAID, providerRef: `mock-${uuidv4()}` }),
      );
      await em.update(Order, orderId, { status: OrderStatus.PAID });
    });

    await this.holdService.releaseAll(sessionId, seatIds);
    this.gateway.broadcastSold(sessionId, seatIds);

    return this.findOne(orderId);
  }

  async findOne(id: string) {
    const order = await this.orders.findOne({
      where: { id },
      relations: ['tickets', 'tickets.seat', 'session', 'session.movie', 'session.hall', 'payment'],
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findByUser(userId: string) {
    return this.orders.find({
      where: { userId },
      relations: ['tickets', 'session', 'session.movie'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAll() {
    return this.orders.find({
      relations: ['tickets', 'session', 'session.movie', 'payment'],
      order: { createdAt: 'DESC' },
    });
  }

  async refund(orderId: string) {
    const order = await this.findOne(orderId);
    if (order.status !== OrderStatus.PAID) throw new BadRequestException('Order is not paid');

    const seatIds = order.tickets.map((t) => t.seatId);
    const { sessionId } = order;

    await this.dataSource.transaction(async (em) => {
      await em.delete(Ticket, { orderId });
      await em.update(Payment, { orderId }, { status: PaymentStatus.REFUNDED });
      await em.update(Order, orderId, { status: OrderStatus.REFUNDED });
    });

    this.gateway.broadcastSold(sessionId, []); // refresh map
    this.gateway.broadcastSold(sessionId, []); // in a real system, emit seat:released per seatId

    // Broadcast each seat as released
    for (const seatId of seatIds) {
      this.gateway['server']?.to(`session:${sessionId}`).emit('seat:released', { seatId });
    }

    return { refunded: true };
  }
}
