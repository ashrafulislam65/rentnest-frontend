import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <CheckCircle2 className="h-16 w-16 text-green-600" />
      <h1 className="font-display text-3xl">Payment Successful!</h1>
      <p className="text-muted-foreground">
        Your payment has been confirmed. Your rental is now active.
      </p>
      <div className="flex gap-3">
        <Link href="/dashboard/tenant">
          <Button variant="accent">Go to Dashboard</Button>
        </Link>
        <Link href="/properties">
          <Button variant="outline">Browse More</Button>
        </Link>
      </div>
    </div>
  );
}