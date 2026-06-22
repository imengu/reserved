'use client';
import { useEffect, useRef, useCallback } from 'react';
import { getSocket } from '@/lib/socket';
import { useCartStore } from '@/store/cart.store';
import { SOCKET_EVENTS, SeatMapStatus, SeatType } from '@cinema/types';
import clsx from 'clsx';

interface Seat {
  seatId: string;
  rowLabel: string;
  colNumber: number;
  type: SeatType;
  status: SeatMapStatus;
}

interface Props {
  sessionId: string;
  initialSeats: Seat[];
  prices: Record<SeatType, number>;
  onSeatsChange?: (seats: Seat[]) => void;
}

const SEAT_COLOR: Record<string, string> = {
  [SeatMapStatus.AVAILABLE]: 'bg-gray-700 hover:bg-green-600 cursor-pointer border-gray-600',
  [SeatMapStatus.HELD]: 'bg-orange-500/60 cursor-not-allowed border-orange-400',
  [SeatMapStatus.SOLD]: 'bg-gray-800 cursor-not-allowed border-gray-700 opacity-40',
  [SeatMapStatus.BLOCKED]: 'bg-gray-800 cursor-not-allowed border-gray-700 opacity-20',
  mine: 'bg-blue-500 hover:bg-blue-400 cursor-pointer border-blue-400',
};

const TYPE_LABEL: Record<string, string> = {
  standard: '',
  vip: 'V',
  couple: '♥',
  accessible: '♿',
};

export default function SeatMap({ sessionId, initialSeats, prices, onSeatsChange }: Props) {
  const { cartId, heldSeats, addSeat, removeSeat, initCart } = useCartStore();
  const seatsRef = useRef<Map<string, Seat>>(new Map(initialSeats.map((s) => [s.seatId, s])));
  const renderRef = useRef<() => void>(() => {});

  const heldSeatIds = new Set(heldSeats.map((s) => s.seatId));

  useEffect(() => {
    initCart(sessionId);
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    socket.emit(SOCKET_EVENTS.JOIN_SESSION, { sessionId });

    socket.on(SOCKET_EVENTS.SNAPSHOT, (seats: Seat[]) => {
      seatsRef.current = new Map(seats.map((s) => [s.seatId, s]));
      renderRef.current();
    });

    socket.on(SOCKET_EVENTS.SEAT_HELD, ({ seatId }: { seatId: string }) => {
      const seat = seatsRef.current.get(seatId);
      if (seat) seatsRef.current.set(seatId, { ...seat, status: SeatMapStatus.HELD });
      renderRef.current();
    });

    socket.on(SOCKET_EVENTS.SEAT_RELEASED, ({ seatId }: { seatId: string }) => {
      const seat = seatsRef.current.get(seatId);
      if (seat) seatsRef.current.set(seatId, { ...seat, status: SeatMapStatus.AVAILABLE });
      renderRef.current();
    });

    socket.on(SOCKET_EVENTS.SEAT_SOLD, ({ seatIds }: { seatIds: string[] }) => {
      for (const id of seatIds) {
        const seat = seatsRef.current.get(id);
        if (seat) seatsRef.current.set(id, { ...seat, status: SeatMapStatus.SOLD });
      }
      renderRef.current();
    });

    socket.on(SOCKET_EVENTS.SEAT_HOLD_FAILED, ({ seatId }: { seatId: string }) => {
      const seat = seatsRef.current.get(seatId);
      if (seat) seatsRef.current.set(seatId, { ...seat, status: SeatMapStatus.HELD });
      renderRef.current();
    });

    socket.on('disconnect', () => {
      setTimeout(() => {
        if (socket.connected) socket.emit(SOCKET_EVENTS.REQUEST_SNAPSHOT, { sessionId });
      }, 500);
    });

    return () => {
      socket.off(SOCKET_EVENTS.SNAPSHOT);
      socket.off(SOCKET_EVENTS.SEAT_HELD);
      socket.off(SOCKET_EVENTS.SEAT_RELEASED);
      socket.off(SOCKET_EVENTS.SEAT_SOLD);
      socket.off(SOCKET_EVENTS.SEAT_HOLD_FAILED);
    };
  }, [sessionId]);

  const handleSeatClick = useCallback(
    (seat: Seat) => {
      const socket = getSocket();
      const isMine = heldSeatIds.has(seat.seatId);

      if (isMine) {
        socket.emit(SOCKET_EVENTS.SEAT_RELEASE, { sessionId, seatId: seat.seatId, cartId });
        removeSeat(seat.seatId);
      } else if (seat.status === SeatMapStatus.AVAILABLE) {
        socket.emit(SOCKET_EVENTS.SEAT_HOLD, { sessionId, seatId: seat.seatId, cartId });
        addSeat({
          seatId: seat.seatId,
          rowLabel: seat.rowLabel,
          colNumber: seat.colNumber,
          price: prices[seat.type] ?? 0,
          type: seat.type,
        });
      }
    },
    [sessionId, cartId, heldSeatIds, prices, addSeat, removeSeat],
  );

  // Group by row
  const rows = Array.from(seatsRef.current.values()).reduce<Record<string, Seat[]>>((acc, seat) => {
    if (!acc[seat.rowLabel]) acc[seat.rowLabel] = [];
    acc[seat.rowLabel].push(seat);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Screen indicator */}
      <div className="flex flex-col items-center gap-2 mb-8">
        <div className="w-2/3 h-2 bg-gradient-to-b from-gray-400 to-transparent rounded-full" />
        <span className="text-xs text-gray-500 tracking-widest">SCREEN</span>
      </div>

      {/* Seat grid */}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {(() => {
            const sortedRows = Object.entries(rows).sort(([a], [b]) => a.localeCompare(b));
            // Find the highest column number across all rows to align gaps
            const maxCol = sortedRows.reduce((max, [, seats]) =>
              Math.max(max, ...seats.map((s) => s.colNumber)), 0);
            const colIndices = Array.from({ length: maxCol }, (_, i) => i + 1);

            return sortedRows.map(([rowLabel, rowSeats]) => {
              const byCol = new Map(rowSeats.map((s) => [s.colNumber, s]));
              return (
                <div key={rowLabel} className="flex items-center gap-1 mb-1">
                  <span className="w-6 text-xs text-gray-500 text-right flex-shrink-0">{rowLabel}</span>
                  <div className="flex gap-1">
                    {colIndices.map((col) => {
                      const seat = byCol.get(col);
                      if (!seat) {
                        // Gap / aisle — invisible spacer keeps columns aligned
                        return <div key={col} className="w-7 h-7 flex-shrink-0" />;
                      }
                      const isMine = heldSeatIds.has(seat.seatId);
                      const colorKey = isMine ? 'mine' : seat.status;
                      return (
                        <button
                          key={seat.seatId}
                          title={`${rowLabel}${seat.colNumber} · ${seat.type}`}
                          onClick={() => handleSeatClick(seat)}
                          className={clsx(
                            'w-7 h-7 rounded-t-lg border text-[9px] font-bold transition-colors flex-shrink-0',
                            SEAT_COLOR[colorKey],
                          )}
                        >
                          {TYPE_LABEL[seat.type]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-gray-400 justify-center pt-4 border-t border-gray-800">
        {[
          { label: 'Available', color: 'bg-gray-700' },
          { label: 'My selection', color: 'bg-blue-500' },
          { label: 'Held by others', color: 'bg-orange-500/60' },
          { label: 'Sold', color: 'bg-gray-800 opacity-40' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className={clsx('w-4 h-4 rounded', item.color)} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
