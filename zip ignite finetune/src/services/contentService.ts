import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson } from '@/services/apiClient';

export const fetchChapters = async (opts: {
  userId: string;
  planClassId: string | number;
}): Promise<any> => {
  return apiGetJson<any>({
    url: API_ENDPOINTS.CONTENT.CHAPTERS(
      encodeURIComponent(opts.userId),
      encodeURIComponent(String(opts.planClassId))
    )
  });
};
