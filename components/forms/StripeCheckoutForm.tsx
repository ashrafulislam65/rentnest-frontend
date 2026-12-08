'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useConfirmPayment } from '@/hooks/usePayments';
import { apiClient } from '@/lib/api-client';

export function StripeCheckoutForm({
  clientSecret,
  rentalRequestId,
}: {
  clientSecret: string;
  rentalRequestId: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { mutateAsync: confirmPayment } = useConfirmPayment();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setIsProcessing(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: cardElement },
    });

    if (error) {
      // Stay on the page so the user can fix the card and retry
      apiClient
        .post('/payments/report-failure', { rentalRequestId, reason: error.message, code: error.code })
        .catch(() => { });
      toast.error(error.message ?? 'Payment failed. Please try again.');
      setIsProcessing(false);
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      try {
        const payment = await confirmPayment({
          rentalRequestId,
          transactionId: paymentIntent.id,
          amount: paymentIntent.amount / 100,
        });
        router.push(`/payment/success?payment=${payment.id}`);
      } catch {
        toast.error('Your card was charged but we could not confirm it. Please contact support.');
        router.push('/dashboard/tenant');
      }
      return;
    }

    toast.error('Payment was not completed. Please try again.');
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-md border p-3">
        <CardElement
          options={{
            style: {
              base: { fontSize: '16px', color: '#1a1a1a', '::placeholder': { color: '#9ca3af' } },
            },
          }}
        />
      </div>
      <Button type="submit" variant="accent" className="w-full" disabled={!stripe || isProcessing}>
        {isProcessing ? 'Processing payment...' : 'Pay Now'}
      </Button>
    </form>
  );
}