/**
 * Review API functions for ElderCare Housing System.
 */
import { api } from './api';
import type { Review, UpdateReviewParams, ReviewReport } from '@/types';

export type { Review, UpdateReviewParams, ReviewReport };

export const getReviews = async (facilityId: number): Promise<Review[]> => {
  const { data } = await api.get<{ results: Review[] }>(`/reviews/facility/${facilityId}/`);
  return data.results;
};

export const createReview = async (
  facilityId: number,
  text: string,
  rating: number
): Promise<Review> => {
  const { data } = await api.post<Review>(`/reviews/facility/${facilityId}/create/`, {
    text,
    rating,
  });
  return data;
};

export const updateReview = async (
  reviewId: number,
  updateData: UpdateReviewParams
): Promise<Review> => {
  const { data } = await api.patch<Review>(`/reviews/${reviewId}/`, updateData);
  return data;
};

export const deleteReview = async (reviewId: number): Promise<void> => {
  await api.delete(`/reviews/${reviewId}/`);
};

export const reportReview = async (
  reviewId: number,
  reason: string,
  details: string = ''
): Promise<{ detail: string }> => {
  const { data } = await api.post<{ detail: string }>(`/reviews/${reviewId}/report/`, {
    reason,
    details,
  });
  return data;
};

export const getReviewReports = async (): Promise<ReviewReport[]> => {
  const { data } = await api.get<{ results: ReviewReport[] }>('/reviews/reports/');
  return data.results;
};

export const adminDeleteReview = async (reviewId: number): Promise<void> => {
  await api.delete(`/reviews/${reviewId}/admin-delete/`);
};

export const dismissReport = async (reportId: number): Promise<void> => {
  await api.delete(`/reviews/reports/${reportId}/dismiss/`);
};
