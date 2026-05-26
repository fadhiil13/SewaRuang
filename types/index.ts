// =====================================================
// src/types/index.ts
// =====================================================
export type WorkspaceType =
  | 'meeting_room'
  | 'private_office'
  | 'coworking'
  | 'event_space';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  images: string[];
  capacity: number;
  type: WorkspaceType;
  facilities: string[];
  lat?: number;
  lng?: number;
  isActive: boolean;
  rating: number;
  reviewCount: number;
  pricing: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export type BookingPlan = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'active'
  | 'completed'
  | 'cancelled';

export interface Booking {
  id: string;
  bookingNumber?: string;
  workspaceId: string;
  workspace?: Workspace;
  userId: string;
  user?: User;
  plan: BookingPlan;
  startDate: string | Date;
  endDate: string | Date;
  totalPrice: number;
  status: BookingStatus;
  paymentProof?: string;
  paymentMethod?: string;
  invoiceUrl?: string;
  createdAt: string | Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'user' | 'admin';
  city?: string;
}

export interface AdminBookingFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookingStatus;
  city?: string;
  startDate?: string;
  endDate?: string;
}

export interface AdminSpaceFilters {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  type?: WorkspaceType;
  isActive?: boolean;
}

// ── Admin dashboard stats ─────────────────────────────
export interface AdminStats {
  totalSpaces: number;
  totalBookings: number;
  totalUsers: number;
  totalRevenue: number;
  pendingBookings: number;
  activeBookings: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings?: number;
}

export type { ApiResponse } from '@/lib/api';