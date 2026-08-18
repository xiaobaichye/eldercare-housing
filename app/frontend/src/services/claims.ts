import { api } from './api';
import type { FacilityClaim } from '@/types';

export type { FacilityClaim };

export const getClaims = async (): Promise<FacilityClaim[]> => {
  const { data } = await api.get<{ results: FacilityClaim[] }>('/claims/');
  return data.results;
};

export const createClaim = async (
  facilityId: number,
  position: string,
  officialEmail: string
): Promise<FacilityClaim> => {
  const { data } = await api.post<FacilityClaim>('/claims/create/', {
    facility: facilityId,
    position,
    officialEmail,
  });
  return data;
};

export const verifyClaim = async (
  claimId: number,
  claimStatus: 'approved' | 'rejected'
): Promise<FacilityClaim> => {
  const { data } = await api.patch<FacilityClaim>(`/claims/${claimId}/verify/`, {
    claimStatus,
  });
  return data;
};
