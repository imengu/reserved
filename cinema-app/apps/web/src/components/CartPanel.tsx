'use client';
import { useEffect } from 'react';
import { useCartStore } from '@/store/cart.store';
import Link from 'next/link';
import clsx from 'clsx';

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

interface Props {
  sessionId: string;
}

export default function CartPanel({ sessionId }: Props) {
  const { heldSeats, secondsLeft, tick, totalAmount, clearCart } = useCartStore();

  useEffect(() => {
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  const urgent = secondsLeft > 0 && secondsLeft < 60;

  if (heldSeats.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-gray-900 border-t border-gray-700 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex-1">
          <div className="flex flex-wrap gap-1.5 mb-1">
            {heldSeats.map((s) => (
              <span key={s.seatId} className="bg-blue-600 text-xs px-2 py-0.5 rounded-full">
                {s.rowLabel}{s.colNumber}
              </span>
            ))}
          </div>
          <span className="text-sm text-gray-400">{heldSeats.length} seat(s) · ${totalAmount().toFixed(2)}</span>
        </div>

        <div className="flex items-center gap-4">
          {secondsLeft > 0 && (
            <span className={clsx('text-sm font-mono tabular-nums', urgent ? 'text-red-400 animate-pulse' : 'text-gray-400')}>
              {formatTime(secondsLeft)}
            </span>
          )}
          <Link
            href={`/checkout?sessionId=${sessionId}`}
            className="btn-primary whitespace-nowrap"
          >
            Checkout
          </Link>
        </div>
      </div>

      {secondsLeft === 0 && heldSeats.length > 0 && (
        <div className="bg-red-900/80 text-center py-2 text-sm">
          Your reservation time has expired.{' '}
          <button onClick={clearCart} className="underline">Clear and start over</button>
        </div>
      )}
    </div>
  );
}
