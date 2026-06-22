'use client';
import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

const CART_TTL_MS = 7 * 60 * 1000;

export interface HeldSeat {
  seatId: string;
  rowLabel: string;
  colNumber: number;
  price: number;
  type: string;
}

interface CartState {
  cartId: string;
  sessionId: string | null;
  heldSeats: HeldSeat[];
  expiresAt: Date | null;
  secondsLeft: number;

  initCart: (sessionId: string) => void;
  addSeat: (seat: HeldSeat) => void;
  removeSeat: (seatId: string) => void;
  clearCart: () => void;
  tick: () => void;
  totalAmount: () => number;
}

export const useCartStore = create<CartState>()((set, get) => ({
  cartId: uuidv4(),
  sessionId: null,
  heldSeats: [],
  expiresAt: null,
  secondsLeft: 0,

  initCart: (sessionId) => {
    const existing = get().sessionId;
    if (existing === sessionId) return; // already for this session
    set({
      sessionId,
      heldSeats: [],
      expiresAt: null,
      secondsLeft: 0,
      cartId: uuidv4(), // fresh cart for new session
    });
  },

  addSeat: (seat) => {
    const now = new Date();
    const expiresAt = get().expiresAt ?? new Date(now.getTime() + CART_TTL_MS);
    const secondsLeft = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));
    set((s) => ({
      heldSeats: [...s.heldSeats, seat],
      expiresAt,
      secondsLeft,
    }));
  },

  removeSeat: (seatId) => {
    set((s) => {
      const updated = s.heldSeats.filter((h) => h.seatId !== seatId);
      return { heldSeats: updated, expiresAt: updated.length === 0 ? null : s.expiresAt, secondsLeft: updated.length === 0 ? 0 : s.secondsLeft };
    });
  },

  clearCart: () => set({ heldSeats: [], expiresAt: null, secondsLeft: 0, cartId: uuidv4() }),

  tick: () => {
    const { expiresAt } = get();
    if (!expiresAt) return;
    const secondsLeft = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    set({ secondsLeft });
  },

  totalAmount: () => get().heldSeats.reduce((sum, s) => sum + s.price, 0),
}));
