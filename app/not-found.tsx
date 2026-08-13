import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* Decorative background numbers */}
      <span
        aria-hidden
        className="pointer-events-none absolute select-none font-display text-[20rem] font-bold leading-none text-foreground/5"
      >
        404
      </span>

      <div className="relative z-10 flex flex-col items-center gap-4">
        <p className="font-display text-7xl font-bold text-accent">404</p>
        <h1 className="font-display text-2xl">Page not found</h1>
        <p className="max-w-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="/">
            <Button variant="accent">Back to Home</Button>
          </Link>
          <Link href="/properties">
            <Button variant="outline">Browse Properties</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}