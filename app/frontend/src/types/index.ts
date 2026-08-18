/**
 * Shared type definitions for ElderCare Housing System.
 */

export interface User {
  id: number;
  email: string;
  username: string;
  role: 'client' | 'staff' | 'admin';
  date_joined: string;
}

export interface Facility {
  id: number;
  name: string;
  address: string;
  facilityType: string;
  levelOfCare: string;
  average_rating?: number | null;
}

export interface RoomPricing {
  id: number;
  facility_profile: number;
  roomType: string;
  minMonthly: string;
  maxMonthly: string;
}

export interface RoomPricingInput {
  id?: number;
  roomType: string;
  minMonthly: string;
  maxMonthly: string;
}

export interface CapacityInfo {
  id: number;
  facility_profile: number;
  totalBeds: number;
  availableBeds: number;
  vacancyStatus: 'available' | 'full' | 'limited';
}

export interface FacilityProfile {
  id: number;
  facility: number;
  description: string;
  contactNo: string;
  contactEmail: string;
  lastUpdatedAt: string;
  capacity_info: CapacityInfo | null;
  room_pricing: RoomPricing[];
}

export interface FacilityDetail {
  id: number;
  name: string;
  address: string;
  facilityType: string;
  levelOfCare: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
  profile: FacilityProfile | null;
}

export interface StaffFacilityProfile extends FacilityProfile {
  facility_name: string;
  facility_address: string;
  facilityType : string;
  levelOfCare : string;
}

export interface FacilityProfileUpdateData {
  description?: string;
  contactNo?: string;
  contactEmail?: string;
  facilityType?: string;
  levelOfCare?: string;
}

export interface CapacityInfoUpdateData {
  totalBeds?: number;
  availableBeds?: number;
  vacancyStatus?: 'available' | 'full' | 'limited';
}

export interface GetFacilitiesParams {
  search?: string;
  facilityType?: string;
  levelOfCare?: string;
  minPrice?: number;
  maxPrice?: number;
  ordering?: string;
  page?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface FilterOptions {
  facilityTypes: string[];
  levelsOfCare: string[];
}

export interface Review {
  id: number;
  facility: number;
  user: number;
  user_email?: string;
  user_username?: string;
  text: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewParams {
  facility: number;
  text: string;
  rating: number;
}

export interface UpdateReviewParams {
  text?: string;
  rating?: number;
}

export interface Bookmark {
  id: number;
  user: number;
  facility: number;
  facility_name?: string;
  facility_address?: string;
  facility_type?: string;
  createdAt: string;
}

export interface FacilityClaim {
  id: number;
  staff: number;
  staff_email?: string;
  facility: number;
  facility_name?: string;
  position: string;
  officialEmail: string;
  claimStatus: 'pending' | 'approved' | 'rejected';
  dateTime: string;
}

export interface ReviewReport {
  id: number;
  review: number;
  reporter_email: string;
  reason: string;
  details: string;
  review_text: string;
  review_rating: number;
  review_user_email: string;
  facility_name: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  access: string;
  refresh: string;
}
