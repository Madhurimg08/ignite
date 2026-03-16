import { API_ENDPOINTS } from '@/config/api';
import { apiGetJson } from '@/services/apiClient';

export type RolePrivilegeItem = {
  PrivId: number;
  PrivName: string;
  PrivDescription: string;
  PrivParentId: number;
  PrivType: number;
  PrivUrl: string | null;
  PrivilageCode: string;
  Status: number;
  ParentIDs: string;
  order: number;
  Rows: number;
  OrderNo: number;
};

export type RolePrivilegeListResponse = {
  success: boolean;
  message?: string;
  data?: RolePrivilegeItem[];
};

const DEFAULT_QUERY = {
  OperationID: 1,
  PageNumber: 0,
  PageSize: 0,
  SortField: 1,
  SortOrder: 0,
  CustomerId: 1,
  RoleType: 0,
  DontGetDefaultRoles: 0,
  CheckCustomIDs: 0,
  OrganizationType: 0,
  IsDeleted: 0,
  PrivilageType: 1,
  ParentID: 0,
  UserID: 0,
  OnlyParent: 0,
  OrganizationIDs: 0,
};

const toQueryString = (params: Record<string, string | number | boolean | null | undefined>) => {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === null || typeof v === 'undefined') {
      return;
    }
    usp.set(k, String(v));
  });
  return usp.toString();
};

export const fetchRolePrivilegeList = async (opts: {
  token?: string;
  roleId: number;
  overrides?: Partial<typeof DEFAULT_QUERY> & {
    CustomerId?: number;
  };
}): Promise<RolePrivilegeListResponse> => {
  const queryString = toQueryString({
    ...DEFAULT_QUERY,
    ...(opts.overrides || {}),
    RoleId: opts.roleId,
  } as any);

  return apiGetJson<RolePrivilegeListResponse>({
    url: API_ENDPOINTS.ROLE_PRIVILEGE.LIST(queryString),
    token: opts.token,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    }
  });
};
