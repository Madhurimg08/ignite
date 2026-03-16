import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson } from '@/services/apiClient';

export type ClassSubjectsResponse = Record<string, any>;

const DEFAULT_STALE_TIME_MS = 30 * 60 * 1000;

export const getClassSubjectsQueryKey = (userId: string, planClassId: string | number) =>
  ['classSubjects', userId, String(planClassId)] as const;

export const fetchClassSubjects = async (opts: {
  userId: string;
  token: string;
  planClassId?: string | number;
}): Promise<ClassSubjectsResponse> => {
  const planClassId = opts.planClassId ?? 0;

  return apiGetJson<ClassSubjectsResponse>({
    url: API_ENDPOINTS.CLASS_SUBJECTS.LIST(
      encodeURIComponent(opts.userId),
      encodeURIComponent(String(planClassId))
    ),
    token: opts.token
  });
};

export const useClassSubjectsQuery = (opts?: {
  userId?: string | null;
  token?: string | null;
  planClassId?: string | number;
  enabled?: boolean;
  staleTimeMs?: number;
}) => {
  const userId = (opts?.userId ?? sessionStorage.getItem('userID')) || '';
  const token = (opts?.token ?? sessionStorage.getItem('authToken')) || '';
  const planClassId = opts?.planClassId ?? 0;

  const enabled = (opts?.enabled ?? true) && !!userId && !!token;
  const staleTime = typeof opts?.staleTimeMs === 'number' ? opts.staleTimeMs : DEFAULT_STALE_TIME_MS;

  return useQuery({
    queryKey: getClassSubjectsQueryKey(userId, planClassId),
    queryFn: () => fetchClassSubjects({ userId, token, planClassId }),
    enabled,
    staleTime
  });
};
