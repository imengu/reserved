export const SOCKET_EVENTS = {
  // Client → Server
  JOIN_SESSION: 'joinSession',
  SEAT_HOLD: 'seat:hold',
  SEAT_RELEASE: 'seat:release',
  REQUEST_SNAPSHOT: 'snapshot:request',

  // Server → Client
  SEAT_HELD: 'seat:held',
  SEAT_RELEASED: 'seat:released',
  SEAT_SOLD: 'seat:sold',
  SEAT_HOLD_FAILED: 'seat:hold:failed',
  SNAPSHOT: 'snapshot',
} as const;

export type SocketEventName = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

// Payloads
export interface SeatHoldPayload {
  sessionId: string;
  seatId: string;
  cartId: string;
}

export interface SeatReleasePayload {
  sessionId: string;
  seatId: string;
  cartId: string;
}

export interface SeatHeldEvent {
  seatId: string;
  cartId: string;
}

export interface SeatReleasedEvent {
  seatId: string;
}

export interface SeatSoldEvent {
  seatIds: string[];
}

export interface SeatHoldFailedEvent {
  seatId: string;
}
