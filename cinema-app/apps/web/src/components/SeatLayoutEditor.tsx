'use client';
import { useState, useCallback } from 'react';
import { SeatType, SeatStatus } from '@cinema/types';
import clsx from 'clsx';

export interface EditorSeat {
  rowLabel: string;
  colNumber: number;
  type: SeatType | 'empty';
  status: SeatStatus;
}

interface Props {
  rows: number;
  cols: number;
  initialSeats?: EditorSeat[];
  onSave: (seats: Array<Omit<EditorSeat, 'type'> & { type: SeatType }>, rows: number, cols: number) => void;
  saving?: boolean;
}

const CYCLE_TYPES: Array<SeatType | 'empty'> = ['empty', SeatType.STANDARD, SeatType.VIP, SeatType.COUPLE, SeatType.ACCESSIBLE];
const SEAT_STYLES: Record<string, string> = {
  empty: 'bg-gray-950 border-gray-900',
  standard: 'bg-gray-600 border-gray-500 hover:border-cinema',
  vip: 'bg-yellow-700 border-yellow-600 hover:border-yellow-400',
  couple: 'bg-pink-700 border-pink-600 hover:border-pink-400',
  accessible: 'bg-blue-700 border-blue-600 hover:border-blue-400',
};
const SEAT_LABELS: Record<string, string> = { empty: '', standard: '', vip: 'V', couple: '♥', accessible: '♿' };

function rowLabel(index: number) {
  return String.fromCharCode(65 + index);
}

function buildGrid(rows: number, cols: number, existing: EditorSeat[]): EditorSeat[][] {
  const grid: EditorSeat[][] = [];
  for (let r = 0; r < rows; r++) {
    const label = rowLabel(r);
    const row: EditorSeat[] = [];
    for (let c = 1; c <= cols; c++) {
      const found = existing.find((s) => s.rowLabel === label && s.colNumber === c);
      row.push(found ?? { rowLabel: label, colNumber: c, type: 'empty', status: SeatStatus.ACTIVE });
    }
    grid.push(row);
  }
  return grid;
}

export default function SeatLayoutEditor({ rows: initRows, cols: initCols, initialSeats = [], onSave, saving }: Props) {
  const [rows, setRows] = useState(initRows);
  const [cols, setCols] = useState(initCols);
  const [grid, setGrid] = useState<EditorSeat[][]>(() => buildGrid(initRows, initCols, initialSeats));
  const [brushType, setBrushType] = useState<SeatType | 'empty'>(SeatType.STANDARD);

  const resize = useCallback((newRows: number, newCols: number) => {
    setRows(newRows);
    setCols(newCols);
    setGrid((prev) => {
      const next: EditorSeat[][] = [];
      for (let r = 0; r < newRows; r++) {
        const label = rowLabel(r);
        const existingRow = prev[r] ?? [];
        const row: EditorSeat[] = [];
        for (let c = 1; c <= newCols; c++) {
          const found = existingRow.find((s) => s.colNumber === c);
          row.push(found ?? { rowLabel: label, colNumber: c, type: 'empty', status: SeatStatus.ACTIVE });
        }
        next.push(row);
      }
      // Re-label all rows in case rows were added/removed
      return next.map((row, ri) => row.map((cell) => ({ ...cell, rowLabel: rowLabel(ri) })));
    });
  }, []);

  const handleCellClick = useCallback((ri: number, ci: number) => {
    setGrid((prev) => {
      const next = prev.map((r) => r.map((s) => ({ ...s })));
      next[ri][ci].type = brushType;
      next[ri][ci].status = SeatStatus.ACTIVE;
      return next;
    });
  }, [brushType]);

  const handleSave = () => {
    const seats = grid
      .flat()
      .filter((s) => s.type !== 'empty')
      .map((s) => ({ ...s, type: s.type as SeatType }));
    onSave(seats, rows, cols);
  };

  const counts = grid.flat().reduce<Record<string, number>>((acc, s) => {
    acc[s.type] = (acc[s.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Brush selector */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm text-gray-400 mr-2">Draw:</span>
        {CYCLE_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setBrushType(t)}
            className={clsx(
              'px-3 py-1.5 rounded border text-sm transition-colors capitalize',
              brushType === t ? 'border-cinema bg-cinema/20 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500',
            )}
          >
            {t === 'empty' ? '✕ Erase' : `${SEAT_LABELS[t] || ''} ${t}`.trim()}
          </button>
        ))}
      </div>

      {/* Grid resize controls */}
      <div className="flex flex-wrap gap-4 items-center text-sm">
        <span className="text-gray-400">Grid: {rows} rows × {cols} cols</span>
        <div className="flex gap-1">
          <button onClick={() => rows > 1 && resize(rows - 1, cols)} className="btn-ghost px-2 py-1 text-xs">− Row</button>
          <button onClick={() => rows < 30 && resize(rows + 1, cols)} className="btn-ghost px-2 py-1 text-xs">+ Row</button>
        </div>
        <div className="flex gap-1">
          <button onClick={() => cols > 1 && resize(rows, cols - 1)} className="btn-ghost px-2 py-1 text-xs">− Col</button>
          <button onClick={() => cols < 50 && resize(rows, cols + 1)} className="btn-ghost px-2 py-1 text-xs">+ Col</button>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="inline-block">
          {/* Screen */}
          <div className="flex justify-center mb-6">
            <div className="w-48 h-2 bg-gradient-to-b from-gray-500 to-transparent rounded-full" />
          </div>

          {grid.map((row, ri) => (
            <div key={ri} className="flex items-center gap-1 mb-1">
              <span className="w-6 text-xs text-gray-500 text-right">{row[0]?.rowLabel}</span>
              {row.map((cell, ci) => (
                <button
                  key={ci}
                  onClick={() => handleCellClick(ri, ci)}
                  title={`${cell.rowLabel}${cell.colNumber} — ${cell.type}`}
                  className={clsx(
                    'w-7 h-7 rounded-t-lg border text-[9px] font-bold transition-colors',
                    SEAT_STYLES[cell.type] ?? SEAT_STYLES.standard,
                  )}
                >
                  {SEAT_LABELS[cell.type]}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-4 text-xs text-gray-400">
        {Object.entries(counts).map(([type, count]) => (
          <span key={type} className="capitalize">{type}: {count}</span>
        ))}
      </div>

      {/* Color legend */}
      <div className="flex flex-wrap gap-4 text-xs text-gray-400 border-t border-gray-800 pt-4">
        {[
          { label: 'Standard', color: 'bg-gray-600' },
          { label: 'VIP', color: 'bg-yellow-700' },
          { label: 'Couple', color: 'bg-pink-700' },
          { label: 'Accessible', color: 'bg-blue-700' },
        ].map((i) => (
          <div key={i.label} className="flex items-center gap-1.5">
            <div className={clsx('w-4 h-4 rounded', i.color)} />
            <span>{i.label}</span>
          </div>
        ))}
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary">
        {saving ? 'Saving...' : 'Save Layout'}
      </button>
    </div>
  );
}
