/**
 * Facility API functions for ElderCare Housing System.
 */
import { api } from './api';
import type {
  Facility,
  FacilityDetail,
  FacilityProfile,
  StaffFacilityProfile,
  FacilityProfileUpdateData,
  CapacityInfo,
  CapacityInfoUpdateData,
  RoomPricing,
  RoomPricingInput,
  GetFacilitiesParams,
  PaginatedResponse,
  FilterOptions,
} from '@/types';

export type {
  Facility,
  FacilityDetail,
  FacilityProfile,
  StaffFacilityProfile,
  CapacityInfo,
  FacilityProfileUpdateData,
  CapacityInfoUpdateData,
  RoomPricing,
  RoomPricingInput,
  GetFacilitiesParams,
  PaginatedResponse,
  FilterOptions,
};

export const getFilterOptions = async (): Promise<FilterOptions> => {
  const { data } = await api.get<FilterOptions>('/facilities/options/');
  return data;
};

export const getFacilities = async (
  params?: GetFacilitiesParams
): Promise<PaginatedResponse<Facility>> => {
  const { data } = await api.get<PaginatedResponse<Facility> | Facility[]>('/facilities/', {
    params,
  });
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data };
  }
  return data;
};

export const getFacilityDetail = async (id: number): Promise<FacilityDetail> => {
  const { data } = await api.get<FacilityDetail>(`/facilities/${id}/`);
  return data;
};

export const getMyFacilityProfile = async (): Promise<StaffFacilityProfile> => {
  const { data } = await api.get<StaffFacilityProfile>('/facilities/profile/me/');
  return data;
};

export const updateFacilityProfile = async (
  data: FacilityProfileUpdateData
): Promise<FacilityProfile> => {
  const { data: result } = await api.patch<FacilityProfile>(
    '/facilities/profile/update/',
    data
  );
  return result;
};

export const updateCapacityInfo = async (
  data: CapacityInfoUpdateData
): Promise<CapacityInfo> => {
  const { data: result } = await api.patch<CapacityInfo>(
    '/facilities/capacity/update/',
    data
  );
  return result;
};

export const getRoomPricing = async (): Promise<RoomPricing[]> => {
  const { data } = await api.get<RoomPricing[]>('/facilities/room-pricing/');
  return data;
};

export const updateRoomPricing = async (
  rooms: RoomPricingInput[]
): Promise<RoomPricing[]> => {
  const { data } = await api.put<RoomPricing[]>('/facilities/room-pricing/', rooms);
  return data;
};
