export type UserRole = 'TENANT' | 'LANDLORD' | 'ADMIN' | 'SUPER_ADMIN'

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBanned?: boolean;
  avatar?: string | null;
  createdAt?: string;
  permissions?: string[];
}

export interface Category {
  id: string;
  name: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  categoryId: string;
  category?: Category;
  amenities: string[];
  images: string[];
  landlordId: string;
  isAvailable: boolean;
  createdAt?: string;
}

export type RentalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'COMPLETED';

export interface Rental {
  id: string;
  propertyId: string;
  property?: Property;
  tenantId: string;
  tenant?: User;
  startDate: string;
  endDate: string;
  status: RentalStatus;
  payment?: Payment | null;
  createdAt: string;
}

export interface Payment {
  id: string;
  rentalRequestId: string;
  amount: number;
  transactionId?: string;
  method?: string;
  status: string;
  paidAt?: string | null;
  createdAt?: string;
}

export interface Review {
  id: string;
  propertyId: string;
  tenantId: string;
  tenant?: { id: string; name: string };
  rating: number;
  comment: string;
  createdAt?: string;
}
// Generic API envelope shape used by the backend's globalErrorHandler / success responses
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorDetails?: Record<string, unknown>;
}
