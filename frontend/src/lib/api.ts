/** Browser-side API client. All requests go to this site's own /api (proxied to Express). */
export class ApiRequestError extends Error {
  constructor(message: string, public status: number, public fieldErrors: Record<string, string> = {}) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = init.body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      credentials: 'include',
      ...init,
      headers: {
        'X-Requested-With': 'portfolio-admin',
        ...(isForm || !init.body ? {} : { 'Content-Type': 'application/json' }),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiRequestError('Cannot reach the server. Check your connection and try again.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fieldErrors: Record<string, string> = {};
    for (const e of (data.errors ?? []) as Array<{ path: string; message: string }>) fieldErrors[e.path] ??= e.message;
    throw new ApiRequestError(data.message ?? 'Something went wrong', res.status, fieldErrors);
  }
  return data as T;
}

export const api = {
  get: <T,>(path: string) => request<T>(path),
  post: <T,>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  put: <T,>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: <T,>(path: string, body?: unknown) => request<T>(path, { method: 'DELETE', body: body === undefined ? undefined : JSON.stringify(body) }),
  upload: <T,>(path: string, file: File, extra: Record<string, string> = {}) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(extra)) fd.append(k, v);
    fd.append('file', file); // file last so multer sees text fields first
    return request<T>(path, { method: 'POST', body: fd });
  },
};
