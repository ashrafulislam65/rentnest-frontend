'use client';

import { use } from 'react';
import Link from 'next/link';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useInvoice } from '@/hooks/usePayments';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: invoice, isLoading, isError } = useInvoice(id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-3xl">Invoice not available</h1>
        <p className="text-muted-foreground">
          This invoice does not exist, the payment is not completed, or you do not have access to it.
        </p>
        <Link href="/dashboard/tenant/payments">
          <Button variant="accent">Back to payments</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href="/dashboard/tenant/payments" className="text-sm text-muted-foreground hover:underline">
          Back to payments
        </Link>
        <Button variant="accent" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Download PDF
        </Button>
      </div>

      <div className="rounded-md bg-white p-8 text-neutral-900 shadow-sm print:p-0 print:shadow-none">
        <div className="flex items-start justify-between border-b border-neutral-200 pb-6">
          <div>
            <p className="font-display text-3xl">RentNest</p>
            <p className="mt-1 text-sm text-neutral-500">Rental payment invoice</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold tracking-wide">INVOICE</p>
            <p className="mt-1 text-sm text-neutral-600">{invoice.invoiceNumber}</p>
            <p className="text-sm text-neutral-600">Issued {formatDate(invoice.issuedAt)}</p>
            <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-0.5 text-xs font-semibold text-green-700">
              {invoice.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Billed to</p>
            <p className="mt-1 font-medium">{invoice.tenant.name}</p>
            <p className="text-sm text-neutral-600">{invoice.tenant.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Property owner</p>
            <p className="mt-1 font-medium">{invoice.landlord.name}</p>
            <p className="text-sm text-neutral-600">{invoice.landlord.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Property</p>
            <p className="mt-1 font-medium">{invoice.property.title}</p>
            <p className="text-sm text-neutral-600">{invoice.property.location}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Rental period</p>
            <p className="mt-1 font-medium">
              {formatDate(invoice.period.startDate)} to {formatDate(invoice.period.endDate)}
            </p>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-neutral-500">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Qty</th>
              <th className="py-2 text-right font-medium">Unit price</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={i} className="border-b border-neutral-100">
                <td className="py-3">{item.description}</td>
                <td className="py-3 text-right">{item.quantity}</td>
                <td className="py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="py-3 text-right">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex justify-end">
          <div className="w-full max-w-xs space-y-1 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold">
              <span>Total paid ({invoice.currency})</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-md bg-neutral-50 p-4 text-sm text-neutral-600 print:border print:border-neutral-200">
          <p>
            <span className="font-medium text-neutral-900">Payment method:</span> {invoice.paymentMethod}
          </p>
          <p className="break-all">
            <span className="font-medium text-neutral-900">Transaction ID:</span> {invoice.transactionId}
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-neutral-500">
          This invoice was generated automatically after a successful payment. Thank you for using RentNest.
        </p>
      </div>
    </div>
  );
}