import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson, apiPostJson } from '@/services/apiClient';

export type OrganizationInfo = {
  organizationId: number;
  organizationName: string;
};

type SaveAssetTrackingOptions = {
  keepalive?: boolean;
};

export const getUserOrgInfo = async (opts: {
  userId: string;
  token: string;
}): Promise<OrganizationInfo> => {
  const { userId, token } = opts;

  if (!userId || !token) {
    return { organizationId: 0, organizationName: '' };
  }

  try {
    const cachedRaw = sessionStorage.getItem('userDetails');
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      const organizationId = Number(cached?.organizationId ?? cached?.OrganizationId ?? 0);
      const organizationName = String(cached?.organizationName ?? cached?.OrganizationName ?? '');
      if (organizationId) {
        return { organizationId, organizationName };
      }
    }
  } catch {
  }

  try {
    const details = await apiGetJson<any>({
      url: API_ENDPOINTS.USER.DETAILS(encodeURIComponent(userId)),
      token,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    try {
      sessionStorage.setItem('userDetails', JSON.stringify(details));
    } catch {
    }

    return {
      organizationId: Number(details?.organizationId ?? details?.OrganizationId ?? 0),
      organizationName: String(details?.organizationName ?? details?.OrganizationName ?? '')
    };
  } catch {
    return { organizationId: 0, organizationName: '' };
  }
};

export const saveAssetTracking = async (opts: {
  token: string;
  payload: any;
  options?: SaveAssetTrackingOptions;
}): Promise<void> => {
  const { token, payload, options } = opts;

  if (!token) {
    return;
  }

  const doPost = async (body: any) => {
    return apiPostJson<any>({
      url: API_ENDPOINTS.ASSET_TRACKING.SAVE(),
      token,
      body,
      keepalive: options?.keepalive ?? false
    });
  };

  try {
    await doPost(payload);
  } catch (e) {
    // Some environments expect request wrapper payload shape; retry once.
    try {
      await doPost({ request: payload });
    } catch (e2) {
      console.warn('AssetTracking/save error:', e2);
    }
  }
};
