'use client';
import { useToastStore } from '@/store/toast.store';
import clsx from 'clsx';

export default function Toaster() {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={clsx(
            'flex items-start gap-3 px-4 py-3 rounded-lg shadow-lg text-sm text-white',
            t.type === 'success' ? 'bg-green-700' : 'bg-red-700',
          )}
        >
          <span className="flex-1">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="text-white/70 hover:text-white leading-none">✕</button>
        </div>
      ))}
    </div>
  );
}
