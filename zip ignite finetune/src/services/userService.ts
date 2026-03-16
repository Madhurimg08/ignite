import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson, apiPostForm } from '@/services/apiClient';

export const updateUserDetails = async (opts: {
  token: string;
  formData: FormData;
}): Promise<any> => {
  return apiPostForm<any>({
    url: API_ENDPOINTS.USER.UPDATE_USER_DETAILS(),
    token: opts.token,
    formData: opts.formData
  });
};

export const verifyUserDetails = async (opts: {
  userName: string;
  schoolCode: string;
  includeOrganization: boolean;
  securityQuestion: string;
  securityAnswer: string;
}): Promise<any> => {
  const queryParams = new URLSearchParams({
    userName: opts.userName,
    schoolCode: opts.schoolCode,
    includeOrganization: String(opts.includeOrganization),
    securityQuestion: opts.securityQuestion,
    securityAnswer: opts.securityAnswer
  });

  return apiGetJson<any>({
    url: API_ENDPOINTS.USER.VERIFY_DETAILS(queryParams.toString()),
    headers: {
      'Content-Type': 'application/json'
    }
  });
};
