export type ApiError = {
  status: number;
  message: string;
  bodyText?: string;
};

export class ApiClientError extends Error implements ApiError {
  status: number;
  bodyText?: string;

  constructor(err: ApiError) {
    super(`${err.status} ${err.message}`);
    this.name = 'ApiClientError';
    this.status = err.status;
    this.bodyText = err.bodyText;
  }
}

const toApiError = async (resp: Response): Promise<ApiError> => {
  const bodyText = await resp.text().catch(() => '');
  const message = bodyText || resp.statusText || 'Request failed';
  return { status: resp.status, message, bodyText };
};

export const apiGetJson = async <T>(opts: {
  url: string;
  token?: string;
  headers?: Record<string, string>;
}): Promise<T> => {
  const resp = await fetch(opts.url, {
    method: 'GET',
    headers: {
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      ...(opts.headers || {})
    }
  });

  if (!resp.ok) {
    const err = await toApiError(resp);
    throw new ApiClientError(err);
  }

  return (await resp.json()) as T;
};

export const apiPostForm = async <T>(opts: {
  url: string;
  token?: string;
  formData: FormData;
  headers?: Record<string, string>;
  keepalive?: boolean;
}): Promise<T> => {
  const resp = await fetch(opts.url, {
    method: 'POST',
    headers: {
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      ...(opts.headers || {})
    },
    body: opts.formData,
    keepalive: !!opts.keepalive
  });

  if (!resp.ok) {
    const err = await toApiError(resp);
    throw new ApiClientError(err);
  }

  return (await resp.json()) as T;
};

export const apiPostJson = async <T>(opts: {
  url: string;
  token?: string;
  body: any;
  headers?: Record<string, string>;
  keepalive?: boolean;
}): Promise<T> => {
  const resp = await fetch(opts.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      ...(opts.headers || {})
    },
    body: JSON.stringify(opts.body),
    keepalive: !!opts.keepalive
  });

  if (!resp.ok) {
    const err = await toApiError(resp);
    throw new ApiClientError(err);
  }

  return (await resp.json()) as T;
};
