const BASE_URL = '/api/v1';

interface FetchOptions extends RequestInit {
  data?: any;
}

class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function fetchClient<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { data, headers: customHeaders, ...customConfig } = options;
  const token = localStorage.getItem('token');

  const config: RequestInit = {
    method: data ? 'POST' : 'GET',
    ...customConfig,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    },
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    let errorData;
    let errorMessage = 'An error occurred while fetching data';
    try {
      errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch {
      errorMessage = response.statusText;
    }
    throw new ApiError(response.status, errorMessage, errorData);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return await response.json();
}

export const api = {
  get: <T>(endpoint: string, options?: Omit<FetchOptions, 'method' | 'data'>) =>
    fetchClient<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: any, options?: Omit<FetchOptions, 'method'>) =>
    fetchClient<T>(endpoint, { ...options, method: 'POST', data }),

  put: <T>(endpoint: string, data?: any, options?: Omit<FetchOptions, 'method'>) =>
    fetchClient<T>(endpoint, { ...options, method: 'PUT', data }),

  patch: <T>(endpoint: string, data?: any, options?: Omit<FetchOptions, 'method'>) =>
    fetchClient<T>(endpoint, { ...options, method: 'PATCH', data }),

  delete: <T>(endpoint: string, options?: Omit<FetchOptions, 'method'>) =>
    fetchClient<T>(endpoint, { ...options, method: 'DELETE' }),
};
