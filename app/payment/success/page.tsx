import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { payment } = await searchParams;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <CheckCircle2 className="h-16 w-16 text-green-600" />
      <h1 className="font-display text-3xl">Payment Successful!</h1>
      <p className="text-muted-foreground">
        Your payment has been confirmed. Your rental is now active.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {payment && (
          <Link href={`/invoice/${payment}`}>
            <Button variant="accent">View invoice</Button>
          </Link>
        )}
        <Link href="/dashboard/tenant">
          <Button variant="outline">Go to Dashboard</Button>
        </Link>
        <Link href="/properties">
          <Button variant="outline">Browse More</Button>
        </Link>
      </div>
    </div>
  );
}