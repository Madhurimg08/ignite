import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson, ApiClientError } from '@/services/apiClient';

type AuthParams = {
  token: string;
};

export const fetchChaptersForClassSubject = async (opts: {
  userId: string;
  planClassId: string;
  chapterId: string;
} & AuthParams): Promise<any> => {
  const { userId, planClassId, chapterId, token } = opts;

  if (!userId || !planClassId || !chapterId || !token) {
    throw new Error('Missing required parameters for fetching chapters');
  }

  return apiGetJson({
    url: API_ENDPOINTS.CLASS_SUBJECTS.CHAPTERS(
      encodeURIComponent(userId),
      encodeURIComponent(planClassId),
      encodeURIComponent(chapterId)
    ),
    token,
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const fetchChapterResources = async (opts: {
  userId: string;
  planClassId: string;
  chapterId: string;
  resourceType: string;
  type: string;
} & AuthParams): Promise<any> => {
  const { userId, planClassId, chapterId, resourceType, type, token } = opts;

  if (!userId || !planClassId || !chapterId || !token) {
    throw new Error('Missing required parameters for fetching chapter resources');
  }

  try {
    return await apiGetJson({
      url: API_ENDPOINTS.CLASS_SUBJECTS.CHAPTER_RESOURCES(
        encodeURIComponent(userId),
        encodeURIComponent(planClassId),
        encodeURIComponent(chapterId),
        encodeURIComponent(resourceType),
        encodeURIComponent(type)
      ),
      token
    });
  } catch (e) {
    if (e instanceof ApiClientError && e.status === 404) {
      return [];
    }
    throw e;
  }
};
