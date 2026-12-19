'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient, getApiErrorMessage } from '../lib/api-client';
import type { ApiResponse, Rental } from '../types';
import type {
  AdminListing,
  Availability,
  LeaseInput,
  ListingFilters,
  ListingProperty,
  MyLease,
  NewListingPayload,
  Room,
  RoomInput,
  UpdateListingPayload,
  VerificationStatus,
} from '../types/listing';

// ---- Public: browse and details ----

export function useListings(filters: ListingFilters = {}) {
  return useQuery({
    queryKey: ['listings', filters],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<ListingProperty[]>>('/properties', { params: filters });
      return [...res.data.data].sort(
        (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
      );
    },
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<ListingProperty>>(`/properties/${id}`);
      return res.data.data;
    },
    enabled: !!id,
  });
}

// Rooms of one flat with how many places are left for the chosen dates
export function useAvailability(id: string, start?: string, end?: string) {
  return useQuery({
    queryKey: ['availability', id, start ?? '', end ?? ''],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Availability>>(`/properties/${id}/availability`, {
        params: { start: start || undefined, end: end || undefined },
      });
      return res.data.data;
    },
    enabled: !!id,
  });
}

// ---- Tenant: request a room (or a whole flat) ----

export function useRequestRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { propertyId: string; roomId?: string; startDate: string; endDate: string }) => {
      const res = await apiClient.post<ApiResponse<Rental>>('/rentals', payload);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Rental request submitted');
      queryClient.invalidateQueries({ queryKey: ['tenant-rentals'] });
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

// ---- Landlord: own listings, rooms and lease ----

export function useMyListings() {
  return useQuery({
    queryKey: ['landlord-properties'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<ListingProperty[]>>('/landlord/properties');
      return res.data.data;
    },
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: NewListingPayload) => {
      const res = await apiClient.post<ApiResponse<ListingProperty>>('/landlord/properties', payload);
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || 'Property created');
      queryClient.invalidateQueries({ queryKey: ['landlord-properties'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateListing(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateListingPayload) => {
      const res = await apiClient.put<ApiResponse<ListingProperty>>(`/landlord/properties/${id}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Property updated');
      queryClient.invalidateQueries({ queryKey: ['landlord-properties'] });
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAddRoom(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RoomInput) => {
      const res = await apiClient.post<ApiResponse<Room>>(`/landlord/properties/${propertyId}/rooms`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Room added');
      queryClient.invalidateQueries({ queryKey: ['landlord-properties'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ roomId, ...payload }: { roomId: string } & Partial<RoomInput> & { isAvailable?: boolean }) => {
      const res = await apiClient.put<ApiResponse<Room>>(`/landlord/rooms/${roomId}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      toast.success('Room updated');
      queryClient.invalidateQueries({ queryKey: ['landlord-properties'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (roomId: string) => {
      await apiClient.delete(`/landlord/rooms/${roomId}`);
      return roomId;
    },
    onSuccess: () => {
      toast.success('Room deleted');
      queryClient.invalidateQueries({ queryKey: ['landlord-properties'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

// Landlord's own lease details and the admin's review note
export function useMyLease(propertyId: string, enabled = true) {
  return useQuery({
    queryKey: ['my-lease', propertyId],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<MyLease>>(`/landlord/properties/${propertyId}/lease`);
      return res.data.data;
    },
    enabled: enabled && !!propertyId,
  });
}

export function useResubmitLease(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LeaseInput) => {
      const res = await apiClient.put<ApiResponse<null>>(`/landlord/properties/${propertyId}/lease`, payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Sent for review again');
      queryClient.invalidateQueries({ queryKey: ['landlord-properties'] });
      queryClient.invalidateQueries({ queryKey: ['my-lease', propertyId] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

// ---- Admin: listing review ----

export function useAdminListings(status: VerificationStatus) {
  return useQuery({
    queryKey: ['admin-listings', status],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AdminListing[]>>('/admin/listings', { params: { status } });
      return res.data.data;
    },
  });
}

export function useReviewListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, decision, note }: { id: string; decision: 'VERIFIED' | 'REJECTED'; note?: string }) => {
      const res = await apiClient.patch<ApiResponse<null>>(`/admin/listings/${id}/review`, { decision, note });
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || 'Done');
      queryClient.invalidateQueries({ queryKey: ['admin-listings'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}