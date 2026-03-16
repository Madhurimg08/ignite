import { API_ENDPOINTS } from '@/config/api';
import { apiPostJson } from '@/services/apiClient';

export type UserActivityInsertPayload = {
  ApplicationID: number;
  AssetID: number;
  ClientIP: string;
  EventID: number;
  ExtraInformation: any;
  ModuleID: number;
  OrganizationID: number;
  PageID: number;
  SessionID: string;
  URLReferrer: string | null;
  UserAgent: string | null;
  UserID: number;
  UserLanguage: string;
  WorkSpaceID: number;
};

export type UserActivityInsertResponse = {
  success: boolean;
  returnValue?: number;
  message?: string;
};

export const insertUserActivity = async (opts: {
  token?: string;
  payload: UserActivityInsertPayload;
  keepalive?: boolean;
}): Promise<UserActivityInsertResponse> => {
  return apiPostJson<UserActivityInsertResponse>({
    url: API_ENDPOINTS.USER_ACTIVITY.INSERT(),
    token: opts.token,
    body: { request: opts.payload },
    keepalive: opts.keepalive ?? false,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    }
  });
};
