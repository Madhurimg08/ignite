import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson, apiPostJson } from '@/services/apiClient';

export const searchUserProgress = async (opts: {
  userId: string;
  courseAssetId: string;
  csAssetId?: string;
  isRecentBrowse?: boolean;
  courseId?: string;
}): Promise<any> => {
  const params = new URLSearchParams({
    userId: opts.userId,
    courseAssetId: opts.courseAssetId,
    csAssetId: opts.csAssetId ?? '0',
    isRecentBrowse: String(opts.isRecentBrowse ?? false),
    courseId: opts.courseId ?? '0'
  });

  return apiGetJson<any>({
    url: API_ENDPOINTS.USER_PROGRESS.SEARCH(params.toString()),
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const updateUserProgress = async (opts: {
  payload: any;
}): Promise<any> => {
  return apiPostJson<any>({
    url: API_ENDPOINTS.USER_PROGRESS.UPDATE(),
    body: opts.payload,
    headers: {
      'Content-Type': 'application/json'
    }
  });
};
