export enum UserRole {
  ADMIN = 'admin',
  CUSTOMER = 'customer',
}

export enum SeatType {
  STANDARD = 'standard',
  VIP = 'vip',
  COUPLE = 'couple',
  ACCESSIBLE = 'accessible',
}

export enum SeatStatus {
  ACTIVE = 'active',
  DISABLED = 'disabled',
}

export enum SessionStatus {
  ON_SALE = 'on_sale',
  CLOSED = 'closed',
}

export enum MovieStatus {
  NOW_SHOWING = 'now_showing',
  COMING_SOON = 'coming_soon',
}

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export enum SeatMapStatus {
  AVAILABLE = 'available',
  HELD = 'held',
  SOLD = 'sold',
  BLOCKED = 'blocked',
}
