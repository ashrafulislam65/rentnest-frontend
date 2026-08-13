import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <XCircle className="h-16 w-16 text-destructive" />
      <h1 className="font-display text-3xl">Payment Cancelled</h1>
      <p className="text-muted-foreground">
        Your payment wasn&apos;t completed. No charge was made. You can try again from your dashboard.
      </p>
      <div className="flex gap-3">
        <Link href="/dashboard/tenant">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
        <Link href="/properties">
          <Button variant="accent">Browse Properties</Button>
        </Link>
      </div>
    </div>
  );
}