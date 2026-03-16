import { API_ENDPOINTS } from '@/config/api';
import { apiPostJson } from '@/services/apiClient';

export const fetchJwtToken = async (opts: {
  username: string;
  password: string;
}): Promise<string> => {
  const data = await apiPostJson<any>({
    url: API_ENDPOINTS.AUTH.TOKEN(),
    body: { username: opts.username, password: opts.password }
  });

  return String(data?.token || '');
};

export const login = async (opts: {
  username: string;
  password: string;
}): Promise<any> => {
  return apiPostJson<any>({
    url: API_ENDPOINTS.AUTH.LOGIN(),
    body: { username: opts.username, password: opts.password },
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const changePassword = async (opts: {
  token?: string;
  body: any;
}): Promise<any> => {
  return apiPostJson<any>({
    url: API_ENDPOINTS.USER.CHANGE_PASSWORD(),
    token: opts.token,
    body: opts.body,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    }
  });
};
