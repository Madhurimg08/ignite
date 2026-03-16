import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson } from '@/services/apiClient';

export type ChaptersResponse = any;

const DEFAULT_STALE_TIME_MS = 10 * 60 * 1000;

export const getChaptersQueryKey = (userId: string, planClassId: string | number) =>
  ['chaptersByPlanClass', userId, String(planClassId)] as const;

export const fetchChaptersByPlanClass = async (opts: {
  userId: string;
  token: string;
  planClassId: string | number;
}): Promise<ChaptersResponse> => {
  return apiGetJson<ChaptersResponse>({
    url: API_ENDPOINTS.CLASS_SUBJECTS.CHAPTERS_LIST(
      encodeURIComponent(opts.userId),
      encodeURIComponent(String(opts.planClassId))
    ),
    token: opts.token
  });
};

export const useChaptersQuery = (opts?: {
  userId?: string | null;
  token?: string | null;
  planClassId?: string | number | null;
  enabled?: boolean;
  staleTimeMs?: number;
}) => {
  const userId = (opts?.userId ?? sessionStorage.getItem('userID')) || '';
  const token = (opts?.token ?? sessionStorage.getItem('authToken')) || '';
  const planClassId = opts?.planClassId;

  const enabled = (opts?.enabled ?? true) && !!userId && !!token && !!planClassId;
  const staleTime = typeof opts?.staleTimeMs === 'number' ? opts.staleTimeMs : DEFAULT_STALE_TIME_MS;

  return useQuery({
    queryKey: getChaptersQueryKey(userId, planClassId || ''),
    queryFn: () => fetchChaptersByPlanClass({ userId, token, planClassId: planClassId as string | number }),
    enabled,
    staleTime,
    refetchOnWindowFocus: false 
  });
};
