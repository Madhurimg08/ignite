import { useQuery } from '@tanstack/react-query';
import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson } from '@/services/apiClient';

export type UserDetails = Record<string, any>;

const DEFAULT_STALE_TIME_MS = 30 * 60 * 1000;

export const getUserDetailsQueryKey = (userId: string) => ['userDetails', userId] as const;

export const fetchUserDetails = async (opts: {
  userId: string;
  token: string;
}): Promise<UserDetails> => {
  return apiGetJson<UserDetails>({
    url: API_ENDPOINTS.USER.DETAILS(encodeURIComponent(opts.userId)),
    token: opts.token,
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const useUserDetailsQuery = (opts?: {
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
    queryKey: getUserDetailsQueryKey(userId),
    queryFn: () => fetchUserDetails({ userId, token }),
    enabled,
    staleTime
  });
};
