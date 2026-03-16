import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson } from '@/services/apiClient';

export type TeacherDetailsResponse = any;

const DEFAULT_STALE_TIME_MS = 30 * 60 * 1000;

export const getTeacherDetailsQueryKey = (userId: string) => ['teacherDetails', userId] as const;

export const fetchTeacherDetails = async (opts: {
  userId: string;
  token: string;
}): Promise<TeacherDetailsResponse> => {
  return apiGetJson<TeacherDetailsResponse>({
    url: API_ENDPOINTS.TEACHER.DETAILS(encodeURIComponent(opts.userId)),
    token: opts.token,
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const useTeacherDetailsQuery = (opts?: {
  userId?: string | null;
  token?: string | null;
  enabled?: boolean;
  staleTimeMs?: number;
}) => {
  const userId = (opts?.userId ?? sessionStorage.getItem('userID')) || '';
  const token = (opts?.token ?? sessionStorage.getItem('authToken')) || '';

  const enabled = (opts?.enabled ?? true) && !!userId && !!token;
  const staleTime = typeof opts?.staleTimeMs === 'number' ? opts.staleTimeMs : DEFAULT_STALE_TIME_MS;

  return useQuery({
    queryKey: getTeacherDetailsQueryKey(userId),
    queryFn: () => fetchTeacherDetails({ userId, token }),
    enabled,
    staleTime
  });
};
