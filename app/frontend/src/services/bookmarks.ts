/**
 * Bookmark API functions for ElderCare Housing System.
 */
import { api } from './api';
import type { Bookmark } from '@/types';

export type { Bookmark };

export const getBookmarks = async (): Promise<Bookmark[]> => {
  const { data } = await api.get<{ results: Bookmark[] }>('/bookmarks/');
  return data.results;
};

export const toggleBookmark = async (
  facilityId: number
): Promise<Bookmark | { status: string }> => {
  const { data } = await api.post<Bookmark | { status: string }>(`/bookmarks/toggle/${facilityId}/`);
  return data;
};
