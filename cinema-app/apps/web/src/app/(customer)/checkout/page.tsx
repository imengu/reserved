'use client';
import { Suspense, useState } from 'react';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useForm } from 'react-hook-form';

interface FormData {
  guestEmail?: string;
  cardLastFour: string;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId') ?? '';
  const { heldSeats, cartId, clearCart, totalAmount } = useCartStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const [step, setStep] = useState<'review' | 'payment' | 'processing'>('review');
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormData>();

  if (heldSeats.length === 0) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center">
        <p className="text-gray-400">Your cart is empty.</p>
      </div>
    );
  }

  const handlePay = async (data: FormData) => {
    setError('');
    try {
      setStep('processing');
      let oid = orderId;
      if (!oid) {
        const res = await api.post<any>('/orders', {
          sessionId,
          seatIds: heldSeats.map((s) => s.seatId),
          cartId,
          guestEmail: data.guestEmail,
        });
        oid = res.orderId;
        setOrderId(oid);
      }

      await api.post(`/orders/${oid}/pay`, {
        cartId,
        seatIds: heldSeats.map((s) => s.seatId),
        cardLastFour: data.cardLastFour,
      });

      clearCart();
      router.push(`/confirmation/${oid}`);
    } catch (e: any) {
      setError(e.message);
      setStep('payment');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="card p-6 space-y-3">
        <h2 className="font-semibold text-lg">Order Summary</h2>
        {heldSeats.map((s) => (
          <div key={s.seatId} className="flex justify-between text-sm">
            <span className="text-gray-300">Seat {s.rowLabel}{s.colNumber} <span className="text-gray-500 capitalize">({s.type})</span></span>
            <span>${s.price.toFixed(2)}</span>
          </div>
        ))}
        <div className="border-t border-gray-700 pt-3 flex justify-between font-semibold">
          <span>Total</span>
          <span>${totalAmount().toFixed(2)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(handlePay)} className="card p-6 space-y-4">
        <h2 className="font-semibold text-lg">Payment</h2>

        {!user && (
          <div>
            <label className="label">Email for tickets</label>
            <input className="input" type="email" placeholder="you@example.com" {...register('guestEmail', { required: !user })} />
          </div>
        )}

        <div>
          <label className="label">Card number (last 4 digits)</label>
          <input className="input" maxLength={4} placeholder="4242" {...register('cardLastFour', { required: true, minLength: 4, maxLength: 4 })} />
          <p className="text-xs text-gray-500 mt-1">This is a simulated payment — any 4 digits work.</p>
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting || step === 'processing'}
          className="btn-primary w-full text-lg py-3"
        >
          {step === 'processing' ? 'Processing...' : `Pay $${totalAmount().toFixed(2)}`}
        </button>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-gray-500">Loading...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
