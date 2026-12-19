import { Badge } from '@/components/ui/badge';
import type { VerificationStatus } from '@/types/listing';

export function VerificationBadge({ status }: { status?: VerificationStatus }) {
  if (status === 'VERIFIED') return <Badge variant="green">Verified</Badge>;
  if (status === 'REJECTED') return <Badge variant="red">Rejected</Badge>;
  if (status === 'PENDING') return <Badge variant="amber">Pending review</Badge>;
  return null;
}